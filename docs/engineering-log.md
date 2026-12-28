# Engineering Log

Everything worth remembering that is too small for an ADR: decisions about design, code and SQL, pivots, trade-offs, difficulties, bugs and things learned. Written at the moment it happens (`/log`), newest first. After a month we forget these; in interviews they are the details that matter.

**Types:** `decision` · `pivot` · `trade-off` · `difficulty` · `bug` · `learning`

**Format:**

```
### YYYY-MM-DD · <type> · <ticket or area>
What happened, in 1-3 lines.
Why: the reason.
Instead of / tried: the alternative (if any).
```

Big decisions still get an ADR; this log can point to it. A bug entry also says how the cause was found and the lesson.

---

### 2026-12-28 · decision · FND-7 "code without tests" check in a git hook, not a Claude Code hook
The check "code in `src/main/` changed but nothing in `src/test/`" goes into a git commit hook, together with the secret scan. The coverage gate (JaCoCo, 80% of the lines a PR changed) runs in CI. Both start with the first feature ticket.
Why: a Claude Code hook only runs while Claude works, so it misses code I write in IntelliJ. A git hook catches everyone, Claude included, and a file-name check takes milliseconds. The CI gate is the real measurement, because hooks can be skipped.
Instead of: a Claude Code hook before Claude finishes a task (the playbook's first plan).

---

### 2026-12-27 · decision · FND-5 format in CI, done (ADR 0015)
FND-5 is done (#76). Spotless + palantir: the local `./mvnw verify` formats the code (`apply`), and CI runs it with `-Dspotless.apply.skip=true`, so it only checks. Before that, a throwaway PR (#75) broke one test on purpose: `verify` went red and GitHub showed the merge as blocked.
Why: CI should judge code, not write it, and nobody has to remember a format command. The red PR proved the required check really blocks a merge.
Instead of: a git pre-commit hook for formatting (ADR 0011's plan; a hook only runs if each person installs it), Checkstyle, or Error Prone now (later, with the domain code).

---

### 2026-12-27 · decision · FND-5 CI: one required check, `verify`
`.github/workflows/ci.yml` runs one job, `verify` (`./mvnw -B verify`: build and all tests, Testcontainers uses the runner's Docker). It runs on every PR and on `main` after each merge. The `protect-main` ruleset requires `verify` from GitHub Actions, "up to date" off.
Why: a red PR can't be merged, and the run on `main` proves main is still green. One job is enough while the full build takes about 1 minute.
Difficulty: the ruleset page didn't list "GitHub Actions" as a source, so Claude added the rule with the API (`required_status_checks`, `integration_id: 15368` = GitHub Actions).
Skipped (reviewer nits): a concurrency group to cancel old runs, and pinning actions to a commit SHA.

---

### 2026-12-16 · learning · FND-5 surefire only runs `*Test` / `*Tests`
Maven's test runner (surefire) only picks classes named `*Test`, `*Tests` or `Test*`. A class named `*IT` compiles but never runs, and the build stays green.
Why it matters: a test that silently doesn't run is worse than no test. We have no failsafe plugin; decide the naming (or add failsafe) in FND-7.

---

### 2026-12-16 · bug · FND-5 `NoClassDefFoundError: DockerImageName` in tests
Tests failed with `NoClassDefFoundError` even though the dependency was in the pom.
Found: the `.class` file in `target/` held "Unresolved compilation problems", so it was compiled by the editor's Eclipse-based Java tool (e.g. VS Code), not by Maven, before the dependency existed.
Fix: `./mvnw clean verify`. Lesson: when an error makes no sense after a pom change, `clean` first.

---

### 2026-12-16 · decision · FND-5 health tests that run anywhere
Replaced the empty `contextLoads` tests with health tests: trading and market-data start a real Postgres with Testcontainers (`@ServiceConnection`, the same TimescaleDB image as docker compose) and check liveness and readiness (`db` UP). Trading points Kafka at a dead address (`localhost:1`) and checks readiness stays UP with no `kafka` in it. A unit test checks `KafkaHealthIndicator` returns DOWN with a `@Timeout(10)`.
Why: the tests need nothing running locally (no docker compose, no env file), so they work the same on any machine and in CI. Checked by breaking things on purpose: removing `db` from readiness, or adding `kafka`, made the tests fail.
Skipped: a Kafka UP test. Add it with the first feature that needs a Kafka container.

---

### 2026-12-15 · decision · FND-4 Kafka health: in /health, not in the probes
Trading got a custom `KafkaHealthIndicator` (`describeCluster`, 3s timeout). It shows as `kafka` in `/actuator/health`, but it is not in readiness or liveness.
Why: orders keep working when Kafka is down, because events wait in the outbox table (ADR 0006). Kafka in readiness would cut users off for nothing; in liveness, Kubernetes would restart trading again and again without fixing Kafka. In `/health` it is still visible to people and monitoring.
Tried: Kafka stopped → `/health` 503 with `kafka` DOWN after 3s, readiness and liveness 200. Kafka started → UP again, no restart.
Known costs (reviewer findings, skipped on purpose): the root `/health` returns 503 during a Kafka outage, so anything automatic (Docker healthcheck, load balancer, uptime check) must use `/readiness`, never the root. A new Kafka `Admin` per check logs its config and retry warnings; fine while nobody polls `/health`, revisit when monitoring is added (one shared `Admin` instead).
Instead of: a "DEGRADED" status that returns 200 (more config, not needed yet).

---

### 2026-12-06 · decision · FND-4 local secrets and URLs in Spring config
Each service reads the repo-root env file as properties: `spring.config.import: optional:file:.env[.properties],optional:file:../../.env[.properties]`, so it works when started from the root or from the service folder. URLs use `${VAR:default}`, e.g. `${TRADING_DB_URL:jdbc:postgresql://localhost:5432/trading}`.
Why: one place for local secrets (the same file docker compose uses), nothing secret in the repo. `optional:` means no error when the file is missing (CI, Kubernetes); there the real environment variables win.
Instead of: copying passwords into `application.yaml`, or a separate env file per service.

---

### 2026-12-06 · bug · FND-4 trading did not start
First error: `Failed to configure a DataSource: 'url' attribute is not specified`. Then, after adding the config, it still failed.
Cause 1: adding the Postgres driver turns on Spring's DataSource auto-configuration, which needs a URL; there was none. Found from the error message itself.
Cause 2: the config was written in YAML but the file was `application.properties`. Spring picks the parser by the file extension, so the YAML was read as broken properties.
Fix: datasource URL, user and password in the config, and the file renamed to `application.yaml`.
Lesson: the file extension decides the format; a dependency can switch on behavior that needs config (fail fast at startup is a feature).

---

### 2026-12-06 · learning · FND-4 health groups in Spring Boot 4
Liveness and readiness (`/actuator/health/liveness`, `/readiness`) are on by default in Spring Boot 4; no config needed. By default neither one checks the database. We added `db` to readiness only: `management.endpoint.health.group.readiness.include: readinessState,db`.
Why: if Postgres is down, the app should stop getting traffic (readiness DOWN) but not be restarted (liveness UP). A restart does not fix Postgres, and with `db` in liveness one DB outage would restart every service at once.
Tried: with Postgres stopped, `/health` went DOWN (HTTP 503) while liveness stayed UP. After `docker compose start postgres` everything came back UP by itself, no app restart.

---

### 2026-12-06 · learning · FND-4 one Maven wrapper, executable bit
Multi-module build: one `mvnw` at the repo root for all Java services, each service keeps its own `pom.xml`. git on Windows saved `mvnw` as `100644` (not executable), so Linux CI would fail with `Permission denied`.
Fix: `git update-index --chmod=+x mvnw` (now `100755`). Check with `git ls-files -s mvnw`.
Why one wrapper: it only pins the Maven version; one copy means one version for everyone, and `./mvnw verify` at the root builds all services (`-pl services/trading` for one).
Instead of: a wrapper per service (normal in a polyrepo, but the copies drift apart).

---

### 2026-12-03 · bug · FND-3 Postgres user missing
`psql -U app` failed with `role "app" does not exist`, though `.env` had `POSTGRES_USER=app` and the container showed `user=[app]`.
Cause: found in `docker compose logs postgres`: "Database directory appears to contain a database; Skipping initialization". The Postgres image uses `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` only on the first start, with an empty volume. `.env` changed after that first start, so the new user was never created.
Fix: `docker compose down -v` (removes the volume too; plain `down` keeps it), then `up` again. Fine here because the database was still empty.
Lesson: changing those variables later does nothing; on a database with data, create the user with SQL instead. Also, the health check stayed "healthy" the whole time: `pg_isready` checks that the server answers, not that the user exists.

### 2026-11-29 · bug · FND-1 backlog to Issues
A script turned the 57 MVP tickets into GitHub Issues on the board. It failed twice.
Cause 1: the board's column is "In Progress", the script looked for "In progress". Fix: compare names without case.
Cause 2: linking the board to the repo turned on GitHub's "auto-add" rule, so each new Issue was already on the board and adding it again failed. Fix: "make sure it is there" (add, or find it if it already exists), then set the column.
Lesson: exact names matter; automation can collide with other automation. Write scripts that are safe to run again (idempotent).

### 2026-11-29 · bug · FND-1 guard hook
The guard hook blocked `git push <branch> && gh pr create --base main` as "pushing to main".
Cause: found from the block message; the regex `git push.*main` matched `main` anywhere later in the whole command.
Fix: check each push part of the command alone, and only real targets (`main`, `HEAD:main`, `x:refs/heads/main`). Right after, a PR description that mentioned a hard reset was blocked the same way, so all git checks now look only at parts that start with `git` (and inside `bash -c` / `powershell -Command`). Tested with 25 allowed and blocked commands.
Lesson: a safety check should match the exact thing it guards, not text nearby; test both what it blocks and what it must allow.

### 2026-11-02 · pivot · gateway
Moved from Spring Cloud Gateway to the Kubernetes Gateway API with Envoy Gateway (NGINX locally).
Why: platform gateways are what most companies run; it builds on existing Kubernetes knowledge. See ADR 0008.
Instead of: Spring Cloud Gateway, a Java service we would run ourselves.

### 2026-11-02 · pivot · auth
Moved from Keycloak to our own auth (Spring Security + JWT).
Why: to write and understand the security fundamentals by hand; tokens keep it swappable to Keycloak later. See ADR 0007.

### 2026-11-02 · pivot · MVP scope
Limit and stop orders moved into the MVP (first proposed as "right after").
Why: they are the core trading experience and a key backend problem (checking waiting orders on every price update).

### 2026-11-02 · trade-off · orders
Our users are simulated alone: they don't compete for the same real shares.
Why: simple for the MVP. Cost: the same real shares can be "sold" to several users. Shared liquidity, a real concurrency problem, comes later as its own feature.

### 2026-11-02 · decision · orders
Partial fills from day 1: `orders` + `fills` tables, each fill its own transaction.
Why: matches the real market, and changing from one row per order later would mean migrating data and rewriting every reader.
