from app.core.database import SessionLocal
from app.models.camera import Camera

class CameraManager:
    @staticmethod
    def get_active_cameras():
        """Retrieve list of all active cameras from database."""
        db = SessionLocal()
        try:
            return db.query(Camera).filter(Camera.is_active == True).all()
        finally:
            db.close()

    @staticmethod
    def get_camera_url(camera_id):
        """Retrieve connection URL for specific camera ID."""
        db = SessionLocal()
        try:
            camera = db.query(Camera).filter(Camera.id == camera_id).first()
            return camera.url if camera else None
        finally:
            db.close()
