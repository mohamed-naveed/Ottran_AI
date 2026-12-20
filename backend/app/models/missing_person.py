from sqlalchemy import Column, Integer, String, DateTime, Text
from datetime import datetime, timezone
from app.core.database import Base

class MissingPerson(Base):
    __tablename__ = "missing_persons"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False, index=True)
    age = Column(Integer, nullable=True)
    gender = Column(String(20), nullable=True)
    contact_number = Column(String(50), nullable=True)
    photo_url = Column(String(500), nullable=False)
    embedding = Column(Text, nullable=True) # JSON serialized list of 512 float values
    status = Column(String(50), default="MISSING")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
