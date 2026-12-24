# Local clock times

**TL;DR:** Store times with their UTC offset, compare them as dates, and display the hour and minute straight from the stored text.

## Description

A date formatter shows times in the phone's current time zone. Before a trip, that turns a 15:00 hotel check-in in Lisbon into 10:00 in New York, which does not match the booking.

Store each time as local time plus offset, for example `2027-03-13T15:00+00:00`. `new Date(text)` gives the exact moment, which is right for sorting, comparing and countdowns. For display, `text.slice(11, 16)` gives the clock time at the place itself. A flight can carry one offset for departure and another for arrival.

The offset must be the one in force on that date, so check daylight saving time when writing the data.

## Example uses

- Itineraries that cross time zones.
- Kick-off times shown in the stadium's local time.

**Status:** tested against a simulated Scriptable; not yet confirmed on a phone.
