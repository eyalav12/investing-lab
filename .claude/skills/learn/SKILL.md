---
name: learn
description: Fundamentals practice for Java, SQL, Python and system design. Teaches one high-priority concept with a file of explanation, examples and exercises, then checks my answers. Use when I ask for a fundamentals session or run /learn.
argument-hint: "[java|sql|python|design] [concept, or 'next'] | check"
disable-model-invocation: true
---

# Fundamentals session

Everything goes in `learning/` at the repo root (git-ignored, mine only). Simple English, short sentences, concrete examples.

## The plan
Each area has a roadmap with sections in order and a "Progress" list:
- **SQL:** `docs/process/db-learning-roadmap.md` (run the exercises on the local `investing` database)
- **Java:** `docs/process/java-learning-roadmap.md`
- **Python:** `docs/process/python-learning-roadmap.md`
- **Design:** `docs/design/system-design-coverage.md`: the next concept the current or next ticket touches, else the next "Exercise" item

Some of these files are private (git-ignored); if one is missing, say so in one line and go on.

**Which one:** the area in `$ARGUMENTS`; with no area, the roadmap whose next section the next ticket needs soonest, else the one used least recently (look at the dates of the files in `learning/`). Always the next unticked section: we follow the order, unless the roadmap says to take a section early.

## A session
1. **Pick** the section (see "Which one"). Say in one line why it matters for a backend job.
2. **Write** `learning/<area>/NN-<section>.md`, using the section's concepts and depth from the roadmap:
   - **The idea** in 5-10 lines, from zero, with one real example (from our project when possible).
   - **What to know at which depth:** Master (write it alone, explain in an interview) / Understand (read and explain) / Recognize (know it exists). Most details are not Master: say which ones are.
   - **Common mistakes and interview questions:** 3 each, short.
   - **Exercises:** 3-5, from easy to hard. Code exercises go in runnable files next to it: Java as single-file programs (`java File.java`), Python with `uv run`, SQL as `.sql` files for the `investing` database. Put a `TODO` where my code goes, and give a way to check (expected output or a small test).
3. **Stop.** Tell me which file to open. Don't show solutions.

## `check`
Read my answers in the files, run the code, then grade each exercise: right / almost / wrong, with one line why. For each mistake, explain the idea again in a different way, not the solution first. When the section is done, tick it in the roadmap's "Progress" with the date (or leave it if I need another round), and suggest one exercise for next time from what I missed.

## Questions
When I ask questions after reading, answer each with its depth: **stay on this** / **one example is enough** / **the basic idea is enough** / **will come with practice**. Don't open new topics I didn't ask about.
