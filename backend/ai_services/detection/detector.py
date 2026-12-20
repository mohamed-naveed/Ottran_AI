import cv2
import numpy as np
import os
try:
    from ultralytics import YOLO
    HAS_YOLO = True
except ImportError:
    HAS_YOLO = False

class PersonDetector:
    def __init__(self, model_path="yolov8s.pt"):
        # Resolve model path to project's models directory if relative
        if not os.path.isabs(model_path):
            models_dir = os.path.join(
                os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))),
                "models"
            )
            resolved_path = os.path.join(models_dir, model_path)
            if os.path.exists(resolved_path):
                model_path = resolved_path

        self.model_path = model_path
        if HAS_YOLO:
            # Initialize YOLOv8 model
            self.model = YOLO(self.model_path)
        else:
            self.model = None
            print("WARNING: ultralytics not installed. YOLO Person Detection will use dummy data.")

    def detect(self, frame, conf_threshold=0.5):
        """
        Detects persons in a frame.
        Returns: list of dicts with 'bbox' [x1, y1, x2, y2], 'conf', 'class_name'
        """
        results = []
        if self.model:
            detections = self.model(frame, classes=[0], conf=conf_threshold, verbose=False)
            for r in detections:
                boxes = r.boxes
                for box in boxes:
                    x1, y1, x2, y2 = box.xyxy[0].cpu().numpy()
                    conf = box.conf[0].cpu().item()
                    results.append({
                        "bbox": [int(x1), int(y1), int(x2), int(y2)],
                        "conf": conf,
                        "class_name": "person"
                    })
        else:
            # Dummy detection for testing without ML setup
            height, width = frame.shape[:2]
            results.append({
                "bbox": [int(width*0.4), int(height*0.4), int(width*0.6), int(height*0.8)],
                "conf": 0.95,
                "class_name": "person"
            })
            
        return results
