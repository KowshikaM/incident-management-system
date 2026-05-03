# Testing Notes

## cURL Testing

Use cURL to test individual endpoints:

```bash
curl http://localhost:8000/health
curl http://localhost:8000/incidents
```

Send a signal:

```bash
curl -X POST http://localhost:8000/signals -H "Content-Type: application/json" -d "{\"component_id\":\"RDBMS_01\",\"component_type\":\"RDBMS\",\"message\":\"Database connection timeout\"}"
```

## JMeter Testing

Create a Thread Group and HTTP Request sampler for `POST /signals`. Use JSON request body and `Content-Type: application/json` header.

Suggested demo test:

- Threads: 100
- Loop count: 100
- Total requests: 10,000

Record screenshots of JMeter summary report, backend logs, worker logs, dashboard, and RCA validation.
