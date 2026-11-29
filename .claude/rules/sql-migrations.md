---
paths:
  - "**/db/migration/**/*.sql"
---

# Database migrations (Flyway)

- File name: `V<number>__<what_it_does>.sql`, e.g. `V3__create_fills.sql`. Numbers only go up.
- **Never edit a migration that has already run** anywhere. Fix mistakes with a new migration.
- One logical change per migration.
- Tables: `snake_case`, plural (`orders`, `fills`). Every table has a primary key; every foreign key column has an index.
- Money and quantities: `NUMERIC` with explicit precision and scale. Never `REAL` / `DOUBLE PRECISION`.
- Timestamps: `TIMESTAMPTZ`, stored in UTC.
- Put rules in the database too: `NOT NULL`, `CHECK (quantity > 0)`, `UNIQUE`, foreign keys.
- Breaking changes (rename, drop, change type) go in two steps (expand, then contract) so the running app never breaks.
