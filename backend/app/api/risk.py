from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from datetime import datetime

from app.core.database import get_db
from app.models.risk_log import RiskLog
from app.models.alert import Alert
from app.models.crowd_log import CrowdLog
from sqlalchemy import func

router = APIRouter()

class RiskCreate(BaseModel):
    safety_index: int = 100
    risk_level: str = "LOW"
    crowd_count: int = 0
    active_alerts: int = 0
    behavior_alerts: int = 0

class RiskResponse(BaseModel):
    id: int
    safety_index: int
    risk_level: str
    crowd_count: int
    active_alerts: int
    behavior_alerts: int
    timestamp: datetime

    class Config:
        from_attributes = True

@router.post("/log", response_model=RiskResponse, status_code=status.HTTP_201_CREATED)
def log_risk(risk_in: RiskCreate, db: Session = Depends(get_db)):
    """Manually log a risk assessment snapshot."""
    db_risk = RiskLog(**risk_in.model_dump())
    db.add(db_risk)
    db.commit()
    db.refresh(db_risk)
    return db_risk

@router.get("/current", response_model=RiskResponse)
def get_current_risk(db: Session = Depends(get_db)):
    """
    Calculate real-time risk from live database state:
    - Crowd count from latest crowd_logs
    - Active alerts count from alerts table
    - Derive safety_index and risk_level dynamically
    """
    # Get total crowd count from latest zone snapshots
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
    crowd_count = sum(z.person_count for z in zones)

    # Count active (non-resolved) alerts
    active_alerts = db.query(Alert).filter(Alert.status != "RESOLVED").count()

    # Count behavior-type alerts
    behavior_alerts = db.query(Alert).filter(
        Alert.status != "RESOLVED",
        Alert.alert_type.in_(["Running", "Sudden Crowd Surge", "Suspicious Activity"])
    ).count()

    # Calculate safety index (0-100) dynamically
    score = 100

    if crowd_count > 500:
        score -= 30
    elif crowd_count > 200:
        score -= 15
    elif crowd_count > 100:
        score -= 5

    # Each active alert penalizes
    score -= min(active_alerts * 5, 30)

    # Behavior alerts are more severe
    score -= min(behavior_alerts * 10, 20)

    score = max(0, min(100, score))

    if score > 80:
        risk_level = "LOW"
    elif score > 50:
        risk_level = "MEDIUM"
    elif score > 20:
        risk_level = "HIGH"
    else:
        risk_level = "CRITICAL"

    # Persist snapshot
    db_risk = RiskLog(
        safety_index=score,
        risk_level=risk_level,
        crowd_count=crowd_count,
        active_alerts=active_alerts,
        behavior_alerts=behavior_alerts
    )
    db.add(db_risk)
    db.commit()
    db.refresh(db_risk)

    return db_risk
