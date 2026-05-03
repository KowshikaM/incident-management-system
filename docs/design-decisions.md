# Design Decisions

## API Gateway

API Gateway / APISIX is kept as an optional production layer. For this assignment, FastAPI directly exposes the APIs and Redis-backed rate limiting is implemented inside FastAPI. In production, APISIX or Azure API Management can be placed before FastAPI for centralized security, routing, authentication, and load balancing.

## Kafka vs RabbitMQ

Kafka is used because the system receives continuous high-volume infrastructure signals. RabbitMQ is excellent for task queues, but Kafka is better for event streaming, buffering, replay, and scaling consumers.

## PostgreSQL

PostgreSQL is used as the source of truth because incident status transitions, RCA records, MTTR, and timeline history require transactional consistency.

## Redis

Redis is used for two purposes: sliding-window rate limiting and dashboard hot-path cache. The assignment asks for a cache layer for real-time dashboard state. Redis is not mandatory by name, but it is a strong and standard implementation choice.

## Debouncing / Alert Correlation

The first implementation used a strict 10-second window. The upgraded implementation uses active-incident correlation: if the same component already has an incident in OPEN, ACKNOWLEDGED, INVESTIGATING, or RESOLVED state, new signals are linked to that incident until it is CLOSED. This gives cleaner enterprise-grade incident correlation and reduces alert noise.

## Incident Workflow

The upgraded lifecycle is:

OPEN → ACKNOWLEDGED → INVESTIGATING → RESOLVED → CLOSED

This adds an acknowledgement step before investigation and improves accountability. The system also supports owner assignment and timeline history.
