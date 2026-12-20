from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os
from app.core.config import settings
from app.core.database import Base, engine
from app.models.user import User
from app.models.camera import Camera
from app.models.alert import Alert
from app.models.missing_person import MissingPerson
from app.models.crowd_log import CrowdLog
from app.models.risk_log import RiskLog

# For now, we will create all tables automatically on startup.
# In a production environment, Alembic should be used for migrations.
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json"
)

# Set up CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins for development
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

storage_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "storage")
os.makedirs(storage_path, exist_ok=True)
app.mount("/storage", StaticFiles(directory=storage_path), name="storage")

@app.get("/")
def root():
    return {"message": "Welcome to Ottran AI API"}

from app.api import auth, cameras, video, alerts, reports, face, crowd, risk
app.include_router(auth.router, prefix=f"{settings.API_V1_STR}/auth", tags=["auth"])
app.include_router(cameras.router, prefix=f"{settings.API_V1_STR}/cameras", tags=["cameras"])
app.include_router(video.router, prefix=f"{settings.API_V1_STR}/video", tags=["video"])
app.include_router(alerts.router, prefix=f"{settings.API_V1_STR}/alerts", tags=["alerts"])
app.include_router(reports.router, prefix=f"{settings.API_V1_STR}/reports", tags=["reports"])
app.include_router(face.router, prefix=f"{settings.API_V1_STR}/faces", tags=["faces"])
app.include_router(crowd.router, prefix=f"{settings.API_V1_STR}/crowd", tags=["crowd"])
app.include_router(risk.router, prefix=f"{settings.API_V1_STR}/risk", tags=["risk"])

