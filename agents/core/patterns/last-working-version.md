# Last working version

**TL;DR:** Save downloaded code and data only after the widget has rendered without an error. If anything fails later, render the saved copy.

## Description

A widget refreshes unattended, often with poor signal. If it depends on a download, a lost connection or a broken push can replace useful content with an error message.

Saving each download as it arrives solves only the lost connection, because a broken file then overwrites the good one. Instead, keep new downloads in memory, run the widget, and write them to disk only after it finishes. A failure of any kind leaves the previous copy intact. `loader/bootloader.js` does this for `widget.js` and everything read with `loadFile()`.

The limit is that failures become quiet: an expired token looks like a widget that stopped updating. The loader therefore shows errors when run inside the app and logs failed downloads. For data that misleads when old, show its date in the widget.

## Example uses

- An itinerary that must still show in airplane mode.
- A weather widget that keeps the last forecast when the service is down.

**Status:** tested against a simulated Scriptable; not yet confirmed on a phone.
