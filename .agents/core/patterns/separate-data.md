# Separate data from code

**TL;DR:** Keep content in `data.json` and layout in `index.js`, so routine updates never touch code.

## Description

Most changes to a working widget are to its content: a new flight, a moved dinner. If content sits inside the code, every such change risks breaking the layout, and sharing the widget means picking personal details out of it.

Put the content in `data.json` beside the code and read it with `await host.readData()`. An agent can then turn a pasted booking email into a data edit alone, and someone else can use the same widget with their own file.

Commit a `data.example.json` with invented data next to it. `readData()` uses it when `data.json` does not exist, so a shared widget works before anyone fills it in. Mark the sample clearly, for example in its title, so it is never mistaken for real data.

Anything in a public repo is public. Commit `data.json` only to a private repo.

## Example uses

- One itinerary widget reused for every trip by replacing the data file.
- A family chore list where only the names and days change.

**Status:** tested against a simulated Scriptable; not yet confirmed on a phone.
