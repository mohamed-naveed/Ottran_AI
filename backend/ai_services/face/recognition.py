import os
import numpy as np
try:
    import insightface
    HAS_INSIGHTFACE = True
except ImportError:
    HAS_INSIGHTFACE = False

from ai_services.face.face_detector import FaceDetector
from ai_services.face.embedding import FaceEmbedder
from ai_services.face.matcher import calculate_similarity

class FaceRecognizer:
    def __init__(self):
        if HAS_INSIGHTFACE:
            models_root = os.path.dirname(
                os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
            )
            self.model = insightface.app.FaceAnalysis(name='buffalo_l', root=models_root)
            self.model.prepare(ctx_id=-1, det_size=(640, 640))
            self.detector = FaceDetector(self.model)
            self.embedder = FaceEmbedder(self.model)
        else:
            self.model = None
            self.detector = None
            self.embedder = None
            print("WARNING: insightface not installed. Face Recognition will run in dummy mode.")
            
        # Mock database of missing person embeddings
        self.missing_persons_db = {}

    def extract_embedding(self, image):
        """Extracts face embeddings from an image."""
        if self.embedder:
            return self.embedder.extract_embeddings(image)
        return [np.random.rand(512).astype(np.float32)]

    def register_missing_person(self, person_id, image):
        """Extracts and stores embedding for a missing person."""
        embeddings = self.extract_embedding(image)
        if embeddings:
            self.missing_persons_db[person_id] = embeddings[0]
            return True
        return False

    def check_matches(self, frame):
        """Checks frame for matches against missing persons DB."""
        if not self.missing_persons_db:
            return []
            
        frame_embeddings = self.extract_embedding(frame)
        matches = []
        
        for emb in frame_embeddings:
            for pid, db_emb in self.missing_persons_db.items():
                sim = calculate_similarity(emb, db_emb)
                if sim > 0.6: # threshold
                    matches.append({
                        "person_id": pid,
                        "confidence": float(sim)
                    })
        return matches
