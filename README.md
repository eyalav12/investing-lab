# Investing Lab

A web app to practice investing with virtual money at real prices, and to see honestly how good you are compared with a passive S&P 500 "ghost".
It is also a learning project: a real backend built end to end, with a big-company workflow (tickets, PRs, CI, ADRs).

**Status:** foundations. The local environment runs; the services come next.

## Run locally

You need Docker Desktop.

```
copy .env.example .env          # once; then set your own values in .env
docker compose up -d --wait     # starts everything and waits until all are healthy
docker compose ps               # all should show (healthy)
```

| Service | Address from your computer | Used for |
|---|---|---|
| Postgres 18 + TimescaleDB | `localhost:5432` | Databases `trading`, `marketdata`, `analytics` (one per service) |
| Redis 8 | `localhost:6379` | Latest prices, rate limits |
| Kafka 4 (KRaft) | `localhost:9092` | Events between services |

Inside Docker, containers use the service names instead: `postgres:5432`, `redis:6379`, `kafka:29092`.

Connect to Postgres:

```
docker compose exec postgres psql -U <POSTGRES_USER> -d trading
```

Stop: `docker compose stop` (keeps the data). Start from empty databases: `docker compose down -v` (deletes all data).

## Docs

- Decisions and their trade-offs: [`docs/adr/`](docs/adr/README.md)
- Architecture: [`docs/design/high-level-architecture.md`](docs/design/high-level-architecture.md)
- How work flows (ticket → PR → CI → deploy): [`docs/process/workflow.md`](docs/process/workflow.md)
