---
name: new-adr
description: Create a new Architecture Decision Record in docs/adr using our template, and update the ADR index and the decisions summary. Use when a decision with trade-offs has been made or needs to be written down.
---

# Write a new ADR

1. **Find the next number** from `docs/adr/README.md` (numbers only go up, never reused).
2. **Ask me** (if not already clear from the conversation): the context, the options considered, what we chose, why, and what we give up. Don't invent reasons I didn't give; if something is missing, ask.
3. **Write** `docs/adr/NNNN-<short-kebab-title>.md` with the template from `docs/adr/README.md`: Status, Date (absolute, e.g. 2026-11-03), Context, Options, Decision, Why, Trade-offs accepted. Simple English, short.
4. **If it replaces an earlier ADR:** set the old one's status to `Superseded by NNNN` (change nothing else in it) and say in the new one what it supersedes.
5. **Update** the index table in `docs/adr/README.md` and the summary table in `docs/project-charter.md` section 18.
6. **Show me** the new file for review.
