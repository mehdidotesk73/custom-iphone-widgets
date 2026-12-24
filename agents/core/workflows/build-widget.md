# Build or change a widget

## Widget contract

A widget is a folder, `widgets/<name>/`, holding `widget.js` and usually `data.json`.

`widget.js`:

- is an ordinary Scriptable script; top-level `await` works.
- reads its files with `await loadFile("data.json")`, which the loader provides. It returns text from the same folder.
- ends with `Script.setWidget(widget)`, then presents a preview if `config.runsInApp`.
- never calls `Script.complete()`. That stops execution before the loader can save the new version.
- lets errors throw. The loader then shows the last version that worked, so catching errors only hides problems.

Start from `widgets/travel-itinerary/` and check `agents/core/patterns/README.md` before inventing a solution.

## Loop

1. **Agree on the change.** For a new widget, settle what it shows, its size, and where the data comes from.
2. **Edit.** For content changes, edit only `data.json`.
3. **Check** that the files parse:
   ```sh
   node --input-type=module --check < widgets/<name>/widget.js
   node -e 'JSON.parse(require("fs").readFileSync(process.argv[1]))' widgets/<name>/data.json
   ```
   Scriptable is not a browser or Node. Confirm any API you are unsure of in <https://docs.scriptable.app> or the `@types/scriptable-ios` npm package.
4. **Push.** The phone follows the branch named in `agents/custom/project.md`. For a push to any other branch, the user can either merge it or preview it by setting `DEFAULT_WIDGET` in the loader, or the widget's Parameter, to `<name>@<branch>`.
5. **Ask the user to look.** Running the loader in Scriptable is the quickest check; the Home Screen updates when iOS decides. Ask for a screenshot if the layout matters.
6. **Repeat** until the user is happy. Record lasting preferences in `agents/custom/project.md`.

At a checkpoint, run `agents/core/workflows/pattern-review.md`.

## Sharing a widget

To give a widget to someone who has no loader, make a copy of `widget.js` with `INLINE_DATA` set to the contents of `data.json`. It then runs as a single Scriptable script, without automatic updates. Check the data for personal details first.
