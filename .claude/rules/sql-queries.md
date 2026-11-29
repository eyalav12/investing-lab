---
paths:
  - "**/*Repository*.java"
  - "**/*Dao*.java"
  - "**/*.sql"
---

# SQL in code

- Always parameterized queries; never build SQL by joining strings with user input.
- No `SELECT *`; name the columns.
- New queries on hot paths (orders, fills, prices) get an `EXPLAIN ANALYZE` check; note the plan in the PR.
- Locks: `SELECT ... FOR UPDATE` only inside a short transaction, always in the same order (e.g. account row before position rows).
- Bulk inserts in batches (or `COPY`), not row by row in a loop.
