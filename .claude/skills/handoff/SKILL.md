---
name: handoff
description: Write a handoff note so a new session (or another agent, or me tomorrow) can continue the work without re-explaining - or, with "resume", read the latest note and continue. Use when ending a session mid-task, before /clear, or when passing a ticket to a parallel session.
disable-model-invocation: true
---

# Handoff

Two modes: `/handoff` (write a note) and `/handoff resume` (pick up from the latest note).

## Write (`/handoff`, optional text after it = extra focus)

1. **Collect the facts** from the conversation, `git status`, `git diff --stat`, `git log --oneline -10` and the current branch. Don't guess: if something is unclear (for example, which decision was final), ask one short question.
2. **Write the note** to `.claude/handoffs/YYYY-MM-DD-HHMM-<branch-or-topic>.md` (local, git-ignored), in this format:

   ```
   # Handoff: <ticket ID + short title>
   Date: YYYY-MM-DD HH:MM · Branch: <branch> · Mode: Solo / Pair / Delegate

   ## Goal
   What this work is for, and its "done when" (from the ticket).

   ## State
   Done / in progress / not started, one line each. Do tests pass right now? (say which command was run)

   ## Done so far
   - What was built or changed, and the commits.

   ## Decisions made (and why)
   - Including what was tried and rejected. Note which ones still need a /log or /new-adr.

   ## Files
   - Touched: path - what changed.
   - Relevant (read, not changed): path - why it matters.

   ## Open questions and risks
   - Unknowns, blockers, things that need my decision.

   ## Next steps
   1. The very next concrete action (a file and a function, not "continue").
   2. ...

   ## How to check
   Commands to build, test or run what was done.
   ```

3. **Keep it short and concrete:** paths, names, commands. No copying of code; point to files and lines.
4. Respect who writes what: if the next steps are core domain code (Solo), write them as steps for Eyal, not for Claude.
5. Show the file path and the "Next steps" section in the reply.

## Resume (`/handoff resume`, optional file name)

1. Read the newest file in `.claude/handoffs/` (or the one named).
2. Check it against reality: the branch, `git status`, `git log`. Say if something changed since the note.
3. Summarize in 3-5 lines: the goal, where we are, the next step. Then ask "continue with step 1?" before doing anything.
