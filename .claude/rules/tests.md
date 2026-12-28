---
paths:
  - "**/src/test/**"
  - "**/tests/**"
---

# Tests

Which test types a change needs, and when each type starts: `docs/design/testing-strategy.md`.

- Test names describe behavior: `rejectsOrderWhenCashIsInsufficient`, not `test1`.
- Structure: given / when / then.
- Integration tests use real dependencies through Testcontainers (Postgres, Kafka, Redis), not mocks of them.
- Money and concurrency code needs concurrency tests (many threads at once), e.g. two orders spending the same cash.
- Every bug fix comes with a test that failed before the fix.
- Never change a test only to make it pass; if the test is wrong, say why.
