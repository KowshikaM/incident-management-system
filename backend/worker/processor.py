from datetime import datetime, timezone
import time
from sqlalchemy.orm import Session
from app.models import Incident, RawSignal, StatusHistory
from worker.severity import get_severity, get_alert_type
from worker.cache import refresh_dashboard_cache

ACTIVE_STATUSES = ["OPEN", "ACKNOWLEDGED", "INVESTIGATING", "RESOLVED"]


def db_commit_with_retry(db: Session, retries: int = 3, delay_seconds: float = 0.5):
    last_error = None
    for attempt in range(retries):
        try:
            db.commit()
            return
        except Exception as error:
            last_error = error
            db.rollback()
            time.sleep(delay_seconds * (attempt + 1))
    raise last_error


def process_signal(db: Session, signal: dict):
    component_id = signal.get("component_id")
    component_type = signal.get("component_type")
    message = signal.get("message")

    if not component_id or not component_type or not message:
        raise ValueError("Signal must contain component_id, component_type, and message")

    now = datetime.now(timezone.utc)
    severity = get_severity(component_type)
    alert_type = get_alert_type(severity)

    # Enterprise-style correlation: if the same component already has an active
    # incident, link the new signal to it until that incident is CLOSED. This
    # avoids creating multiple duplicate incidents during long-running outages.
    incident = (
        db.query(Incident)
        .filter(
            Incident.component_id == component_id,
            Incident.status.in_(ACTIVE_STATUSES),
        )
        .order_by(Incident.id.desc())
        .first()
    )

    if incident is None:
        incident = Incident(
            component_id=component_id,
            component_type=component_type,
            severity=severity,
            alert_type=alert_type,
            status="OPEN",
            owner="Unassigned",
            start_time=now,
            signal_count=1,
        )
        db.add(incident)
        db_commit_with_retry(db)
        db.refresh(incident)

        history = StatusHistory(incident_id=incident.id, old_status="NONE", new_status="OPEN")
        db.add(history)
        db_commit_with_retry(db)
    else:
        incident.signal_count += 1
        db_commit_with_retry(db)
        db.refresh(incident)

    raw_signal = RawSignal(
        incident_id=incident.id,
        component_id=component_id,
        component_type=component_type,
        message=message,
        payload=signal,
    )
    db.add(raw_signal)
    db_commit_with_retry(db)
    refresh_dashboard_cache()
    return incident
