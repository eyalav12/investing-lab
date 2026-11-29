# Workflow (SDLC)

How a change goes from an idea to production, like at a strong company. Claude Code practices are in `claude-code-playbook.md`; CI/CD decisions in ADR 0011.

## The loop

```
ticket → design (if big) → branch → plan → code + tests → local checks → commit
  → push → PR → CI → review → merge → staging (auto) → prod (approval) → monitor → document
```

## 1. Ticket
- Every change starts from a ticket (GitHub Issue), even small ones.
- **Definition of ready:** clear goal, acceptance criteria ("done when"), dependencies known, mode chosen (Solo / Pair / Delegate).

## 2. Design (for anything bigger than about a day)
- A design doc in `docs/design/` before coding: problem, approach, data model, API, risks. Claude challenges it.
- A decision with trade-offs becomes an ADR (`/new-adr`).

## 3. Branch
- From an up-to-date `main`. Name: `<type>/<TICKET-ID>-<short-name>`, e.g. `feat/ORD-3-market-order`, `fix/PRT-2-realized-pnl-rounding`.
- Types: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `ci`.
- Short-lived: merge within a few days; update from `main` often.

## 4. Plan and code
- Plan mode first; read and challenge the plan before approving.
- Tests are written with the code (TDD for core logic), not after the PR.
- Small commits, each one building.

## 5. Local checks (before push)
- Formatter, linter, secret scan, tests of the changed modules, coverage of changed lines.
- Run by git hooks and Claude Code hooks (once set up).

## 6. Commit and push
- Conventional Commits: `feat(orders): fill market orders at the ask`. Body says why. Reference the ticket.
- `/open-pr` does steps 5-7 (our skill; it was called `/ship` until 2026-11-25, when Claude Code made `/ship` a built-in command).

## 7. Pull request
- One ticket per PR; small enough to review in under 30 minutes.
- Description: what and why, ticket link, how it was tested, ADRs followed or changed, risks, screenshots for UI.

## 8. CI (on every push to the PR)
- Build, all unit and integration tests, lint, coverage of new code, security scans.
- Red CI = no review yet. Fix first.

## 9. Review
- First the `code-reviewer` agent (and `/security-review` for money, auth or input handling), then a human review.
- Eyal reviews Claude's PRs; Claude reviews Eyal's. Every comment is answered: fixed, or explained.

## 10. Merge
- Only with green CI and an approved review (branch protection).
- Squash merge; the PR title becomes the commit on `main`. Delete the branch.

## 11. Deploy
- **Staging:** automatic after every merge to `main`. Quick check that the change works there.
- **Prod:** manual approval in GitHub Actions. Releases are tagged (`v0.3.0`).
- Rollback: `helm rollback` to the previous version.

## 12. Monitor
- After a deploy: watch errors, latency and consumer lag for a while.
- Alerts go to me; an incident is handled: stop the damage first (rollback), then find the cause, then a postmortem in `docs/postmortems/`.

## 13. Document
- During the work: `/log` for decisions, pivots, trade-offs, difficulties, bugs and learnings (`docs/engineering-log.md`).
- End of day: journal (`/journal`), good moments in `docs/stories.md`.

## Definition of done
- Acceptance criteria met and tested (including edge cases).
- CI green; review approved; merged.
- Deployed to staging and checked.
- Docs updated: ADR if a decision changed, `CLAUDE.md` / rules if a convention changed, journal.
