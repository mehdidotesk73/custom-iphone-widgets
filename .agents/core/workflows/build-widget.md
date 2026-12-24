# Build or change a widget

## Package

Each widget is a self-contained folder, `widgets/<widget-id>/`. Use lowercase letters, digits and hyphens for the id.

| File | Purpose |
| --- | --- |
| `widget.json` | Manifest: `name`, `id` (same as the folder), `version`, `entry` (`index.js`), and optionally `assets`, `requiredKeychainKeys`, `dataSchema` |
| `index.js` | The only code entry point, for both the widget and the app view |
| `app.html` | Optional full-screen interface. List it, and every file it uses, in `assets` |
| `data.example.json` | Invented sample data, safe to share |
| `data.json` | The user's own data. Private repos only, never shared |

- `requiredKeychainKeys` lists keys the user types in: `[{ "key": "my-widget_api_key", "label": "Example API key" }]`. The loader prompts for missing ones in the app.
- `dataSchema` is a JSON Schema for `data.json`. Agents use it to write valid data.
- Raise `version` when sharing a changed widget.

## What the loader provides

`index.js` runs with top-level `await` and a `host` object:

| Member | Use |
| --- | --- |
| `host.isApp` | `true` for the full-screen app view; `false` when rendering a widget, including previews in the app |
| `host.family` | Widget size, such as `medium`. Use this, not `config.widgetFamily`, so previews work |
| `await host.show(widget)` | Displays the finished `ListWidget`, and makes a tap open the app view unless `widget.url` is set |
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

**App** (`host.isApp` is `true`), opened by tapping the widget:

- Present a `UITable`, or a `WebView` with `await webView.present(true)`. Put a complex interface in `app.html`, following `.agents/core/patterns/app-view.md`.
- Run all logins, browser redirects and credential prompts here, and store tokens in `Keychain`.
- For a browser login, use `Safari.open()` with `host.appUrl` as the return address. The script starts again on return, with the provider's values in `args.queryParameters`. Some providers accept only `https` return addresses; Scriptable's `https://open.scriptable.app/run/<script name>` links exist for that.

`widgets/travel-itinerary/` is a working example of all of this. Start from it, and check `.agents/core/patterns/README.md` before inventing a solution.

## Loop

1. **Agree on the change.** For a new widget, settle what it shows, its size, what tapping it opens, and where the data comes from.
2. **Edit.** For content changes, edit only `data.json`, following `dataSchema`.
3. **Check** that the files parse:
   ```sh
   (echo '(async (host) => {'; cat widgets/<widget-id>/index.js; echo '})') | node --check -
   for f in widgets/<widget-id>/*.json; do node -e 'JSON.parse(require("fs").readFileSync(process.argv[1]))' "$f" || echo "$f"; done
   ```
   Scriptable is neither a browser nor Node. Confirm any API you are unsure of at `https://scriptable.app/docs/reference/<name>/`. The `@types/scriptable-ios` npm package may lag behind the app.
4. **Push.** The phone follows the branch named in `.agents/custom/project.md`. For any other branch, the user can either merge it or preview it by setting the widget's Parameter to `<widget-id>@<branch>`.
5. **Ask the user to look.** Running the loader in Scriptable offers the app view and previews for `DEFAULT_WIDGET`; for another widget, tap it on the Home Screen. Ask for a screenshot if the layout matters.
6. **Repeat** until the user is happy. Record lasting preferences in `.agents/custom/project.md`.

At a checkpoint, run `.agents/core/workflows/pattern-review.md`.
