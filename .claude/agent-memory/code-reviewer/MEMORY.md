# Code reviewer memory

## Exceptions (intended, do not flag)
- Kafka is in /actuator/health but NOT in readiness/liveness; readiness = readinessState,db; outbox covers Kafka outages (ADR 0006). (2026-12-15)
- `show-details: always` on health is known; to restrict before deploy (USR-2). (2026-12-15)

## Conventions
- Reviews include uncommitted work: compare `git diff` (working tree) vs `git diff --cached` (staged); they can differ. (2026-12-15)

## Hot spots
- Health indicators that open network clients per call (Kafka Admin): check log noise, close() blocking, and what /actuator/health root status does when the dependency is down. (2026-12-15)

## Tests
- Until FND-5, contextLoads tests need local Postgres; Testcontainers planned in FND-5. (2026-12-15)
