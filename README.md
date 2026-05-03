# Incident Management System

A professional Incident Management System designed to handle infrastructure failure signals with real-time incident tracking, automated alert grouping, and mandatory RCA enforcement.

## What is This Project?

This system solves the problem of **alert chaos** by:
- Receiving error signals from your infrastructure
- Grouping duplicate alerts into a single incident
- Tracking incidents through a structured lifecycle
- Enforcing Root Cause Analysis (RCA) before closure
- Calculating Mean Time To Resolution (MTTR)

Think of it as a **central hub for your infrastructure incidents** - all alerts come in, get organized, tracked, and resolved with accountability.

---

## Tech Stack

| Component | Technology | Purpose |
|---|---|---|
| **Frontend** | React | User dashboard and incident management UI |
| **Backend** | FastAPI | REST API for incident management |
| **Message Broker** | Kafka | Asynchronous signal processing |
| **Background Worker** | Python | Processes signals and creates/updates incidents |
| **Database** | PostgreSQL | Stores all incident data and history |
| **Cache/Rate Limiting** | Redis | Request throttling and performance optimization |
| **Deployment** | Docker Compose | Complete containerized setup |

---

## Key Features

 **Signal Ingestion** - Receive error signals via REST API  
 **Smart Grouping** - Debounce and group duplicate alerts automatically  
 **Lifecycle Management** - Track incidents through: OPEN → ACKNOWLEDGED → INVESTIGATING → RESOLVED → CLOSED  
 **Mandatory RCA** - Incidents cannot be closed without Root Cause Analysis submission  
 **Owner Assignment** - Assign team members to incidents  
 **MTTR Tracking** - Calculate resolution time automatically  
 **Rate Limiting** - Prevent API abuse with Redis-backed rate limiting  
 **Real-time Dashboard** - React-based web interface for incident monitoring  
 **Asynchronous Processing** - Kafka-based background processing for scalability  

---

## Project Structure

```
incident-management-system/
├── backend/                    # FastAPI backend server
│   ├── app/                   
│   │   ├── main.py            # Main FastAPI app
│   │   ├── models.py          # Database models
│   │   ├── schemas.py         # Request/response schemas
│   │   ├── database.py        # Database connection
│   │   ├── config.py          # Configuration settings
│   │   ├── cache.py           # Redis caching
│   │   ├── rate_limiter.py    # Rate limiting logic
│   │   ├── kafka_producer.py  # Kafka integration
│   │   └── routes/            # API endpoints
│   │       ├── incidents.py   # Incident endpoints
│   │       ├── health.py      # Health check
│   │       └── rca.py         # RCA submission
│   ├── worker/                # Background worker process
│   │   ├── worker.py          # Main worker loop
│   │   ├── processor.py       # Signal processing logic
│   │   └── severity.py        # Severity classification
│   ├── tests/                 # Unit tests
│   ├── Dockerfile
│   └── requirements.txt
│
├── frontend/                   # React dashboard
│   ├── src/
│   │   ├── main.jsx           # App entry point
│   │   ├── App.jsx            # Main App component
│   │   ├── api.js             # API client
│   │   ├── components/        # Reusable components
│   │   └── pages/             # Page components
│   ├── Dockerfile
│   └── package.json
│
├── sample-data/
│   └── send_signals.py        # Script to send test signals
│
├── docs/                      # Documentation
│   ├── architecture.md
│   └── design-decisions.md
│
├── docker-compose.yml         # Docker orchestration
└── README.md                  # This file
```

---

## Prerequisites

Before you start, make sure you have installed:

- **Docker Desktop** (includes Docker & Docker Compose)
  - Download: https://www.docker.com/products/docker-desktop
  - Windows users: Enable WSL 2 during installation
  
- **Python 3.8+** (for running sample data scripts)
  - Download: https://www.python.org/downloads/

- **Git** (to clone the repository)
  - Download: https://git-scm.com/

---

## How to Run (Quick Reference)

```bash
git clone <your-github-repository-link>
cd incident-management-system
docker compose up -d --build
docker ps
curl http://localhost:8000/health
python sample-data/send_signals.py
```

Then open in your browser:
- **Dashboard**: http://localhost:5173
- **API Docs**: http://localhost:8000/docs

---

## Quick Start (5 minutes)

### Step 1: Clone and Navigate to Project

```bash
git clone <repository-url>
cd incident-management-system
```

### Step 2: Start All Services

```bash
docker compose up -d --build
```

This command will:
- Build all Docker images
- Start all 7 containers (backend, frontend, kafka, postgres, redis, worker, zookeeper)
- Set up networking between services

### Step 3: Wait for Services to Initialize

```bash
# Check container status
docker ps

# You should see these containers running:
# - ims_frontend
# - ims_backend
# - ims_worker
# - ims_kafka
# - ims_postgres
# - ims_redis
# - ims_zookeeper
```

Wait ~30 seconds for services to fully initialize.

---

## Access the Application

Once all containers are running:

| Component | URL |
|---|---|
| **Frontend Dashboard** | http://localhost:5173 |
| **Backend API Docs** | http://localhost:8000/docs |
| **Health Check** | http://localhost:8000/health |

---

## Testing the System

### 1. Check Backend Health

```bash
# Linux / Mac
curl http://localhost:8000/health

# Windows
curl.exe http://localhost:8000/health
```

Expected response:
```json
{"status":"ok","postgres":"connected","redis":"connected"}
```

### 2. Send Sample Signals

```bash
python sample-data/send_signals.py
```

This script simulates infrastructure failure signals (errors, warnings, etc.)

