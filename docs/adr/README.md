# Architecture Decision Records (ADRs)

One short file per decision: what we decided, what else we considered, and what we gave up.
Files are numbered in the order decisions are made and never renumbered. A changed decision gets a new ADR that "supersedes" the old one; the old file stays.

## Template

```
# NNNN. Title

Status: Proposed | Accepted | Superseded by NNNN
Date: YYYY-MM-DD

## Context
The problem and the forces around it.

## Options
1. ...
2. ...

## Decision
What we chose.

## Why
The reasons.

## Trade-offs accepted
What we gave up or what gets harder because of this choice.
```

## Index

| # | Decision | Status |
|---|---|---|
| [0001](0001-separate-user-and-account.md) | Separate user from practice account | Accepted |
| [0002](0002-roles-user-and-admin.md) | Two roles: user and admin | Accepted |
| [0003](0003-service-boundaries.md) | A few services, split where needs differ | Accepted |
| [0004](0004-languages-and-frameworks.md) | Java + Spring Boot, Python + FastAPI, Next.js | Accepted |
| [0005](0005-data-storage.md) | Data storage: Postgres, Redis, TimescaleDB, Kafka, in-memory order book | Accepted |
| [0006](0006-communication-and-messaging.md) | REST, WebSocket, Kafka, outbox | Accepted |
| [0007](0007-authentication.md) | Our own auth: Spring Security + JWT | Accepted |
| [0008](0008-gateway.md) | Kubernetes Gateway API + Envoy Gateway | Accepted |
| [0009](0009-infrastructure-and-deployment.md) | docker compose → Kubernetes (GKE), Helm, Terraform | Accepted |
| [0010](0010-observability.md) | OpenTelemetry + Prometheus first, Grafana / Loki / Tempo later | Accepted |
| [0011](0011-ci-cd.md) | CI/CD with GitHub Actions | Accepted |
| [0012](0012-code-and-repository-conventions.md) | Monorepo, Flyway, plain SQL for money, module boundaries | Accepted |
| [0013](0013-read-heavy-design-and-cqrs.md) | Read-heavy design: partial CQRS, read replicas later | Accepted |
| [0014](0014-user-chooses-starting-amount.md) | The user chooses the starting amount; monthly deposits later | Accepted |
| [0015](0015-code-formatting-and-linting.md) | Spotless + palantir format checked in CI; Error Prone later | Accepted |
