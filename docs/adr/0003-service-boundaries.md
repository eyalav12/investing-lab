# 0003. A few services, split where needs differ

Status: Accepted
Date: 2026-11-02

## Context
We want distributed-systems practice and horizontal scaling (see `docs/design/non-functional-requirements.md`), but money must stay exactly right. Splitting too early turns every fill into a distributed transaction.

## Options
1. **One monolith.** Simplest; little distributed-systems practice; one scaling unit.
2. **Fine-grained microservices** (orders, ledger, portfolio, users each separate). Each fill touches several services, so it needs sagas and compensation from day 1.
3. **A few services, split where scaling or failure needs differ**, with modules inside the core.

## Decision
Option 3. Four services:
- **Market data:** provider connections, high throughput, always on.
- **Trading:** users, login, accounts, orders, fills, ledger, portfolio, as one service with strict internal modules (a modular monolith, see ADR 0012).
- **Realtime:** WebSocket connections to browsers.
- **Analytics** (Python): ghost, stats; later backtests and AI.

## Why
- Each split has a real reason: different load (market data, realtime), different language (analytics).
- Money changes stay in one database transaction inside trading.
- Strict modules inside trading keep the option to split later.

## Trade-offs accepted
- More moving parts than a monolith: deployment, network failures, eventual consistency between services.
- Trading is a large service; its module boundaries must be enforced or it becomes a "big ball of mud".
- Later split candidates: notifications, identity, competitions, a read-side portfolio service (CQRS).
