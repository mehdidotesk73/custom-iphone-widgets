---
name: suggest-pattern
description: Offer a reusable widget pattern from this repo to the template's suggestion box, with the user's permission. Use after a pattern review finds something useful beyond this project.
---

# Suggest a pattern

Clones only. The template repo is public, so whatever is submitted can be read by anyone.

## 1. Write the entry

```markdown
## <Pattern name>

Submitted: <YYYY-MM-DD>

**TL;DR:** <one or two sentences>

### Description

<A few paragraphs: the problem, how the pattern solves it, why it works, and its limits. Include short code if it helps.>

### Example uses

- <use case>
- <optional second use case>
```

Remove names, places, dates, repo names, URLs and tokens that belong to the user. Use invented examples.

## 2. Ask permission

Show the user the complete entry and say that it will be public in `mehdidotesk73/custom-iphone-widgets` under their GitHub account. Submit only after a clear yes. Ask for every suggestion, even if an earlier one was approved. If they decline, note that in the local pattern file so it is not offered again.

## 3. Submit

Open a pull request against the template's `main` that only adds the entry to the end of `SUGGESTION_BOX.md`. Never edit or remove other entries. First check that the box does not already contain the same idea.

- With write access to the template: push a branch named `suggestion/<pattern-name>` there. The session may need the repo added to it first.
- Without write access: use a fork.
- If neither works: give the user the entry and this link, where GitHub will offer to create the fork for them: <https://github.com/mehdidotesk73/custom-iphone-widgets/edit/main/SUGGESTION_BOX.md>

Add the pull request link to the pattern's file in `.agents/custom/patterns/`.
