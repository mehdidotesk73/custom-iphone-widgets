# Refresh at the next change

**TL;DR:** Set `refreshAfterDate` to the moment the content next changes, capped at a regular interval.

## Description

A fixed interval can leave a finished event on screen. If the data says when things start and end, the widget knows when it will next be out of date.

Use whichever comes first: the next start or end, or a regular interval such as 30 minutes. The interval still matters because it is also how the widget picks up newly pushed code and data.

`refreshAfterDate` is the earliest time iOS may refresh, not an appointment. The refresh can come noticeably later, so the content should stay sensible if it does. Very short intervals do not force frequent refreshes.

iOS does not tell a script that someone is looking at the Home Screen, so a widget cannot load on sight. To load on demand, add `addRefreshButton()`, which fetches the latest code and data in place, or let the user tap through to the app view, which always loads the latest version when online.

## Example uses

- Moving to the next itinerary item when the current one ends.
- Switching a calendar widget at the end of a meeting.

**Status:** tested against a simulated Scriptable; refresh timing not yet confirmed on a phone.
