---
name: open-pr
description: Test, review, commit, push and open a pull request for the current ticket, following our workflow (docs/process/workflow.md). Use when the work on a branch is ready for review.
disable-model-invocation: true
---

# Open a PR for the current work

Follow these steps in order. Stop and tell me if a step fails. The only steps you may skip are 2-4, and only for a docs-only change.

1. **Branch check**
   - We must not be on `main`. The branch name follows `<type>/<short-name>`, with the ticket ID when there is one (e.g. `feat/ORD-3-market-order`). If not, stop and ask.
   - Check for an existing PR: `gh pr list --head <branch> --state all`. If it was already merged or closed, stop: this work needs a new branch from `main`.
   - Look at all the changes (`git status`, `git diff main...HEAD`, uncommitted and untracked files). **Docs-only** means every changed file is Markdown. If so, say it and go to step 5.
2. **Tests:** run `./mvnw verify` from the repo root (the local environment must be up). Show the result. If it is red, stop.
3. **Review:** run the `code-reviewer` agent on the branch, including uncommitted work. If the change touches money, auth or user input, also remind me to run `/security-review`.
4. **My decision:** show the findings as a numbered list, then stop and wait for my answer. For each finding I choose: fix, skip (with a short reason), or new ticket.
   - Fixes in the core domain are mine; you explain. Fixes in plumbing are yours.
   - After fixes, run the tests again. Review again only if the fixes were big, and only once.
5. **Leftovers:** check the final diff for debug prints, commented-out code, TODOs without a ticket, and secrets. Report what you find before continuing.
6. **Commit:** Conventional Commits format, `<type>(<scope>): <what>` (types: feat, fix, refactor, test, docs, chore, ci). Body: why, not what. Reference the ticket if there is one (`Refs: ORD-3`).
7. **Push** the branch (this asks for permission).
8. **PR:** open it with `gh pr create`, using `.github/pull_request_template.md`. If an open PR already exists, update its description instead. In "Review", write each finding and what we decided; for docs-only, write "Docs only, no review".
9. **Report:** the PR link and the CI status (`gh pr checks`), then stop. Never merge: I review and merge.
