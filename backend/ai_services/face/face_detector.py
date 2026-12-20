class FaceDetector:
    def __init__(self, model):
        self.model = model

    def detect_faces(self, frame):
        """Detect all faces in a frame."""
        if self.model:
            return self.model.get(frame)
        return []
