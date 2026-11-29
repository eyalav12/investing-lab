---
name: log
description: Add one entry to docs/engineering-log.md right now - a decision (design, code, SQL), pivot, trade-off, difficulty, bug or learning. Use when something worth remembering just happened, or when suggesting to log it.
---

# Log one entry

1. **Understand the entry** from what I wrote after `/log` and from the conversation. If the type or the reason is unclear, ask one short question. Never invent a reason I didn't give.
2. **Pick the type:** `decision`, `pivot`, `trade-off`, `difficulty`, `bug`, or `learning`.
3. **Add it at the top** of the entries in `docs/engineering-log.md` (under the `---` line), in this format:

   ```
   ### YYYY-MM-DD · <type> · <ticket or area>
   What happened, in 1-3 lines.
   Why: the reason.
   Instead of / tried: the alternative (if any).
   ```

   For a `bug`: also how the cause was found, the fix, and the lesson.
4. Simple English, my voice, short. Absolute date.
5. **If it looks big** (it changes architecture or a cross-service rule), say so and offer `/new-adr`.
6. Show the entry in one line; no long confirmation.
