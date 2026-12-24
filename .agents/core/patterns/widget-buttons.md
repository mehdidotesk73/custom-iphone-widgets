# Buttons that change the view

**TL;DR:** Give each button an id that names the result, such as `show-2`. When `args.widgetAction.id` arrives, save the new state, then render from the saved state.

## Description

From Scriptable 1.8 on iOS 17, `addButton(title, { id })`, `addToggle(title, isOn, { id })` and `addRefreshButton(title)` work on widgets and stacks without opening the app. A tap runs the script with `args.widgetAction` set, and iOS then reloads the widget with it set to `null`. Anything not saved during the first run is lost in the second.

So handle the action first with `host.writeState()`, then always draw from `host.readState()`. Use ids that name a result (`show-2`, `tab-hotels`) rather than a change (`next`), so that handling one twice does no harm. A toggle already works this way: `args.widgetAction.isOn` is the requested state.

The loader runs the saved copy right after a tap, without downloading, so the view changes quickly. A refresh button sends no action and fetches the latest files.

Consider letting temporary views expire, so a widget left on page 3 returns to what matters now. Check `typeof stack.addButton === "function"` so older versions still render. For a control with its own look, a stack also has `setAction(title, { id })`.

Widgets with the same Parameter share state: changing one changes the others.

## Example uses

- Paging through the next items of an itinerary.
- Switching between today and tomorrow in a calendar.

**Status:** tested against a simulated Scriptable; button size and response not yet confirmed on a phone.
