# System documentation

Documents that explain what the system does, how people use it, and where each part is implemented. They serve three readers:

- an agent turning a problem described in words into the place to look
- an agent or developer finding their way around
- anyone writing a user manual

## Where it goes

| Document | Covers |
| --- | --- |
| `docs/system.md` | The whole system: how the parts work together, a list of the widgets, shared parts, and where to look for system-wide problems |
| `widgets/<widget-id>/README.md` | One widget. It is part of the package, so it travels when the widget is shared |

Add another document only when one of these becomes too long to scan, and link to it from `docs/system.md`. Reasons behind major decisions go in separate files in `docs/`.

## What a widget's README contains

Leave out any section that does not apply. A small widget needs only a few lines.

1. **What it does:** one or two sentences.
2. **Using it:** what the user sees and can do, in plain words with no code terms, so it can be copied into a manual. Include setup, sizes and what each tap does.
3. **Features:** a table with each feature's behavior as the user would describe it, and its implementation as file and function names.
4. **Data and state:** what is stored, where, and what it means.
5. **If something looks wrong:** symptoms in the user's words, and where to look first.

Refer to functions by name, not line number, since line numbers go out of date.

## When to update

- **In the same pull request as the change**, whenever behavior, use, file structure or a named function changes. A pull request that leaves the documents wrong is not finished.
- **When a new widget is added:** write its README and add it to the list in `docs/system.md`.
- **When a problem took effort to trace:** add its symptom and location.
- **When a document turns out to be wrong:** fix it then.

Describe what exists now, not plans or history.

## Tracing a problem

1. Find the symptom or feature in the widget's README, or in `docs/system.md` if it affects every widget.
2. Start from the functions it names and confirm the cause in the code. The code is right if the two disagree.
3. Fix the problem, and the document if it misled you.

## Writing a user manual

Start from "Using it" in the README of each widget. Check each statement against the code, and leave out implementation details. Ask the user for screenshots, since the phone cannot be seen from here.
