from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session
from sqlalchemy import func, cast, Date
from app.core.database import get_db
from app.models.alert import Alert
import csv
from io import StringIO
from datetime import datetime, timezone, timedelta

router = APIRouter()

@router.get("/alerts/csv")
def download_alerts_csv(days: int = 7, db: Session = Depends(get_db)):
    cutoff = datetime.now(timezone.utc) - timedelta(days=days)
    alerts = db.query(Alert).filter(Alert.timestamp >= cutoff).all()

    output = StringIO()
    writer = csv.writer(output)
    writer.writerow(["ID", "Camera ID", "Alert Type", "Severity", "Status", "Timestamp"])

    for alert in alerts:
        writer.writerow([
            alert.id,
            alert.camera_id,
            alert.alert_type,
            alert.severity,
            alert.status,
            alert.timestamp.isoformat()
        ])

    return Response(
        content=output.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=alerts_{days}days.csv"}
    )

@router.get("/summary")
def get_report_summary(db: Session = Depends(get_db)):
    total_alerts = db.query(Alert).count()
    new_alerts = db.query(Alert).filter(Alert.status == "NEW").count()
    critical_alerts = db.query(Alert).filter(Alert.severity == "CRITICAL").count()

    return {
        "total_alerts": total_alerts,
        "new_alerts": new_alerts,
        "critical_alerts": critical_alerts
    }

@router.get("/alerts-by-day")
def get_alerts_by_day(days: int = 7, db: Session = Depends(get_db)):
    """
    Returns real alert counts grouped by day for the past N days.
    Used by the Reports weekly bar chart.
    """
    cutoff = datetime.now(timezone.utc) - timedelta(days=days)

    rows = (
        db.query(
            cast(Alert.timestamp, Date).label("day"),
            func.count(Alert.id).label("count")
        )
        .filter(Alert.timestamp >= cutoff)
        .group_by(cast(Alert.timestamp, Date))
        .order_by(cast(Alert.timestamp, Date))
        .all()
    )

    # Build a complete list for the past N days (fill 0 for missing days)
    result = []
    today = datetime.now(timezone.utc).date()
    for i in range(days - 1, -1, -1):
        d = today - timedelta(days=i)
        day_label = d.strftime("%a")  # Mon, Tue, etc.
        count = 0
        for row in rows:
            if row.day == d:
                count = row.count
                break
        result.append({"day": day_label, "date": d.isoformat(), "alerts": count})

    return result

@router.get("/alerts-by-severity")
def get_alerts_by_severity(db: Session = Depends(get_db)):
    """
    Returns real alert counts grouped by severity level.
    Used by the Reports severity pie chart.
    """
    rows = (
        db.query(Alert.severity, func.count(Alert.id).label("count"))
        .group_by(Alert.severity)
        .all()
    )

    result = []
    for row in rows:
        result.append({"name": row.severity, "value": row.count})

    # Ensure all severity levels are present even if 0
    existing = {r["name"] for r in result}
    for level in ["LOW", "MEDIUM", "HIGH", "CRITICAL"]:
        if level not in existing:
            result.append({"name": level, "value": 0})

    return result
