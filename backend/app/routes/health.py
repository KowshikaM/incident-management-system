from fastapi import APIRouter
from sqlalchemy import text
from app.database import SessionLocal
from app.rate_limiter import redis_client

router = APIRouter(tags=["Health"])


@router.get("/health")
def health():
    db_status = "disconnected"
    redis_status = "disconnected"

    try:
        db = SessionLocal()
        db.execute(text("SELECT 1"))
        db.close()
        db_status = "connected"
    except Exception as error:
        db_status = f"error: {error}"

    try:
        redis_client.ping()
        redis_status = "connected"
    except Exception as error:
        redis_status = f"error: {error}"

    return {"status": "ok", "postgres": db_status, "redis": redis_status}
