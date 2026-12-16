# Code reviewer memory

## Exceptions (intended, do not flag)
- Kafka is in /actuator/health but NOT in readiness/liveness; readiness = readinessState,db; outbox covers Kafka outages (ADR 0006). (2026-12-15)
- `show-details: always` on health is known; to restrict before deploy (USR-2). (2026-12-15)

## Conventions
- Reviews include uncommitted work: compare `git diff` (working tree) vs `git diff --cached` (staged); they can differ. (2026-12-15)

## Hot spots
- Health indicators that open network clients per call (Kafka Admin): check log noise, close() blocking, and what /actuator/health root status does when the dependency is down. (2026-12-15)

## Tests
- Service tests bring their own Postgres (Testcontainers + @ServiceConnection, same image as docker-compose.yaml). To check independence from local config, copy poms + src to a scratch dir and run there with DB/Kafka URLs pointing at dead ports. (2026-12-16)
- No pom declares the failsafe plugin, so `verify` runs only surefire names (*Test, *Tests, ...). A class named `*IT` would silently never run, and CI would stay green. (2026-12-16)
