---
paths:
  - "services/analytics/**/*.py"
---

# FastAPI conventions (analytics service)

- Request and response models with Pydantic; never return raw dicts from endpoints.
- Dependencies (database sessions, config, clients) through FastAPI dependency injection.
- `async` for I/O (database, HTTP, Kafka); heavy calculations (pandas) run outside the event loop.
- Endpoints are thin: validate, call a service function, return a model.
- Kafka consumers are idempotent: processing the same event twice gives the same result.
