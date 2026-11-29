# 0013. Read-heavy design: partial CQRS, replicas later

Status: Accepted
Date: 2026-11-03

## Context
Users look far more than they act: prices, portfolio, charts, the ghost and stats are viewed many times for each trade (roughly 100 reads per write). Writes (orders, fills, ledger) are rare but must be exactly right; reads are many and must be fast and cheap. See `docs/design/non-functional-requirements.md`.

## Options
1. **One model for everything:** every page queries the write tables and calculates on the fly. Simple; slow and expensive under load (e.g. stats recalculated from all fills on every page view).
2. **Full CQRS everywhere:** a separate read model for every screen. Fast; a lot of extra code and sync logic for reads that are already cheap.
3. **Partial CQRS:** separate reads only where they are heavy or computed; keep simple reads on the write tables.

## Decision
Option 3.

| Read | How it is served | Separation |
|---|---|---|
| Stats (win rate, fees, ...) and the ghost | Precomputed tables in the **analytics** service's own database (e.g. one `account_stats` row per account), updated from Kafka events | Different service and database; Kafka is the only link |
| Live prices and updates | **Redis** + **WebSocket push** (realtime service), never polling | Separate path, no database query |
| Positions, orders, history | Read directly from trading's tables | Not separated (cheap reads) |

Later, when load tests show the primary database struggling: a **read replica** of trading's Postgres for heavy, delay-tolerant reads (history, charts, admin lists). A user's own recent actions (orders, balance) are always read from the primary ("read your own writes"), because the replica can lag behind.

Read replicas help reads only: every write still goes to the one primary and is also applied on each replica. If writes ever become the bottleneck, the tools are different (sharding by account, batching, partitioning) and get their own ADR.

## Why
- Effort goes where the load is: correctness on the write path, speed on the read path.
- Precomputed read models turn a heavy calculation into reading one row.
- Push instead of polling avoids thousands of useless requests per second.
- Kafka replay can rebuild a read model from scratch after a bug.

## Trade-offs accepted
- Eventual consistency: stats and the ghost may be a moment behind the latest trade.
- Two models to keep in sync for the separated parts; more code.
- Replicas (later) bring replication lag and the need for read-your-writes rules.
