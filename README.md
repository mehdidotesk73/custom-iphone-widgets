# Custom iPhone widgets

A template for building your own iPhone widgets with an AI coding agent. You describe what you want, the agent writes the code and pushes it to GitHub, and your phone picks it up.

Widgets are plain JavaScript run by [Scriptable](https://scriptable.app), a free app, so they are not tied to any AI product or account.

## Start

Give your agent this prompt:

> Read https://raw.githubusercontent.com/mehdidotesk73/custom-iphone-widgets/main/.agents/core/workflows/setup.md and guide me through it.

It guides you through copying this template, installing Scriptable and adding your first widget. Progress is saved in your repo, so you can stop and continue in another session.

Or follow [the setup steps](.agents/core/workflows/setup.md) yourself.

## How it works

1. One [loader](bootloader/loader.js), pasted into Scriptable once, downloads your widgets from your repo when iOS refreshes them. Each widget's Parameter says which one to show, so it handles as many as you like.
2. If a download fails or a new version is broken, it shows the last version that worked.
3. Tapping a widget opens its full-screen view in Scriptable.
4. Each pull request can have its own preview widget: add `@pr-12` to the Parameter to see pull request 12 before merging.
5. Private repos work with a read-only token kept in the iOS Keychain.

iOS decides when widgets refresh, so a change can take a while to reach the Home Screen. Running the loader in Scriptable shows it sooner.

## Sharing

Ask your agent to share a widget. It gives you a message to send to a friend, who pastes it into their own agent to install the widget with sample data. Your own data and keys are left out.

## Contents

- [`widgets/`](widgets): one self-contained folder per widget, starting with a travel itinerary
- [`bootloader/`](bootloader): the loader to paste into Scriptable
- [`docs/system.md`](docs/system.md): how the system works, how to use it, and where each part is implemented
- [`AGENTS.md`](AGENTS.md): entry point for agents
- [`.agents/core/`](.agents/core): instructions, skills and patterns that copies keep in sync with this template
- [`.agents/custom/`](.agents/custom): instructions specific to one project
- [`SUGGESTION_BOX.md`](SUGGESTION_BOX.md): patterns offered back by copies of this template
