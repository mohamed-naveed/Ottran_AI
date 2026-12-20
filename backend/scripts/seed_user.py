import sys
import os

# Add parent directory to path so app modules can be imported
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.core.database import SessionLocal, engine, Base
from app.models.user import User
from app.core.security import get_password_hash

def seed_admin():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        user = db.query(User).filter(User.username == "admin").first()
        if not user:
            print("Creating default admin user...")
            admin_user = User(
                username="admin",
                email="admin@ottran.ai",
                hashed_password=get_password_hash("adminpassword"),
                role_id=1,
                is_active=True
            )
            db.add(admin_user)
            db.commit()
            print("Successfully created admin user!")
        else:
            print("Updating admin user password...")
            user.hashed_password = get_password_hash("adminpassword")
            db.commit()
            print("Successfully updated admin user password!")
    except Exception as e:
        print(f"Error seeding user: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_admin()
