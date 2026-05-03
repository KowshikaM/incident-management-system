# Backpressure Handling

Backpressure means protecting the system when too many signals arrive or when downstream services become slow.

This project handles backpressure in three ways:

1. FastAPI does not write every signal directly to PostgreSQL. It publishes signals to Kafka.
2. Kafka acts as a buffer and stores incoming signals until the worker can process them.
3. The worker processes messages at a controlled speed and writes to PostgreSQL with retry logic.

If PostgreSQL becomes slow, Kafka still holds the incoming messages. This prevents the ingestion API from blocking or crashing.
