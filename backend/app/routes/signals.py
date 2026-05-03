from fastapi import APIRouter, Request
from app.schemas import SignalCreate
from app.rate_limiter import check_rate_limit
from app.kafka_producer import publish_signal
from app.metrics_store import increment_signals

router = APIRouter(prefix="/signals", tags=["Signals"])


@router.post("")
async def receive_signal(signal: SignalCreate, request: Request):
    check_rate_limit(request)
    increment_signals()
    signal_data = signal.model_dump(mode="json")
    await publish_signal(signal_data)
    return {"message": "Signal accepted for async processing"}
