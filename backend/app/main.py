from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import Base, engine
from app import models
from app.schema_migrations import run_lightweight_migrations
from app.routes import signals, incidents, rca, health, metrics
from app.kafka_producer import start_kafka_producer, stop_kafka_producer
from app.metrics_store import start_metrics_logger

Base.metadata.create_all(bind=engine)
run_lightweight_migrations()


@asynccontextmanager
async def lifespan(app: FastAPI):
    start_metrics_logger()
    await start_kafka_producer()
    yield
    await stop_kafka_producer()


app = FastAPI(title="Incident Management System API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(signals.router)
app.include_router(incidents.router)
app.include_router(rca.router)
app.include_router(health.router)
app.include_router(metrics.router)


@app.get("/")
def root():
    return {"message": "IMS Backend is running"}
