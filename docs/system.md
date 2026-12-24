# System overview

Widgets are small JavaScript packages stored in this repo. A loader script inside the Scriptable app on the phone downloads them from GitHub, runs them, and keeps the last version that worked.

## How it fits together

1. The user places a Scriptable widget on the Home Screen, set to run the loader. Its **Parameter** says which widget to show.
2. When iOS refreshes the widget, the loader downloads that widget's files and runs its `index.js`.
3. `index.js` builds the widget and hands it back to the loader to display.
4. If the run succeeded, the loader saves the files. If anything failed, it runs the saved ones instead.
5. Tapping the widget runs the loader inside Scriptable. It shows the widget's full-screen view, or a preview if there is none.

Merging to `main` is therefore how an update reaches the phone.

## Widgets

| Widget | Purpose | Documentation |
| --- | --- | --- |
| `travel-itinerary` | What is next on a trip | [README](../widgets/travel-itinerary/README.md) |

## Using it

- **Add a widget:** see step 5 of [the setup guide](../.agents/core/workflows/setup.md).
- **Preview a pull request:** add `@pr-12` to the Parameter. The widget gets a **↻ PR 12** button that loads the newest version.
- **Preview in the app:** run the loader in Scriptable and choose a size.
- **Offline:** widgets show the last version and data that worked. A full-screen view works offline once it has been opened online.

## Loader features

All in `bootloader/loader.js`.

| Behavior | Implementation |
| --- | --- |
| Works out the widget, repo, branch or pull request from the Parameter | `parseSource` |
| Downloads from GitHub, with or without a token | `download` |
| Falls back to saved files | `readLatest`, `readSaved`, and the main block at the end |
| Saves files only after a successful run | `saveFetched` |
| Downloads app view files | `saveAssets` |
| Asks for a GitHub token | `checkAccess`, `askSecret` |
| Asks for keys a widget needs; shows "Tap to finish setup" until then | `run`, `setupWidget` |
| Asks before running unfamiliar code from a link | `confirmSource` |
| Menu with Open and preview sizes | `chooseView` |
| Displays the widget, sets what a tap opens, adds the pull request button | `show`, `appUrl` |
| Fast response to buttons, using saved files | `isActionRun` |
| What a widget can use from the loader | the `host` object in `run` |

## Files and storage

| Place | Contents |
| --- | --- |
| `widgets/<widget-id>/` | A widget package. Its files are described in [the build guide](../.agents/core/workflows/build-widget.md) |
| `bootloader/loader.js` | The loader. The copy on the phone changes only when pasted again |
| `.agents/` | Instructions for agents |
| `docs/` | This overview, and records of major decisions |
| Phone: Scriptable's documents, `widgets/<name>-<hash>/` | Saved files and state, separate for each widget, repo, branch and pull request |
| Phone: Keychain | Tokens and keys |

## If something looks wrong

Setup problems and GitHub errors are listed in [the setup guide](../.agents/core/workflows/setup.md#if-something-goes-wrong). Running the loader in Scriptable shows errors that a widget hides.

| Symptom | Look at |
| --- | --- |
| A change does not appear on the Home Screen, but does in the app | iOS has not refreshed the widget yet |
| A change appears nowhere | Not merged to `main`, or the new version fails and the saved one is shown: `readLatest` and the main block |
| One widget shows another's content or state | `parseSource`: the `key` it builds |
| A button tap does nothing | **When Interacting** is not **Run Script**; then `isActionRun` and the widget's own handling |
| Tapping opens the wrong widget | `appUrl`, `parseSource` |
| Full-screen view is out of date or incomplete | `saveAssets`, and `assets` in the widget's `widget.json` |

## Decisions

- [Communication between phones](cross-device-communication.md)
