---
name: open-pr
description: Commit, push and open a pull request for the current ticket, following our workflow (docs/process/workflow.md). Use when the work on a branch is ready for review.
disable-model-invocation: true
---

# Open a PR for the current work

Follow these steps in order. Stop and tell me if any step fails; never skip one.

1. **Branch check:** we must not be on `main`. The branch name follows `<type>/<TICKET-ID>-<short-name>` (e.g. `feat/ORD-3-market-order`). If not, stop and ask.
2. **Local checks:** run the formatter, linter and the tests of the changed modules. Show the result. If anything fails, stop.
3. **Review the diff:** `git diff main...HEAD` plus uncommitted changes. Check for leftovers: debug prints, commented-out code, TODOs without a ticket, secrets. Report what you find before continuing.
4. **Commit:** Conventional Commits format, `<type>(<scope>): <what>` (types: feat, fix, refactor, test, docs, chore, ci). Body: why, not what. Reference the ticket (`Refs: ORD-3`).
5. **Push** the branch (this asks for permission).
6. **Open the PR** with `gh pr create`, using `.github/pull_request_template.md` if it exists. The description includes: what and why, the ticket, how it was tested, the ADRs it follows or changes, and risks.
7. **Report:** the PR link and the CI status (`gh pr checks`).

If the change touches money, auth or concurrency, remind me to run the `code-reviewer` agent and `/security-review` before asking for a human review.
