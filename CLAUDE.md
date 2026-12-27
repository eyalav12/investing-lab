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

Local environment: see README ("Run locally"). Project-specific notes:
- Start: `docker compose up -d --wait`. Check the file with `docker compose config --quiet` (without `--quiet` it prints secrets).
- Postgres dbs: `trading`, `marketdata`, `analytics` (one per service); `investing` = Eyal's SQL practice.
- From the host: Postgres 5432, Redis 6379, Kafka 9092. Between containers: `postgres:5432`, `redis:6379`, `kafka:29092`.
- `infra/postgres/init/` and `POSTGRES_*` run only on the first start with an empty volume. `docker compose down -v` deletes all data: ask first.
- Git Bash: prefix `docker compose exec` with `MSYS_NO_PATHCONV=1` when the command has a path like `/opt/kafka/bin/...`.

Build, test and run commands for the services: added with the walking skeleton (FND-4).

## Explaining things to Eyal

Simple English, short answers, concrete examples. Explain new terms from zero.
- Label each new concept with a depth: **Master** (Eyal writes it himself), **Understand** (uses it and can explain it), **Recognize** (knows the name and when it's needed).
- When Eyal sends several questions, give each answer a priority: stay on this / one example is enough / basic idea is enough / will come with practice.
