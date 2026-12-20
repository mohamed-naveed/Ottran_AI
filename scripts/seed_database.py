import sys
import os

# Add backend directory to sys.path and change working directory to load .env config
backend_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "backend")
os.chdir(backend_dir)
sys.path.append(backend_dir)

from app.core.database import SessionLocal, Base, engine
from app.models.user import User
from app.models.camera import Camera
from app.core.security import get_password_hash

def seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        # 1. Seed admin user
        admin = db.query(User).filter(User.username == "admin").first()
        if not admin:
            print("Seeding default admin user...")
            admin = User(
                username="admin",
                email="admin@ottran.ai",
                hashed_password=get_password_hash("adminpassword"),
                role_id=1,
                is_active=True
            )
            db.add(admin)
            db.commit()
            print("Admin user seeded successfully.")
        else:
            print("Admin user already exists.")

        # 2. Seed default camera
        camera = db.query(Camera).filter(Camera.id == 1).first()
        if not camera:
            print("Seeding default Camera ID 1...")
            camera = Camera(
                id=1,
                name="Main Gate",
                location="Entrance",
                url="rtsp://example.com/stream",
                camera_type="rtsp",
                is_active=True
            )
            db.add(camera)
            db.commit()
            print("Default camera seeded successfully.")
        else:
            print("Default camera already exists.")

    except Exception as e:
        print("Error during database seeding:", e)
    finally:
        db.close()

if __name__ == "__main__":
    seed()
