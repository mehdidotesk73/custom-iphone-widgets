# Travel itinerary

Shows what is next on a trip, with a live countdown. Tapping it opens the whole trip.

## Using it

- **Small:** the next item, with its time, place and countdown.
- **Medium:** the same, plus the item after it.
- **Large:** the same, plus up to seven more items and a **↻** button that loads the latest version.
- **Lock Screen:** the next item in brief.
- **‹ and ›** (medium and large) move back and forward through the items ahead. After 10 minutes the widget returns to the next item.
- **Tapping anywhere else** opens the full trip, grouped by day. Past items are faded, and the current one is marked "Now" or "Next".

Times are always the local time of the place. During an item, the countdown shows when it ends. After the last one, the widget says "Trip complete".

To change the trip, edit `data.json`, or ask an agent to. Without that file, the sample trip is shown.

## Features

| Behavior | Implementation |
| --- | --- |
| Chooses the next item; hides finished ones | `index.js`: `buildWidget`, `endOf` |
| Layout of small, medium and large | `index.js`: `buildHomeScreen`, `addHeader`, `addMain`, `addRow` |
| Lock Screen layouts | `index.js`: `buildLockScreen` |
| Live countdown | `index.js`: `addCountdown` |
| Local clock times and weekdays | `index.js`: `clock`, `day`, `when` |
| ‹ and › buttons | `index.js`: `addHeader` draws them, `browse` handles taps |
| When the widget next refreshes | `index.js`: end of `buildWidget`, `REFRESH_MINUTES` |
| Icon for each type of item | `index.js`: `SYMBOLS`, `addIcon` |
| Full trip view | `index.js`: `showApp`; `app.html`: `render` |

## Data and state

- `data.json`: the trip, in the format given by `dataSchema` in `widget.json`. `data.example.json` is the sample.
- Saved state: `offset`, how many items ahead the user has browsed, and `until`, when that expires.

## If something looks wrong

| Symptom | Look at |
| --- | --- |
| A time or countdown is off by whole hours | The UTC offset of that item in the data, especially around daylight saving changes |
| A hotel hides everything during the stay | The hotel has an `end` in the data. Leave it out |
| An item disappears too early | It has no `end`, so it is finished as soon as it starts |
| Stuck on a later item | `browse`: the saved `until` |
| No ‹ › buttons | Small size, only one item left, or Scriptable older than 1.8 |
| Generic pin icon | The item's `type` is not in `SYMBOLS` |
