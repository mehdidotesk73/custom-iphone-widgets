# Separate data from code

**TL;DR:** Keep content in `data.json` and layout in `widget.js`, so routine updates never touch code.

## Description

Most changes to a working widget are to its content: a new flight, a moved dinner. If content sits inside the code, every such change risks breaking the layout, and sharing the widget means picking personal details out of it.

Put the content in `data.json` beside the widget and read it with `JSON.parse(await loadFile("data.json"))`. An agent can then turn a pasted booking email into a data edit alone, and someone else can use the same widget with their own file.

Data for a public repo is public. Keep the repo private if the content is personal. For a single-file copy to share, see "Sharing a widget" in `agents/core/workflows/build-widget.md`.

## Example uses

- One itinerary widget reused for every trip by replacing the data file.
- A family chore list where only the names and days change.

**Status:** tested against a simulated Scriptable; not yet confirmed on a phone.
