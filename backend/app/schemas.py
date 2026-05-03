from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional, Dict, Any, List


class SignalCreate(BaseModel):
    component_id: str = Field(..., examples=["CACHE_CLUSTER_01"])
    component_type: str = Field(..., examples=["CACHE"])
    message: str = Field(..., examples=["Cache node not responding"])
    latency_ms: Optional[int] = None
    timestamp: Optional[datetime] = None
    metadata: Optional[Dict[str, Any]] = None


class StatusUpdate(BaseModel):
    status: str


class OwnerUpdate(BaseModel):
    owner: str = Field(..., examples=["SRE Team"])


class RCACreate(BaseModel):
    root_cause_category: str
    summary: str
    fix_applied: str
    prevention_steps: str
    start_time: datetime
    end_time: datetime


class IncidentResponse(BaseModel):
    id: int
    component_id: str
    component_type: str
    severity: str
    alert_type: str
    status: str
    owner: str
    signal_count: int
    mttr_seconds: Optional[int] = None
    start_time: datetime
    end_time: Optional[datetime] = None

    class Config:
        from_attributes = True


class DashboardResponse(BaseModel):
    active_incidents: List[IncidentResponse]
