# Patterns

Solutions to common widget problems. Read the ones that match the task. A pattern being listed here is not a reason to use it: add one only when a requirement needs it.

| Pattern | Use it when |
| --- | --- |
| [Last working version](last-working-version.md) | A widget depends on anything downloaded |
| [Separate data from code](separate-data.md) | Content changes more often than layout |
| [Live countdown](live-countdown.md) | Showing time until or since something |
| [Local clock times](local-clock-times.md) | Events happen in other time zones |
| [Refresh at the next change](refresh-at-next-change.md) | Content changes at known moments |
| [Buttons that change the view](widget-buttons.md) | A widget has tabs, pages or toggles |
| [Full-screen app view](app-view.md) | There is more to show than fits in a widget |
| [Cloud relay between phones](cloud-relay.md) | Several people share a game, list or conversation |
| [End-to-end encryption](end-to-end-encryption.md) | People send private content through a shared database |
| [Secrets in the Keychain](keychain-secrets.md) | A widget needs a token or API key |

## Format

One file per pattern, the same shape as a suggestion box entry:

- **TL;DR:** one or two sentences
- **Description:** a few paragraphs on the problem, the solution, why it works, and its limits
- **Example uses:** one or two
- **Status:** whether it has been confirmed on a phone
