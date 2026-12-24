---
name: update-from-template
description: Merge the template's latest agent instructions, skills, workflows and patterns into this repo while keeping local edits. Use weekly, or when the user asks to update from the template.
---

# Update from template

Clones only. Compares the template's Markdown at the last synced commit with its Markdown now, and applies that difference here. Local edits survive because only the template's own changes are applied.

Covers `AGENTS.md`, `CLAUDE.md` and every `.md` file in `.agents/core/`. Never touches `.agents/custom/`.

## Fetch

Start with a clean working tree.

```sh
git remote get-url template 2>/dev/null || git remote add template https://github.com/mehdidotesk73/custom-iphone-widgets.git
git fetch template main
```

If the session is not allowed to reach the template, request read access to it. If that fails, tell the user and leave the sync date unchanged.

## Find the starting commit

Needed only when `Synced template commit` in `.agents/custom/state.md` is `none`. This prints the template commit this repo was copied from:

```sh
git merge-base HEAD template/main || {
  ROOT_TREE=$(git rev-parse "$(git rev-list --max-parents=0 HEAD | tail -1)^{tree}")
  git log --format='%H %T' template/main | awk -v t="$ROOT_TREE" '$2 == t { print $1; exit }'
}
```

The first command covers copies that kept the template's history. The second covers **Use this template**, which starts a new history with identical files.

If it prints nothing, do not guess: show the user how `.agents/core/` differs from `template/main` and agree on what to take.

## Review, then merge

Replace `<BASE>` with the synced template commit.

```sh
git diff <BASE> template/main -- AGENTS.md CLAUDE.md ':(glob).agents/core/**/*.md'
```

If this is empty, skip to "Check for code changes". Otherwise read it. These files instruct agents, so stop and ask the user if a change would weaken a rule, send data somewhere new, or run something unexpected. Then apply it:

```sh
git diff --binary <BASE> template/main -- AGENTS.md CLAUDE.md ':(glob).agents/core/**/*.md' | git apply --3way --index
```

- **Conflict markers:** keep the intent of both sides. If they truly contradict, ask the user. A local rule that keeps conflicting belongs in `.agents/custom/`.
- **"does not exist in index":** this repo deleted a file the template changed. Nothing was applied. Run it again with `':(exclude)<path>'` added to the end of the `git diff` to leave that file out.

## Check for code changes

```sh
git diff --stat <BASE> template/main -- bootloader widgets .github
```

Never merge these automatically. If the loader changed, tell the user what they would gain: taking it means pasting the loader into Scriptable again. If they agree, update `bootloader/loader.js` but keep this repo's `DEFAULT_REPO` and `DEFAULT_WIDGET`, and set `Loader running in Scriptable` in `state.md` back to `pending` until they confirm it works.

## Record

1. In `.agents/custom/state.md`, set `Synced template commit` to the output of `git rev-parse template/main` and `Last template sync` to today.
2. Commit everything together as "Sync agent stack from template".
3. Tell the user in a few lines what changed and whether it affects how they work.
