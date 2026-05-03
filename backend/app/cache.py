import json
import redis
from app.config import REDIS_HOST, REDIS_PORT

redis_client = redis.Redis(host=REDIS_HOST, port=REDIS_PORT, decode_responses=True)
DASHBOARD_KEY = "dashboard:active_incidents"


def set_dashboard_cache(incidents):
    data = []
    for incident in incidents:
        data.append({
            "id": incident.id,
            "component_id": incident.component_id,
            "component_type": incident.component_type,
            "severity": incident.severity,
            "alert_type": incident.alert_type,
            "status": incident.status,
            "owner": incident.owner,
            "signal_count": incident.signal_count,
            "mttr_seconds": incident.mttr_seconds,
            "start_time": incident.start_time.isoformat() if incident.start_time else None,
            "end_time": incident.end_time.isoformat() if incident.end_time else None,
        })
    redis_client.setex(DASHBOARD_KEY, 10, json.dumps(data))


def get_dashboard_cache():
    cached = redis_client.get(DASHBOARD_KEY)
    if not cached:
        return None
    return json.loads(cached)


def clear_dashboard_cache():
    redis_client.delete(DASHBOARD_KEY)
