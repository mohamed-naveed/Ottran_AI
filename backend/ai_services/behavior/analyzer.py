from ai_services.behavior.trajectory import TrajectoryHistory
from ai_services.behavior.anomaly import RunningDetector

class BehaviorAnalyzer:
    def __init__(self, running_threshold=50.0):
        self.trajectory = TrajectoryHistory(max_len=10)
        self.running_detector = RunningDetector(velocity_threshold=running_threshold)

    def analyze(self, tracked_objects):
        """
        Detects behaviors like running, sudden crowd surge, etc.
        """
        alerts = []
        current_ids = []
        
        for obj in tracked_objects:
            tid = obj['track_id']
            current_ids.append(tid)
            
            x1, y1, x2, y2 = obj['bbox']
            center_x = (x1 + x2) / 2
            center_y = (y1 + y2) / 2
            
            self.trajectory.update(tid, (center_x, center_y))
            positions = self.trajectory.get(tid)
            
            # Running detection
            is_running, velocity = self.running_detector.detect_running(tid, positions)
            if is_running:
                alerts.append({
                    "type": "Running",
                    "track_id": tid,
                    "severity": "MEDIUM",
                    "velocity": float(velocity)
                })
                    
        # Cleanup history
        self.trajectory.clean_inactive(current_ids)
        
        return alerts
