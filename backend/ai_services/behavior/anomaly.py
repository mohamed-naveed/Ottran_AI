from ai_services.behavior.movement import calculate_velocity

class RunningDetector:
    def __init__(self, velocity_threshold=50.0):
        self.velocity_threshold = velocity_threshold

    def detect_running(self, track_id, positions):
        """Checks if the tracked object velocity exceeds the running threshold."""
        velocity = calculate_velocity(positions, interval=5)
        if velocity > self.velocity_threshold:
            return True, velocity
        return False, velocity
