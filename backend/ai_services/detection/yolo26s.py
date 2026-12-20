from ai_services.detection.detector import PersonDetector

class YOLO26s(PersonDetector):
    def __init__(self, model_path="yolo26s.pt"):
        """Alias class specifically representing the custom configured yolo26s.pt target."""
        super().__init__(model_path=model_path)
