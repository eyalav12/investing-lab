# Testing strategy

Which kinds of tests we write, what each one catches, the tool, and when we start it. Read it at the plan step of every ticket: the plan says which test types the ticket needs. When a type gets its first real test, add the link in the table.

The rules for *how* to write a test (names, given / when / then, a bug fix starts with a failing test) are in `.claude/rules/tests.md`. They are not copied here.

## 1. The pyramid: test at the lowest level that can catch the bug

```mermaid
flowchart TB
    E2E["End-to-end: a few<br/>whole user flow through the browser, minutes"]
    INT["Integration: some<br/>our code + real Postgres / Kafka in Docker, seconds"]
    UNIT["Unit: many<br/>one class, no Spring, no Docker, milliseconds"]
    E2E --- INT --- UNIT
```

The lower the test, the faster it runs, the cheaper it is to write, and the more exactly it points to the broken line. The higher the test, the more of the real system it proves, but it's slow and fragile.

Example: "an order is rejected when cash is too low" is a rule inside one class, so it's a **unit** test (milliseconds). We don't test it through the browser. An end-to-end test only proves the main flows connect.

We don't set percentages per level. We use the rule above.

## 2. Test types

| Type | What it catches | Tool | Runs | Status | Example |
|---|---|---|---|---|---|
| **Unit** | Logic bugs inside one class | JUnit 5, AssertJ | `verify` (local + CI) | Now | [`KafkaHealthIndicatorTests`](../../services/trading/src/test/java/com/investinglab/trading/health/KafkaHealthIndicatorTests.java) |
| **Integration** | Our code with the real thing: SQL, Spring config, Kafka | Testcontainers (Postgres, Kafka, Redis) | `verify` (local + CI) | Now | [`HealthEndpointTests` (trading)](../../services/trading/src/test/java/com/investinglab/trading/health/HealthEndpointTests.java) |
| **Concurrency** | Two requests at once breaking money rules (double spending the same cash) | JUnit + many threads, real Postgres | `verify` | Starts with the first money code (orders, cash reservation) | |
| **Architecture** | Module boundaries crossed; `double` / `float` in money code | ArchUnit, Spring Modulith (ADR 0012) | `verify` | Starts with the first domain module in trading | |
| **Contract** | A service changes an API or Kafka event and breaks another service | Shared event schemas + tests on both sides (tool chosen then) | `verify` | Starts with the first event read by another service | |
| **Frontend** | A UI component shows the wrong thing or breaks on a click | Vitest, React Testing Library | CI | Starts with the first UI page (UI-1) | |
| **End-to-end** | The main user flows don't connect (sign up → deposit → buy → see portfolio) | A browser tool, likely Playwright (chosen at UI-1) | CI, before deploy | Starts with the first UI flow (UI-1) | |
| **Smoke** | A deploy that starts but doesn't work | A script: health endpoints + one real request | After each deploy | Starts with the first staging deploy | |
| **Load and stress** | Too slow or falls over under the NFR numbers | k6 | On demand, before releases | Starts after the first trading endpoints | |
| **Security** | Auth holes, one user seeing another's account, leaked secrets | Auth tests, `/security-review`, CI scans (CodeQL, gitleaks, Trivy) | `verify` + CI | Starts with the USR epic (sign up, login) | |
| **Later** | Edge cases nobody thought of; tests that don't really check anything | Property-based (jqwik), mutation (PIT), fuzzing | CI or nightly | After the MVP | |

Python (`pytest`) follows the same levels, from FND-4b. AI features are tested with evals: see `ai-systems-practices.md`.

## 3. Names and commands

- Every test class is named `*Test` or `*Tests`. Maven (Surefire) only runs these names. A class named `*IT` is **silently skipped**.
- We keep one name for all tests, fast and slow. When `./mvnw verify` gets slower than about 5 minutes, we split the slow ones into `*IT` and run them with Failsafe.

| I want to | Command |
|---|---|
| Run one service's tests while coding | `./mvnw test -pl services/trading` (or run the class in IntelliJ) |
| Run everything before a push (`/open-pr` does this) | `./mvnw verify` |

## 4. Gates: what blocks a merge or a commit

The git hook is the fast, early check ("did you write *any* test?"). The coverage gate is the real measurement ("do the tests really *run* the new code?"). Hooks can be skipped, so the CI gate is the one that counts.

| Gate | What it blocks | Status |
|---|---|---|
| CI `verify` | A merge when any test fails or the code isn't formatted | Now (ADR 0011, ADR 0015) |
| Coverage gate (JaCoCo) | A merge when less than **80% of the lines this PR changed** ran in tests. Old code doesn't count. | Starts with the first feature ticket |
| Git commit hooks (`pre-commit`, `commit-msg`) | A commit with a secret in it, or a commit that changes code in `src/main/` with no change in `src/test/`. It only looks at file names, so it takes milliseconds. It runs for everyone, including Claude, because Claude commits with git too. A change that really needs no test (e.g. config) adds `[no-test: reason]` to the commit message. | Starts with the first feature ticket |
