# Full-screen app view

**TL;DR:** Keep the widget to a glance, and open an `app.html` in a `WebView` when it is tapped. Pass the data in with `evaluateJavaScript()`.

## Description

A widget has little space and little memory. Tapping it can open the same script inside Scriptable, where neither limit applies.

List `app.html` in `assets`. The loader downloads assets only when the app view opens, so they never slow the widget down, and keeps them for offline use afterwards. Offline use therefore needs one successful opening first.

```js
const view = new WebView();
await view.loadFile(`${host.dir}/app.html`);
await view.evaluateJavaScript(`render(${JSON.stringify(data)}); 0`);
await view.present(true);
```

In the page, insert data with `textContent`, never `innerHTML`, so that text from an email or API cannot run as code. Support dark mode with `prefers-color-scheme` and the notch with `env(safe-area-inset-top)`. The page can be tested in any browser by calling `render()` with the sample data.

For a plain list, `UITable` is simpler and needs no HTML.

## Example uses

- A whole trip behind a widget that shows only the next flight.
- Charts and history behind a single number.

**Status:** page tested in a desktop browser and opening it in a simulated Scriptable; not yet confirmed on a phone.
