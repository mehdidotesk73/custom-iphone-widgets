# Build or change a widget

## Choose the parts

Start at the top and stop at the first row that meets every stated requirement. Each part works without the ones below it.

| Part | Add it only when |
| --- | --- |
| Widget: `widget.json` and `index.js` | Always. Often this is all that is needed |
| `data.json` | The content changes separately from the code |
| Buttons | The user must change something without leaving the Home Screen |
| App view | Something does not fit in a widget, or needs typing, drawing or a login |
| Cloud relay | Several people or phones must share something |
| Sign-in | Invite codes are not enough to say who someone is |
| End-to-end encryption | People send each other private content through the relay |

A complete widget can be this small:

```json
{ "name": "Hello", "id": "hello", "version": "1.0.0", "entry": "index.js" }
```

```js
const widget = new ListWidget();
widget.addText("Hello");
await host.show(widget);
```

When requirements grow, add only the next part needed. When a part is no longer needed, remove it.

## Package

Each widget is a self-contained folder, `widgets/<widget-id>/`. Use lowercase letters, digits and hyphens for the id.

| File | Purpose |
| --- | --- |
| `widget.json` | Manifest: `name`, `id` (same as the folder), `version`, `entry` (`index.js`), and optionally `assets`, `requiredKeychainKeys`, `dataSchema` |
| `index.js` | The only code entry point, for both the widget and the app view |
| `README.md` | What the widget does, how to use it, and where each feature is implemented. See `.agents/core/workflows/system-docs.md` |
| `app.html` | Optional full-screen interface. List it, and every file it uses, in `assets` |
| `data.example.json` | Invented sample data, safe to share. Needed only if the widget reads data |
| `data.json` | Optional. The user's own data. Private repos only, never shared |

- `requiredKeychainKeys` lists keys the user types in: `[{ "key": "my-widget_api_key", "label": "Example API key" }]`. The loader prompts for missing ones in the app.
- `dataSchema` is a JSON Schema for `data.json`. Agents use it to write valid data.
- Raise `version` when sharing a changed widget.

## What the loader provides

`index.js` runs with top-level `await` and a `host` object:

| Member | Use |
| --- | --- |
| `host.isApp` | `true` for the full-screen app view; `false` when rendering a widget, including previews in the app |
| `host.family` | Widget size, such as `medium`. Use this, not `config.widgetFamily`, so previews work |
| `await host.show(widget)` | Displays the finished `ListWidget`, or a preview of it in the app. A tap opens the app view, or that preview if there is none, unless `widget.url` is set |
| `await host.readData()` | Parsed `data.json`, or `data.example.json` if there is none |
| `await host.readText(name)` | Any other text file in the package |
| `host.readState()`, `host.writeState(object)` | Small saved state, separate for each widget and branch |
| `host.dir` | Local folder holding the assets, for `webView.loadFile()` |
| `host.appUrl` | Link that opens this widget's app view |

Never call `Script.complete()`: the loader still has work to do. Let errors throw: the loader then shows the last version that worked.

## Two modes

**Widget** (`host.isApp` is `false`):

- Keep it light. iOS stops widgets that use too much memory; about 30 MB is the commonly reported limit. Never load HTML or other assets here.
- For in-place changes use `addButton`, `addToggle` and `addRefreshButton`, following `.agents/core/patterns/widget-buttons.md`.
- Never prompt or start a login. If something is missing, show a short message; tapping opens the app.

**App** (`host.isApp` is `true`), optional, opened by tapping the widget. Without one, ignore `host.isApp`:

- Present a `UITable`, or a `WebView` with `await webView.present(true)`. Put a complex interface in `app.html`, following `.agents/core/patterns/app-view.md`.
- Run all logins, browser redirects and credential prompts here, and store tokens in `Keychain`.
- For a browser login, use `Safari.open()` with `host.appUrl` as the return address. The script starts again on return, with the provider's values in `args.queryParameters`. Some providers accept only `https` return addresses; Scriptable's `https://open.scriptable.app/run/<script name>` links exist for that.

`widgets/travel-itinerary/` is a working example with data, buttons and an app view. Copy only the parts the new widget needs, and check `.agents/core/patterns/README.md` before inventing a solution.

## Loop

1. **Agree on the change.** For a new widget, settle what it shows, its size, and where the data comes from. Then choose the fewest parts that cover it.
2. **Edit.** For content changes, edit only `data.json`, following `dataSchema`.
3. **Check** that the files parse:
   ```sh
   (echo '(async (host) => {'; cat widgets/<widget-id>/index.js; echo '})') | node --check -
   for f in widgets/<widget-id>/*.json; do node -e 'JSON.parse(require("fs").readFileSync(process.argv[1]))' "$f" || echo "$f"; done
   ```
   Scriptable is neither a browser nor Node. Confirm any API you are unsure of at `https://scriptable.app/docs/reference/<name>/`. The `@types/scriptable-ios` npm package may lag behind the app.
4. **Update the documentation** if behavior, use or structure changed, following `.agents/core/workflows/system-docs.md`.
5. **Push.** The phone follows the branch named in `.agents/custom/project.md`. For anything else, use a preview (see below).
6. **Ask the user to look.** Running the loader in Scriptable offers the app view and previews for `DEFAULT_WIDGET`; for another widget, tap it on the Home Screen. Ask for a screenshot if the layout matters.
7. **Repeat** until the user is happy. Record lasting preferences in `.agents/custom/project.md`.

## Previewing a pull request

Every pull request can have its own widget, next to the live one. Nothing needs to be set up on GitHub.

1. Open a pull request for the change and subscribe to it as described in `AGENTS.md`.
2. Give the user the exact Parameter: `<widget-id>@pr-<number>`. They either add another Scriptable widget with it or change the number on an existing preview widget. Scripts cannot add or remove Home Screen widgets.
3. After each push, ask them to tap **↻ PR <number>** on the widget. It loads the newest version without waiting for iOS.
4. After merging or closing, tell the user to remove the preview widget or reuse it. GitHub keeps closed pull requests, so it would go on showing the last version.

Notes:

- A preview has its own saved state and files, but shares online services: a multiplayer preview uses the same database as the live widget.
- The refresh button takes some space at the bottom, so a tight layout looks slightly more cramped than it will once merged.
- On a public repo, anyone can open a pull request. Only give the user a preview of one whose code you have reviewed. Later pushes to it run too.
- Without a pull request, `<widget-id>@<branch>` shows any branch, but on a public repo it can be 5 minutes behind and has no added button.

At a checkpoint, run `.agents/core/workflows/pattern-review.md`.
