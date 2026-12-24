# Secrets in the Keychain

**TL;DR:** Ask for a token once in a small setup script, store it with Scriptable's `Keychain`, and read it from there. Never put it in code, data or chat.

## Description

Widget code lives on GitHub and gets shared, so a token written in it leaks. Files on the phone are a poor place too, since scripts may sync through iCloud.

Use a separate script that shows an `Alert` with `addSecureTextField()` and saves the value with `Keychain.set()`. The widget checks `Keychain.contains(key)` and then calls `Keychain.get(key)`. `loader/set-token.js` is a working example. Include the service or repo in the key name so that several tokens can coexist.

Give the token the least access that works, such as read-only access to one repo. Downloaded widget code can read the Keychain values Scriptable holds, so only run a loader that points at a repo whose contributors you trust.

## Example uses

- Reading widget files from a private repo.
- Calling a transit or weather API that needs a personal key.

**Status:** not yet confirmed on a phone.
