---
paths:
  - "**/src/main/java/**/*.java"
  - "**/src/main/resources/application*.{yml,yaml}"
---

# Spring Boot conventions

- Constructor injection only (no `@Autowired` on fields).
- Configuration through `@ConfigurationProperties` classes; no hard-coded URLs, limits or secrets. Secrets come from environment variables.
- Controllers are thin: validate input (Bean Validation), call one service method, map the result. No business logic in controllers.
- `@Transactional` on service methods, never on controllers. Keep transactions short; no network calls (Kafka, HTTP) inside a database transaction; use the outbox table instead (ADR 0006).
- **Money paths use plain SQL with `JdbcClient`** (ADR 0012): every query and lock is explicit (`SELECT ... FOR UPDATE`).
- Modules talk only through public APIs; Spring Modulith / ArchUnit tests enforce it.
- REST: plural nouns (`/api/orders`), errors as Problem Details (`application/problem+json`), order creation accepts an `Idempotency-Key` header.
- Every endpoint checks that the resource belongs to the logged-in user (ADR 0001, 0007). Return 404, not 403, for other users' resources.
