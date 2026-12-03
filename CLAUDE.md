# Investing Lab

A web app to practice investing with virtual money at real prices, learn the market, and see honestly how good you are (vs a passive S&P 500 "ghost").
It is also a learning project: real backend work end to end, simulating a big-company workflow.

**Status:** discovery and high-level design done. No code yet. Update this file when the walking skeleton exists.

## Where things are

| What | Where |
|---|---|
| Vision, features, MVP scope, decisions summary | `docs/project-charter.md` (MVP: section 17, decisions: section 18) |
| Decisions with trade-offs | `docs/adr/` (index in `README.md`) |
| Architecture, scale targets | `docs/design/high-level-architecture.md`, `docs/design/non-functional-requirements.md` |
| AI features: practices (evals, guardrails, limits) | `docs/design/ai-systems-practices.md` |
| System design concepts: where each one is practiced (check before a ticket) | `docs/design/system-design-coverage.md` |
| Backlog (epics, tickets) | `docs/product/mvp-backlog.md` |
| Workflow: ticket → PR → CI → deploy | `docs/process/workflow.md` |
| How we work with Claude Code | `docs/process/claude-code-playbook.md` |
| Eyal's daily routine, Solo / Pair / Delegate split for backend | `docs/process/daily-routine.md` |
| Eyal's database learning roadmap (phases, what to watch) | `docs/process/db-learning-roadmap.md` |
| Skills (`/open-pr`, `/new-adr`, `/log`, `/journal`, `/handoff`) and agents (`code-reviewer`, `test-runner`, `researcher`) | `.claude/skills/`, `.claude/agents/` |
| Conventions per language | `.claude/rules/` (load automatically by file path) |

## How we work

- **Plan mode first** for every feature. One ticket = one branch = one PR.
- **Who writes what:** the core domain (orders, fills, ledger, cash reservation, concurrency, important SQL) is written by Eyal by hand. There, Claude explains, reviews and writes tests after; it does not write the implementation unless asked. Plumbing, config, frontend and infrastructure: Claude writes, Eyal reviews.
- **ADRs are the source of truth.** If a change goes against an ADR, stop and say so; a changed decision gets a new ADR that supersedes the old one.
- **Document as we go:** big decisions → ADR (`/new-adr`); everything smaller worth remembering (design / code / SQL decisions, pivots, trade-offs, difficulties, bugs, learnings) → `docs/engineering-log.md` (`/log`); incidents → `docs/postmortems/`; daily summary → `docs/journal.md` (`/journal`).
- **Suggest logging:** when a decision, pivot, trade-off, difficulty or bug comes up during work, suggest a `/log` entry in one line.
- **Verify before saying done:** run the tests and show the result.

## Never

- Use `double` / `float` for money or quantities.
- Edit a database migration that has already run.
- Commit secrets, or read `.env` files.
- Skip tests, hooks or CI (`--no-verify`, force-push to `main`).

## Commands

Local environment (FND-3): `docker-compose.yaml` runs Postgres 18 + TimescaleDB, Redis and Kafka (KRaft). Values come from `.env` (template: `.env.example`).

| Task | Command |
|---|---|
| Check the compose file | `docker compose config --quiet` (without `--quiet` it prints secrets) |
| Start and wait until healthy | `docker compose up -d --wait` |
| Status | `docker compose ps` |
| Logs of one service | `docker compose logs <service>` |
| Postgres shell | `docker compose exec postgres psql -U <user> -d <db>` (dbs: `trading`, `marketdata`, `analytics`; `investing` = Eyal's SQL practice) |
| Stop, keep data | `docker compose stop` |
| Empty databases (deletes data; ask first) | `docker compose down -v` |

Ports from the host: Postgres 5432, Redis 6379, Kafka 9092. Between containers: `postgres:5432`, `redis:6379`, `kafka:29092`.
Postgres init scripts (`infra/postgres/init/`) and `POSTGRES_*` variables run only on the first start with an empty volume.
In Git Bash, prefix `docker compose exec` with `MSYS_NO_PATHCONV=1` when the command has a path like `/opt/kafka/bin/...`.

Build, test and run commands for the services: added with the walking skeleton (FND-4).

## Explaining things to Eyal

Simple English, short answers, concrete examples. Explain new terms from zero.
