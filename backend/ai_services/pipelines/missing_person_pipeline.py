import numpy as np
import json
from ai_services.face.recognition import FaceRecognizer
from app.models.missing_person import MissingPerson
from app.models.camera import Camera
from app.models.crowd_log import CrowdLog
from app.models.alert import Alert
from app.models.user import User
from app.models.risk_log import RiskLog
from sqlalchemy.orm import Session

class MissingPersonPipeline:
    def __init__(self):
        self.recognizer = FaceRecognizer()

    def process_image(self, image):
        """Extracts face embeddings from an uploaded photo for registration."""
        return self.recognizer.extract_embedding(image)

    def match_face(self, img, db: Session):
        """Matches query face image against registered missing persons in the database."""
        query_embeddings = self.recognizer.extract_embedding(img)
        if not query_embeddings:
            return {"matched": False, "matches": []}

        query_emb = query_embeddings[0]
        if isinstance(query_emb, list):
            query_emb = np.array(query_emb, dtype=np.float32)

        missing_persons = db.query(MissingPerson).filter(MissingPerson.status == "MISSING").all()
        matches = []

        for person in missing_persons:
            if not person.embedding:
                continue
            try:
                db_emb = np.array(json.loads(person.embedding), dtype=np.float32)
                sim = np.dot(query_emb, db_emb) / (np.linalg.norm(query_emb) * np.linalg.norm(db_emb) + 1e-10)
                if sim > 0.5: # similarity threshold
                    matches.append({
                        "id": person.id,
                        "name": person.name,
                        "confidence": round(float(sim), 4),
                        "photo_url": person.photo_url
                    })
            except Exception:
                continue

        matches.sort(key=lambda x: x["confidence"], reverse=True)
        return {"matched": len(matches) > 0, "matches": matches}
