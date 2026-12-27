---
name: today
description: Start-of-day briefing and goals. Reads open PRs, CI, tickets, the last journal entry and pending reminders, then proposes goals in priority order for the time I have. Use at the start of a day or session.
argument-hint: "[time I have, e.g. 2h, 4h, half day] [energy: low|normal|strong]"
disable-model-invocation: true
---

# Start the day

Read `$ARGUMENTS` for my time and energy. If they are missing, ask once in one line, then go on. Only read and suggest: change nothing, run nothing that writes (read-only `git` / `gh` commands only). Some files below are private (git-ignored); if one is missing, say so in one line and go on.

## 1. Gather (quietly, in parallel)
- **Git:** current branch, uncommitted work, branches with no PR.
- **GitHub:** my open PRs and their CI (`gh pr list --author @me`, `gh pr checks`), PRs waiting for my review, my open issues in the current epic, new comments since yesterday. If GitHub doesn't answer, say so in one line and go on.
- **Notes:** the "Tomorrow" line of the newest entry in `docs/journal.md`, the newest entries in `docs/engineering-log.md`, and pending reminders in memory (e.g. "remind on the next PR").
- **Backlog:** the next tickets in `docs/product/mvp-backlog.md` and what blocks them.
- **Learning:** the "Progress" lists of the roadmaps that `/learn` uses, for the next fundamentals section.

## 2. Show the briefing (one screen)
**Waiting for you:** PRs to merge or review, red CI, unanswered comments. One line each.

**Goals for today**, sized to the time and energy:

| Energy | Plan |
|---|---|
| low (~1.5h) | Project only: one small step that finishes something |
| normal (3-4h) | Project + one side slot |
| strong (5-6h) | Project + two side slots + AI theory or a blog |

For each goal: what "done" means, the mode (Solo / Pair / Delegate) and a rough time. Project goals first. Mark one goal as **the must** for today.

**Side slot:** the next fundamentals section (`/learn`), or a DDIA chapter that matches the current or next ticket. No LeetCode until interviews are near.

**Delegate in parallel:** a ticket Claude could write while I do the Solo work, if one fits.

## 3. Stop
End with one question: "Start with <the must>?" Don't start any work before the answer.
