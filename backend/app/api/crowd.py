from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
from pydantic import BaseModel
from typing import Optional
from datetime import datetime

from app.core.database import get_db
from app.models.crowd_log import CrowdLog

router = APIRouter()

class CrowdZoneCreate(BaseModel):
    camera_id: int
    zone_name: str
    person_count: int
    density_level: str = "LOW"
    max_capacity: int = 350

class CrowdZoneResponse(BaseModel):
    id: int
    camera_id: int
    zone_name: str
    person_count: int
    density_level: str
    max_capacity: int
    timestamp: datetime

    class Config:
        from_attributes = True

class CrowdSummary(BaseModel):
    total_count: int
    active_zones: int
    highest_density: str
    zones: List[CrowdZoneResponse]

@router.post("/zones", response_model=CrowdZoneResponse, status_code=status.HTTP_201_CREATED)
def create_crowd_zone(zone_in: CrowdZoneCreate, db: Session = Depends(get_db)):
    """Log a crowd zone snapshot from the AI pipeline or manual input."""
    db_zone = CrowdLog(**zone_in.model_dump())
    db.add(db_zone)
    db.commit()
    db.refresh(db_zone)
    return db_zone

@router.get("/zones", response_model=List[CrowdZoneResponse])
def get_crowd_zones(db: Session = Depends(get_db)):
    """Get the latest crowd zone snapshot for each zone_name (most recent entry per zone)."""
    # Subquery: max timestamp per zone_name
    subq = (
        db.query(CrowdLog.zone_name, func.max(CrowdLog.timestamp).label("latest"))
        .group_by(CrowdLog.zone_name)
        .subquery()
    )
    zones = (
        db.query(CrowdLog)
        .join(subq, (CrowdLog.zone_name == subq.c.zone_name) & (CrowdLog.timestamp == subq.c.latest))
        .all()
    )
    return zones

@router.get("/summary", response_model=CrowdSummary)
def get_crowd_summary(db: Session = Depends(get_db)):
    """Get aggregated crowd summary with total count and highest density."""
    # Get latest snapshot per zone
    subq = (
        db.query(CrowdLog.zone_name, func.max(CrowdLog.timestamp).label("latest"))
        .group_by(CrowdLog.zone_name)
        .subquery()
    )
    zones = (
        db.query(CrowdLog)
        .join(subq, (CrowdLog.zone_name == subq.c.zone_name) & (CrowdLog.timestamp == subq.c.latest))
        .all()
    )

    total_count = sum(z.person_count for z in zones)
    active_zones = len(zones)

    density_order = {"LOW": 0, "MEDIUM": 1, "HIGH": 2, "CRITICAL": 3}
    highest = "LOW"
    for z in zones:
        if density_order.get(z.density_level, 0) > density_order.get(highest, 0):
            highest = z.density_level

    return CrowdSummary(
        total_count=total_count,
        active_zones=active_zones,
        highest_density=highest,
        zones=zones
    )
