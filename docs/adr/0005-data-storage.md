# 0005. Data storage: choose by how the data is used

Status: Accepted
Date: 2026-11-02

## Context
The app has very different kinds of data: money that must be exact, prices that change every millisecond, years of price history, and events flowing between services. One store can't serve all of them well.

## Options
1. **Postgres for everything.** Simple, one system to run; too slow for the hot "latest price" reads and heavy for event streaming.
2. **A store per kind of data**, each justified by its access pattern.

## Decision
Option 2, with each service owning its data (no service reads another's tables):

| Data | Store | Why |
|---|---|---|
| Users, accounts, orders, fills, ledger, positions | **PostgreSQL** (trading database) | ACID transactions; exact money |
| Latest quote per symbol (last, bid, ask, sizes) | **Redis** | In memory, very fast reads; safe to lose, the next update refills it |
| Waiting limit / stop orders, for matching | **In memory** in trading, sorted by price per symbol | Fastest check on every price update; rebuilt from Postgres on restart (Postgres is the truth) |
| Candles and price history | **TimescaleDB** (Postgres extension) | Time-series compression and range queries with normal SQL |
| Events between services | **Kafka** (ADR 0006) | Many readers, replay |
| Ghost and stats | Analytics' **own** Postgres / Timescale database | Built from Kafka events |
| Rate limit counters, short-lived data | **Redis** | Fast, expiring keys |

Locally: one Postgres server with a separate database per service. Later, when measured load needs it: a read replica for heavy reads, object storage for files, Postgres full-text then OpenSearch for news, pgvector for AI.

## Why
- Each store is chosen by how its data is read and written, not by habit.
- Postgres stays the source of truth for anything that matters; Redis and memory are fast copies.

## Trade-offs accepted
- More systems to run, monitor and back up.
- Fast copies can be briefly out of date; code must handle stale or missing quotes (fallback, stale detection).
- Database per service means no cross-service joins; data needed elsewhere travels as events.
