# Quick Start

## 1. Start the full project

First run only once:

```bash
docker compose up --build
```

For future small code changes, rebuild only the changed services. This avoids pulling or reinstalling PostgreSQL, Redis, Kafka, and Zookeeper again.

```bash
docker compose up -d --build backend worker frontend
```

## 2. Open the apps

- Frontend: http://localhost:5173
- Backend Swagger: http://localhost:8000/docs
- Health: http://localhost:8000/health

## 3. Send sample signals

In another terminal:

```bash
python sample-data/send_signals.py
```

Then refresh the frontend. You should see incidents created.

## 4. Demonstrate upgraded workflow

The upgraded lifecycle is:

OPEN → ACKNOWLEDGED → INVESTIGATING → RESOLVED → CLOSED

Assign an owner, acknowledge the incident, move it to investigating, resolve it, submit RCA, and then close it.

## 5. Demonstrate RCA validation

Try to close an incident before submitting RCA. The backend rejects it. Submit complete RCA through the frontend, then close the incident.
