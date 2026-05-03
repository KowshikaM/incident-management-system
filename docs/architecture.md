# Architecture

```mermaid
flowchart LR
    A[cURL / JMeter / Sample Script] --> B[FastAPI Ingestion API]
    B --> C[Redis Sliding Window Rate Limiter]
    B --> D[Kafka signals-topic]
    D --> E[Python Worker]
    E --> F[Debouncing + Severity Strategy]
    F --> G[(PostgreSQL Source of Truth)]
    F --> H[(Redis Dashboard Cache)]
    G --> I[FastAPI Incident APIs]
    H --> I
    I --> J[React Dashboard]
```

## Runtime Flow

1. Signal is sent to `POST /signals`.
2. FastAPI validates and rate-limits the request using Redis.
3. Accepted signals are published to Kafka.
4. Worker consumes messages from Kafka.
5. Worker applies severity mapping and active incident correlation.
6. Raw signals, incidents, owner, RCA, MTTR, and timeline history are stored in PostgreSQL.
7. Redis caches active dashboard state.
8. React shows incidents, owner assignment, timeline, raw signals, and RCA form.

## Incident Workflow

OPEN → ACKNOWLEDGED → INVESTIGATING → RESOLVED → CLOSED

CLOSED is allowed only after complete RCA submission.
