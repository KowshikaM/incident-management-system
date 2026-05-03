import time
import redis
from fastapi import HTTPException, Request
from app.config import REDIS_HOST, REDIS_PORT, RATE_LIMIT_REQUESTS, RATE_LIMIT_WINDOW_SECONDS

redis_client = redis.Redis(host=REDIS_HOST, port=REDIS_PORT, decode_responses=True)


def check_rate_limit(request: Request):
    client_ip = request.client.host if request.client else "unknown"
    key = f"rate_limit:{client_ip}"
    now_ms = int(time.time() * 1000)
    window_start_ms = now_ms - (RATE_LIMIT_WINDOW_SECONDS * 1000)

    redis_client.zremrangebyscore(key, 0, window_start_ms)
    member = f"{now_ms}:{time.time_ns()}"
    redis_client.zadd(key, {member: now_ms})
    redis_client.expire(key, RATE_LIMIT_WINDOW_SECONDS)

    request_count = redis_client.zcard(key)
    if request_count > RATE_LIMIT_REQUESTS:
        raise HTTPException(status_code=429, detail="Rate limit exceeded. Please try again later.")
