# End-to-end encryption

**TL;DR:** For private messages passing through a shared database, encrypt on the sender's phone with their private key and the recipient's public key. The database then holds only text it cannot read.

## Description

Add this when people send each other private content through a [cloud relay](cloud-relay.md). Without it, whoever runs the database can read everything. A game board does not need it.

Each person has a key pair. The public key goes in the database for others to use. The sender combines their private key with the recipient's public key to encrypt; the recipient combines their private key with the sender's public key to decrypt. This also shows that the message came from one of the two. Use an established library, never home-made cryptography. TweetNaCl's `nacl.box` does exactly this, needs a new random nonce for every message, and is about 32 KB. For a group, encrypt a copy for each member.

**Keep the private key out of the database.** If the server can hand over a usable private key after sign-in, whoever runs it can use that key too, and the encryption protects nothing. Instead:

1. Create the key pair on the phone, in the app view, and store the private key in the Keychain.
2. Use Supabase sign-in to establish who someone is and which public key is theirs.
3. To allow a second phone or recovery, store a backup of the private key encrypted with a recovery passphrase. Encrypt it on the phone with a slow key derivation function such as Argon2 or scrypt. It must not be the sign-in password, because the server receives that. Without a backup, losing the phone means losing the messages; say so to the user.

**Where each part runs.** Scriptable's JavaScript documents no secure random source, so create keys and encrypt in the `WebView`, where `crypto.getRandomValues()` exists. Decrypting needs no randomness, so a widget can do it. Pass keys to the page with `evaluateJavaScript()` and never save them there. Canned replies sent from a widget button would need encryption without a random source, so open the app for those.

**Sign-in.** Supabase refresh tokens are single-use, and the widget and app view must not both refresh one session. Let only the app view hold it, and give the widget its own read-only device code.

**Limits.** The database still shows who wrote to whom, when, and how much. The server could hand out a false public key, so let people compare a short key fingerprint in person when it matters. If a private key leaks, past messages can be read. Decrypted text shown in a widget is visible to anyone who sees the screen.

## Example uses

- Private messages between two people.
- A family widget sharing addresses or travel plans.

**Status:** encrypting with random numbers and decrypting without them tested in a desktop JavaScript engine using TweetNaCl 1.0.3; sign-in, key backup and phone use not yet tested.
