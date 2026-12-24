# Secrets in the Keychain

**TL;DR:** Ask for a key once, in the app, store it with Scriptable's `Keychain`, and read it from there. Never put it in code, data or chat.

## Description

Widget code lives on GitHub and gets shared, so a token written in it leaks. Files on the phone are a poor place too, since scripts may sync through iCloud.

For a key the user types in, declare it in `requiredKeychainKeys` in `widget.json`. The loader prompts for it in the app, and until then the widget shows "Tap to finish setup". Read it with `Keychain.get(key)`. Start the key name with the widget id, since all scripts share one Keychain.

For a login that returns a token, run the whole flow in the app and save the result with `Keychain.set()`. Do not list that key in `requiredKeychainKeys`, because the user cannot type it. If it is missing in widget mode, show a "Tap to sign in" message.

Give the token the least access that works, such as read-only access to one repo. Downloaded widget code can read the Keychain values Scriptable holds, whichever widget saved them, so only load widgets from repos whose contributors you trust.

## Example uses

- Reading widget files from a private repo.
- Calling a transit or weather API that needs a personal key.

**Status:** not yet confirmed on a phone.
