# 0012. Monorepo, Flyway, plain SQL for money, enforced module boundaries

Status: Accepted
Date: 2026-11-02

## Context
Several services in two languages, built by one person with Claude. Database structure changes over time. Money code needs exact control over queries and locks. The trading service is a modular monolith (ADR 0003) whose modules must stay separate.

## Decisions
1. **Monorepo:** all services, shared contracts and docs in one repository. Easier for one person, for cross-service changes, and for Claude's context. Trade-off: CI must avoid rebuilding everything on every change.
2. **Flyway for database migrations:** every schema change is a numbered SQL file (`V1__create_users.sql`, `V2__create_orders.sql`) run automatically in order, with a record of what already ran. The same schema on my machine, in CI and in the cloud; changes are reviewed in PRs. A migration that already ran is never edited; a new one is added. Trade-off: rolling back means writing a new forward migration.
3. **Plain SQL (Spring `JdbcClient`) for money paths** instead of JPA / Hibernate. Every query and lock (`SELECT ... FOR UPDATE`) is visible and controlled; no hidden extra queries or surprise updates; real SQL practice. Trade-off: more code; JPA may still be used for simple tables if useful.
4. **Enforced module boundaries** (a modular monolith; related to bounded contexts in Domain-Driven Design): inside trading, each module (users, accounts, orders, ledger, portfolio) exposes one public API and hides its internals. Example: orders calls `ledger.reserveCash(...)`, never the ledger's repository. **Spring Modulith / ArchUnit** tests fail the build on violations. Trade-off: some extra interfaces and indirection.

## Why
These keep the codebase consistent and splittable as it grows, and keep the important parts (SQL, money, boundaries) explicit enough to explain in an interview.
