from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.core.database import Base

class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    camera_id = Column(Integer, ForeignKey("cameras.id"), nullable=False)
    alert_type = Column(String(100), nullable=False) # e.g., "High Crowd Density", "Running"
    severity = Column(String(50), nullable=False) # LOW, MEDIUM, HIGH, CRITICAL
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    status = Column(String(50), default="NEW") # NEW, ACKNOWLEDGED, RESOLVED
    snapshot_url = Column(String(500), nullable=True)
    description = Column(Text, nullable=True)

    camera = relationship("Camera")
