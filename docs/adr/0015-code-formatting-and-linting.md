# 0015. Code formatting and linting

Status: Accepted
Date: 2026-12-27

## Context
FND-5 (#8) asks for lint in CI. Today the services don't share one style: `trading` and `realtime` indent with tabs, `market-data` with spaces. Layout changes hide real changes in diffs and lead to style comments in review. ADR 0011 runs lint in CI and formatting in a git hook before each commit. CI has one required check, `verify` (engineering log, 2026-12-27).

This ADR refines ADR 0011's "before commit" row for Java: the local Maven build formats the code, not a git hook. A git hook only runs if each person installs it on their own machine. The Maven build runs for everyone who builds.

## Options
**Formatter**
1. Spotless + google-java-format (2 spaces, no settings).
2. Spotless + palantir-java-format (4 spaces, no settings, better line breaks for lambdas and streams).
3. Only `.editorconfig` (editor settings, CI can't really check them).

**Linter**
1. Checkstyle: style rules, a lot of config.
2. Error Prone: finds bug patterns while the code compiles (e.g. `==` on strings), with few false alarms.
3. None for now.

**Who fixes the format**
1. CI fixes the code and commits.
2. CI only checks; the local build fixes.

## Decision
- **Spotless + palantir-java-format** for all Java services.
- **Local build fixes, CI only checks:** `spotless:apply` runs in every local Maven build, before compile. `spotless:check` runs in the `verify` phase. CI runs `./mvnw -B verify -Dspotless.apply.skip=true`, so it only checks. A badly formatted file makes `verify` red and blocks the merge.
- **`.editorconfig`** at the repo root: UTF-8, LF line endings, 4 spaces (2 for YAML and JSON).
- **No Checkstyle.**
- **Error Prone later:** we add it when the core domain code (orders, ledger) starts.
- Python gets **ruff** (format + lint) with the analytics service in FND-4b.

## Why
- One style ends tabs vs spaces for good. Reviews can then focus on logic.
- Palantir looks like most Spring code (4 spaces) and reads better with streams and lambdas, which we'll use a lot.
- CI should judge code, not write it. Formatting in the local build means nobody has to remember a command.
- Most of what Checkstyle offers is already covered by the formatter. The rest is config and noise.
- Error Prone protects against real bugs, and those matter most in money code. Today there is almost no such code, so adding it now would be setup with no benefit yet.

## Trade-offs accepted
- One big "format everything" commit touches every Java file once. `git blame` for those lines points to it (we can ignore it with `.git-blame-ignore-revs`).
- A file edited without a local build (e.g. on the GitHub website) fails CI until someone formats it.
- Until Error Prone arrives, bug patterns like `==` on strings are caught only by tests and review.
- Local builds take a few seconds longer because of formatting.
