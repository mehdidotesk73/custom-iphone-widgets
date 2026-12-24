# Custom iPhone widgets

A template for building your own iPhone widgets with an AI coding agent. You describe what you want, the agent writes the code and pushes it to GitHub, and your phone picks it up.

Widgets are plain JavaScript run by [Scriptable](https://scriptable.app), a free app, so they are not tied to any AI product or account.

## Start

Give your agent this prompt:

> Read https://raw.githubusercontent.com/mehdidotesk73/custom-iphone-widgets/main/agents/core/workflows/setup.md and guide me through it.

Or follow [the setup steps](agents/core/workflows/setup.md) yourself.

## How it works

1. A small [loader](loader/bootloader.js), pasted into Scriptable once, downloads the widget from your repo each time iOS refreshes it.
2. If a download fails or a new version is broken, it shows the last version that worked.
3. Private repos work with a read-only token kept in the iOS Keychain.

iOS decides when widgets refresh, so a change can take a while to reach the Home Screen. Running the loader in Scriptable shows it sooner.

## Contents

- [`widgets/`](widgets): one folder per widget, starting with a travel itinerary
- [`loader/`](loader): scripts to paste into Scriptable
- [`AGENTS.md`](AGENTS.md): entry point for agents
- [`agents/core/`](agents/core): instructions, skills and patterns that copies keep in sync with this template
- [`agents/custom/`](agents/custom): instructions specific to one project
- [`SUGGESTION_BOX.md`](SUGGESTION_BOX.md): patterns offered back by copies of this template
