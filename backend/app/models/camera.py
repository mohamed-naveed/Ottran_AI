from sqlalchemy import Column, Integer, String, Boolean
from app.core.database import Base

class Camera(Base):
    __tablename__ = "cameras"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), index=True, nullable=False)
    location = Column(String(200))
    url = Column(String(500), nullable=False) # Can be RTSP link, IP camera URL, or '0' for webcam
    camera_type = Column(String(50), default="rtsp") # rtsp, webcam, ip
    is_active = Column(Boolean, default=True)
