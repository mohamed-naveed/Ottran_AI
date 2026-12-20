import time
import numpy as np
import cv2
import json

from ai_services.detection.yolo26s import YOLO26s
from ai_services.behavior.analyzer import BehaviorAnalyzer
from ai_services.crowd.analytics import CrowdAnalyzer
from ai_services.risk.assessment import RiskAssessor

from ai_services.common.visualization import draw_detections, draw_hud_overlay
from app.core.database import SessionLocal
from app.models.camera import Camera
from app.models.crowd_log import CrowdLog
from app.models.alert import Alert
from app.models.missing_person import MissingPerson
from app.models.user import User
from app.models.risk_log import RiskLog

alert_throttle_cache = {}

class RealtimePipeline:
    def __init__(self):
        self.detector = YOLO26s("yolov8s.pt")
        self.behavior_analyzer = BehaviorAnalyzer()
        self.crowd_analyzer = CrowdAnalyzer()
        self.risk_assessor = RiskAssessor()
        self.prev_time = time.time()
        self.fps = 0.0
        self.safety_index = 100
        self.risk_level = "SAFE"

    def trigger_db_alert(self, camera_id, alert_type, severity, description):
        """Inserts a new alert into the database if not throttled."""
        current_time = time.time()
        throttle_key = (camera_id, alert_type, description)
        
        last_triggered = alert_throttle_cache.get(throttle_key, 0)
        if current_time - last_triggered < 30:
            return
            
        alert_throttle_cache[throttle_key] = current_time
        
        db = SessionLocal()
        try:
            db_alert = Alert(
                camera_id=camera_id,
                alert_type=alert_type,
                severity=severity,
                status="NEW",
                description=description
            )
            db.add(db_alert)
            db.commit()
            print(f"PIPELINE ALERT: [{severity}] {alert_type} - {description}")
        except Exception as e:
            print("Error writing pipeline alert to database:", e)
        finally:
            db.close()

    def process_frame(self, frame, camera_id=None, frame_count=0):
        """Runs the complete real-time frame detection, tracking, overlays, and logging pipeline."""
        
        # Calculate FPS
        curr_time = time.time()
        self.fps = 1.0 / max(curr_time - self.prev_time, 0.001)
        self.prev_time = curr_time

        # 1. Person Detection & Tracking (YOLO26s + ByteTrack) — Every Frame
        tracked_objects = []
        if self.detector.model:
            results = self.detector.model.track(frame, persist=True, classes=[0], tracker="bytetrack.yaml", verbose=False)
            if results and len(results) > 0:
                boxes = results[0].boxes
                if boxes is not None:
                    for box in boxes:
                        if box.id is not None:
                            track_id = int(box.id[0].item())
                        else:
                            track_id = -1
                        
                        x1, y1, x2, y2 = box.xyxy[0].cpu().numpy()
                        conf = float(box.conf[0].item())
                        tracked_objects.append({
                            "bbox": [int(x1), int(y1), int(x2), int(y2)],
                            "track_id": track_id,
                            "conf": conf,
                            "class_name": "person"
                        })

        # 2. Crowd Count + Density + Heatmap — Every Frame (count), Heatmap every 3rd frame
        crowd_data = self.crowd_analyzer.analyze(frame.shape, tracked_objects)
        if frame_count % 3 == 0:
            frame = self.crowd_analyzer.generate_heatmap(frame, crowd_data["density"])

        # 3. Behavior Analysis — Every Frame
        behavior_alerts = self.behavior_analyzer.analyze(tracked_objects)
        for alert in behavior_alerts:
            if camera_id:
                self.trigger_db_alert(
                    camera_id=camera_id,
                    alert_type=alert["type"],
                    severity=alert["severity"],
                    description=f"Person ID {alert['track_id']} detected running."
                )

        # 4. Safety Index — Every 90 frames (~3 seconds)
        if frame_count % 90 == 0 or frame_count == 1:
            risk_data = self.risk_assessor.calculate_risk(crowd_data, behavior_alerts, [])
            self.safety_index = risk_data["safety_index"]
            self.risk_level = risk_data["risk_level"]

        # 5. Crowd Count Threshold Alerts — Instant
        total = crowd_data["total_count"]
        if total > 30 and camera_id:
            self.trigger_db_alert(
                camera_id=camera_id,
                alert_type="High Crowd Density",
                severity="HIGH" if total > 50 else "MEDIUM",
                description=f"Crowd count reached {total} people."
            )

        # 6. Database Periodic Crowd Logging (Every 150 frames / ~5 seconds)
        if camera_id and frame_count % 150 == 0:
            db = SessionLocal()
            try:
                density_level = "LOW"
                if total > 50:
                    density_level = "CRITICAL"
                elif total > 30:
                    density_level = "HIGH"
                elif total > 15:
                    density_level = "MEDIUM"

                log_entry = CrowdLog(
                    camera_id=camera_id,
                    zone_name="Main Zone",
                    person_count=total,
                    density_level=density_level,
                    max_capacity=350
                )
                db.add(log_entry)
                db.commit()
            except Exception as e:
                print("Error writing crowd log in pipeline:", e)
            finally:
                db.close()

        # 7. Apply visual overlays
        frame = draw_detections(frame, tracked_objects, behavior_alerts)
        frame = draw_hud_overlay(frame, crowd_data["total_count"], fps=self.fps, risk_level=self.risk_level)

        # 8. Safety Index badge on frame
        idx_color = (0, 255, 0) if self.safety_index >= 70 else ((0, 165, 255) if self.safety_index >= 40 else (0, 0, 255))
        cv2.putText(frame, f"Safety: {self.safety_index}%", (20, 130), cv2.FONT_HERSHEY_SIMPLEX, 0.7, idx_color, 2)

        return frame
