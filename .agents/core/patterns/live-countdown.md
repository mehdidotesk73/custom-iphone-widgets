# Live countdown

**TL;DR:** Use `addDate()` with `applyRelativeStyle()` or `applyTimerStyle()` instead of writing the remaining time as text. iOS keeps it current between refreshes.

## Description

iOS decides when a widget refreshes, and the gap can be long. Text such as "in 25 minutes" is computed once and is wrong soon afterwards.

`stack.addDate(date)` creates a date element that the system updates by itself. `applyRelativeStyle()` gives output like "2 hours, 23 minutes"; `applyTimerStyle()` gives a ticking clock.

The element shows the distance to the date without saying whether it is past or future, so add a label such as "In" or "Ends in". The label is fixed text and changes only at a refresh, so combine this with [Refresh at the next change](refresh-at-next-change.md). Relative text can be long: set `lineLimit` and `minimumScaleFactor`.

## Example uses

- Time until a flight departs.
- Time since a baby's last feed.

**Status:** not yet confirmed on a phone.
