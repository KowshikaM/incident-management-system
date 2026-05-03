from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Incident, RawSignal, RCARecord, StatusHistory
from app.schemas import StatusUpdate, OwnerUpdate
from app.cache import get_dashboard_cache, set_dashboard_cache, clear_dashboard_cache

router = APIRouter(prefix="/incidents", tags=["Incidents"])

SEVERITY_ORDER = {"P0": 0, "P1": 1, "P2": 2, "P3": 3}
VALID_TRANSITIONS = {
    "OPEN": ["ACKNOWLEDGED"],
    "ACKNOWLEDGED": ["INVESTIGATING"],
    "INVESTIGATING": ["RESOLVED"],
    "RESOLVED": ["CLOSED"],
    "CLOSED": []
}


def validate_rca_complete(rca: RCARecord | None):
    if not rca:
        raise HTTPException(status_code=400, detail="RCA is required before closing incident")

    required_values = [
        rca.root_cause_category,
        rca.summary,
        rca.fix_applied,
        rca.prevention_steps,
        rca.start_time,
        rca.end_time,
    ]
    if any(value is None or (isinstance(value, str) and not value.strip()) for value in required_values):
        raise HTTPException(status_code=400, detail="Complete RCA is required before closing incident")


@router.get("")
def list_incidents(db: Session = Depends(get_db)):
    cached = get_dashboard_cache()
    if cached is not None:
        return cached

    incidents = db.query(Incident).filter(Incident.status != "CLOSED").all()
    incidents.sort(key=lambda item: SEVERITY_ORDER.get(item.severity, 99))
    set_dashboard_cache(incidents)
    return incidents


@router.get("/{incident_id}")
def get_incident(incident_id: int, db: Session = Depends(get_db)):
    incident = db.query(Incident).filter(Incident.id == incident_id).first()
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")

    raw_signals = db.query(RawSignal).filter(RawSignal.incident_id == incident_id).order_by(RawSignal.id.desc()).all()
    rca = db.query(RCARecord).filter(RCARecord.incident_id == incident_id).first()
    history = db.query(StatusHistory).filter(StatusHistory.incident_id == incident_id).order_by(StatusHistory.id.asc()).all()

    return {"incident": incident, "raw_signals": raw_signals, "rca": rca, "status_history": history}


@router.patch("/{incident_id}/status")
def update_status(incident_id: int, status_update: StatusUpdate, db: Session = Depends(get_db)):
    incident = db.query(Incident).filter(Incident.id == incident_id).first()
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")

    old_status = incident.status
    new_status = status_update.status.upper()

    if new_status not in VALID_TRANSITIONS.get(old_status, []):
        raise HTTPException(status_code=400, detail=f"Invalid transition from {old_status} to {new_status}")

    if new_status == "CLOSED":
        rca = db.query(RCARecord).filter(RCARecord.incident_id == incident_id).first()
        validate_rca_complete(rca)

    incident.status = new_status
    history = StatusHistory(incident_id=incident.id, old_status=old_status, new_status=new_status)
    db.add(history)
    db.commit()
    db.refresh(incident)
    clear_dashboard_cache()
    return {"message": "Status updated successfully", "incident": incident}


@router.patch("/{incident_id}/owner")
def update_owner(incident_id: int, owner_update: OwnerUpdate, db: Session = Depends(get_db)):
    incident = db.query(Incident).filter(Incident.id == incident_id).first()
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")

    owner = owner_update.owner.strip()
    if not owner:
        raise HTTPException(status_code=400, detail="Owner must not be empty")

    incident.owner = owner
    db.commit()
    db.refresh(incident)
    clear_dashboard_cache()
    return {"message": "Owner assigned successfully", "incident": incident}
