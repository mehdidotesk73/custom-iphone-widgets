# Pattern review

Find what this project has learned that is worth reusing.

Run it once a week (`Last pattern review` in `.agents/custom/state.md`) and at every major checkpoint:

- a new widget is confirmed working on the phone
- a new kind of data source or layout is working
- a widget is about to be shared with other people
- any checkpoint listed in `.agents/custom/project.md`

## Steps

1. Look at what changed since the last review: commits, widget code, and `.agents/custom/project.md`.
2. Check the patterns the project already uses. If one failed or needed a workaround, note the correction.
3. Look for new patterns. One qualifies if it:
   - solves a problem other widgets are likely to have,
   - has worked on a real phone, confirmed by the user, and
   - is not already in `.agents/core/patterns/`.
4. Write each new pattern to `.agents/custom/patterns/<name>.md` in the format from `.agents/core/patterns/README.md`. Corrections to a core pattern go there too.
5. For those useful beyond this project, follow `.agents/core/skills/suggest-pattern/SKILL.md`. It asks the user before sending anything.
6. Set `Last pattern review` to today and commit.

Finding nothing is a normal result. Update the date and move on.
