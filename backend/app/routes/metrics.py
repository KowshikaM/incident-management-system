from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Incident, RawSignal
from app.metrics_store import get_metrics

router = APIRouter(tags=["Metrics"])


@router.get("/metrics")
def metrics(db: Session = Depends(get_db)):
    base = get_metrics()
    base["total_incidents"] = db.query(Incident).count()
    base["total_raw_signals"] = db.query(RawSignal).count()
    return base
