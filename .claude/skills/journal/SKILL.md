---
name: journal
description: Draft today's entry in docs/journal.md from this session, today's engineering log entries and today's git commits. Use at the end of a working day.
disable-model-invocation: true
---

# Draft today's journal entry

1. **Gather:** what we did in this session, today's entries in `docs/engineering-log.md`, and `git log --since=midnight --oneline` (if the repo exists).
2. **Check for gaps:** a decision, pivot, bug or difficulty from today that is not in the engineering log yet. List them and offer to `/log` them first.
3. **Draft** a new entry at the top of `docs/journal.md` (create the file if missing):

   ```
   ## YYYY-MM-DD

   **Did:** 2-5 bullets, concrete (tickets, PRs, decisions).
   **Hard:** what was difficult or confusing, and why.
   **Learned:** new concepts or techniques, one line each.
   **Claude Code:** what worked well with Claude, what didn't, any rule / skill to add.
   **Tomorrow:** the next 1-3 steps.
   ```

   Link to log entries instead of repeating them.
4. Keep my voice: simple English, short. Mark anything you guessed with `(?)` so I can check it.
5. **Suggest, don't write:** log entries big enough for an ADR, and moments that would make a good interview story (`docs/stories.md`). Ask before adding.
6. Show me the draft; I edit and add my own words before it counts.