### 3. View Created Incidents

```bash
curl http://localhost:8000/incidents
```

You'll see incidents that were automatically created from the signals.

### 4. Check Worker Logs

```bash
docker compose logs worker --tail=50
```

This shows the background worker processing signals.

### 5. Visit Dashboard

Open http://localhost:5173 in your browser to see the incident dashboard.

---

## How It Works (Architecture Flow)

```
┌──────────────┐
│   Signals    │  (Error alerts from infrastructure)
│  API Ingress │
└──────┬───────┘
       │
       ▼
┌──────────────────┐
│   FastAPI        │  (Validates and accepts signals)
│   Backend        │
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│   Kafka Topic    │  (Message queue for async processing)
│   signals        │
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│  Python Worker   │  (Processes signals, deduplicates)
│  (Kafka Consumer)│
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│   PostgreSQL     │  (Stores incidents, RCA, history)
│   Database       │
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│   Redis Cache    │  (Speeds up dashboard, rate limiting)
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│   React          │  (User views/manages incidents)
│   Dashboard      │
└──────────────────┘
```

---

## Incident Lifecycle

Every incident follows this workflow:

```
OPEN
  ↓
  (Incident is created when signals arrive)
  ↓
ACKNOWLEDGED
  ↓
  (Team member reviews and acknowledges)
  ↓
INVESTIGATING
  ↓
  (Team member investigates the issue)
  ↓
RESOLVED
  ↓
  (Issue is fixed)
  ↓
⚠️ RCA REQUIRED - Cannot proceed without Root Cause Analysis!
  ↓
CLOSED
  ↓
  (Incident is closed with lessons learned)
```

### RCA (Root Cause Analysis) Requirements

Before closing an incident, submit:
- **Root Cause Category** - What type of issue was it?
- **Summary** - What happened?
- **Fix Applied** - How was it fixed?
- **Prevention Steps** - How do we prevent it?
- **Start & End Time** - Incident duration

### MTTR Calculation

```
MTTR = End Time - Start Time
```

MTTR is automatically calculated from the timestamps.

---

## Common Commands

### View Logs

```bash
# All services
docker compose logs -f

# Specific service
docker compose logs -f backend
docker compose logs -f worker
docker compose logs -f frontend
```

### Stop Services

```bash
docker compose down
```

### Restart Services

```bash
docker compose restart
```

### Reset Everything (Database Wipe)

```bash
docker compose down -v
docker compose up -d --build
```

---

## Troubleshooting

### 1. Services Not Starting?

```bash
# Check logs
docker compose logs

# Restart everything
docker compose down
docker compose up -d --build
```

### 2. Port Already in Use?

```bash
# Find process using port 8000
lsof -i :8000        # Linux/Mac
netstat -ano | findstr :8000  # Windows

# Kill the process or change port in docker-compose.yml
```

### 3. Cannot Connect to Frontend?

```bash
# Ensure frontend container is running
# Linux / Git Bash
docker ps | grep frontend

# Windows PowerShell
docker ps | findstr frontend

# Check logs
docker compose logs frontend
```

### 4. Backend API Not Responding?

```bash
# Test health endpoint
curl http://localhost:8000/health

# Check backend logs
docker compose logs backend
```

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Check backend, PostgreSQL, and Redis health |
| POST | `/signals` | Send a failure signal |
| GET | `/incidents` | List active incidents |
| GET | `/incidents/{id}` | Get incident details, raw signals, RCA, and timeline |
| PATCH | `/incidents/{id}/owner` | Assign incident owner |
| PATCH | `/incidents/{id}/status` | Update incident status |
| POST | `/incidents/{id}/rca` | Submit RCA and calculate MTTR |

Full API documentation: http://localhost:8000/docs

---

## Example Workflow

### Scenario: Database Server Down

1. **Signal Generated** - Monitoring alerts: "Database server connection timeout"

2. **Incident Created** - System automatically creates incident #1001
   - Status: OPEN
   - Severity: P0 (Critical)
   - Title: "Database Connection Failure"

3. **Engineer Acknowledges** - Team member marks as ACKNOWLEDGED

4. **Investigation Starts** - Status changed to INVESTIGATING
   - Engineer checks database server
   - Finds disk space is full

5. **Issue Resolved** - Status changed to RESOLVED
   - Disk space freed up
   - Database connections restored

6. **RCA Submitted** - Cannot close without this
   - Root Cause: "Unmonitored log file growth"
   - Fix: "Enabled log rotation"
   - Prevention: "Added monitoring alert for disk space"

7. **Incident Closed** - Status changed to CLOSED
   - MTTR: 45 minutes
   - RCA documented for future reference

---

## Performance & Scalability

- **Rate Limiting**: Redis-backed rate limiting prevents API abuse (default: 100 req/min per IP)
- **Asynchronous Processing**: Kafka ensures signals don't block API responses
- **Database Indexing**: PostgreSQL queries optimized for incident searches
- **Caching**: Redis caches dashboard data for fast UI updates

---

## Future Enhancements

- Prometheus metrics and Grafana dashboards
- Email/SMS notifications for critical incidents
- Slack integration for team alerts
- AI-powered RCA suggestions
- Multi-team support with role-based access
- Incident escalation workflows
- SLA breach notifications
- Historical analytics and trends

---
## Conclusion

This project demonstrates a working Incident Management System with FastAPI, Kafka, PostgreSQL, Redis, React, and Docker Compose. It supports asynchronous signal processing, duplicate alert grouping, incident lifecycle tracking, mandatory RCA, MTTR calculation, owner assignment, and dashboard-based incident management.


