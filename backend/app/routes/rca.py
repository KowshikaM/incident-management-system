from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Incident, RCARecord
from app.schemas import RCACreate
from app.cache import clear_dashboard_cache

router = APIRouter(prefix="/incidents", tags=["RCA"])


@router.post("/{incident_id}/rca")
def submit_rca(incident_id: int, rca_data: RCACreate, db: Session = Depends(get_db)):
    incident = db.query(Incident).filter(Incident.id == incident_id).first()
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")

    required_text_values = [
        rca_data.root_cause_category,
        rca_data.summary,
        rca_data.fix_applied,
        rca_data.prevention_steps,
    ]
    if any(not value.strip() for value in required_text_values):
        raise HTTPException(status_code=400, detail="RCA fields must not be empty")

    if rca_data.end_time <= rca_data.start_time:
        raise HTTPException(status_code=400, detail="End time must be after start time")

    existing_rca = db.query(RCARecord).filter(RCARecord.incident_id == incident_id).first()
    if existing_rca:
        raise HTTPException(status_code=400, detail="RCA already submitted for this incident")

    mttr_seconds = int((rca_data.end_time - incident.start_time).total_seconds())
    if mttr_seconds < 0:
        mttr_seconds = int((rca_data.end_time - rca_data.start_time).total_seconds())

    rca = RCARecord(
        incident_id=incident_id,
        root_cause_category=rca_data.root_cause_category,
        summary=rca_data.summary,
        fix_applied=rca_data.fix_applied,
        prevention_steps=rca_data.prevention_steps,
        start_time=rca_data.start_time,
        end_time=rca_data.end_time
    )
    incident.end_time = rca_data.end_time
    incident.mttr_seconds = mttr_seconds

    db.add(rca)
    db.commit()
    db.refresh(incident)
    clear_dashboard_cache()
    return {"message": "RCA submitted successfully", "mttr_seconds": mttr_seconds, "incident": incident}
