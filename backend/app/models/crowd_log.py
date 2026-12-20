from sqlalchemy import Column, Integer, String, DateTime, Text, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.core.database import Base

class CrowdLog(Base):
    __tablename__ = "crowd_logs"

    id = Column(Integer, primary_key=True, index=True)
    camera_id = Column(Integer, ForeignKey("cameras.id"), nullable=False)
    zone_name = Column(String(100), nullable=False)
    person_count = Column(Integer, default=0)
    density_level = Column(String(50), default="LOW")  # LOW, MEDIUM, HIGH, CRITICAL
    max_capacity = Column(Integer, default=350)
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    camera = relationship("Camera")
