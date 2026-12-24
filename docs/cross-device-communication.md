# Cross-device communication: evaluation and recommendation

Date: 2026-12-24. Status: approach accepted. Nothing here has been built or tried on a phone.

## Recommendation

**Use Path 3, a cloud relay, as the only communication architecture.** Every move, message and drawing is saved to a shared Supabase database first. The full-screen view also gets live updates while it is open. The widget reads the saved state.

- **Path 1 (widget to widget): ruled out.** Scriptable has no way to do it.
- **Path 2 (direct connection between open apps): deferred.** It still needs the relay, works only while both people have the app open, and gains nothing noticeable for turn-based games, messages or a simple whiteboard.

One expectation to set early: **the other person's widget does not update instantly.** A button tap refreshes only the widget that was tapped. The opponent's widget learns about a move at its next scheduled refresh, often 15 to 60 minutes later, or when they tap refresh or open the app. If "your turn" must arrive within seconds, none of the three paths delivers it alone; see [Alerts](#alerts).

## Comparison

Scores run from 1 (poor) to 5 (good). For complexity, 5 is simplest.

| | Path 1: widget to widget | Path 2: direct, app open | Path 3: cloud relay |
| --- | --- | --- | --- |
| **Feasibility on iOS and Scriptable** | **1.** No socket, Bluetooth or peer discovery API | **3.** WebRTC should work in a `WebView`; plain LAN does not | **5.** Ordinary web requests in the widget, WebSocket in the app |
| **Latency, app open** | Not applicable | **5.** Fastest possible | **4.** Normally well under a second |
| **Latency, widget** | **1.** Never connects | **1.** Never connects | **3.** Seconds after the user's own tap; otherwise the next iOS refresh |
| **Offline and background reliability** | **1** | **1.** Ends when either person leaves; nothing is saved | **4.** Saved state waits for the other person; needs internet to sync |
| **Implementation complexity** | Not applicable | **2.** Signaling, network traversal, reconnection, and a relay anyway | **4.** One database, one small set of functions |
| **Verdict** | Rule out | Defer | **Adopt** |

## Why

### Path 1: ruled out

Scriptable's API reference lists no socket, Bluetooth, Bonjour or peer-to-peer class. Its `Request` class can only start a web request, and nothing in the app can receive one. Widgets also run briefly and then stop, so two would have to be awake at the same moment with no way to arrange it.

The apparent exceptions are really Path 3: two widgets reading the same server, or a file synced through iCloud, use a relay.

### Path 2: deferred

- **It does not remove the server.** WebRTC needs one to introduce the two phones, and another (TURN) to carry traffic when a direct route fails. Published estimates put that at roughly 10 to 20% of connections, and higher on mobile networks. Saved state needs a server as well.
- **It covers the rarest case.** Both people must have Scriptable open at once. Turn-based play and messaging mostly happen when they do not.
- **The gain is hard to notice.** Saving perhaps a tenth of a second matters for fast action games, which are out of scope.
- **Plain LAN is not an option.** Neither Scriptable nor a web page can accept incoming connections, so one phone cannot host the other. It would need a third device running a server.

Reconsider it only if a real whiteboard feels slow over the relay, or live drawing uses up the message quota. The design below leaves room: live strokes pass through one `sendLive()` function, so the transport can change without touching saved data.

### Path 3: adopted

It is the only path that serves the widget at all, and it covers the app view too.

## Design

**Rule: save first, then notify.** The database is the truth. A live message only says "something changed" or shows a stroke early. If one is lost, nothing is.

| Situation | What happens |
| --- | --- |
| App opens or reconnects | Fetch the saved state, then subscribe to live updates |
| User makes a move in the app | Save it, then send a live notice |
| User taps a widget button | Save the move with a normal web request, then draw the result |
| Widget refreshes on schedule | Fetch a small summary. If that fails, show the last one saved |
| App goes to the background | Assume the live connection is gone; fetch again on return |

### Data

- `rooms`: one per game, conversation or board, with its current state and a version number.
- `events`: moves and messages in order.
- Database functions for everything clients do: `join_room`, `get_summary`, `submit_move`, `send_message`, `save_board`. No direct table access.

`submit_move` takes the version the player was looking at and a unique move id. This rejects a move made on an outdated board, and makes repeating a request harmless. It matters because a widget can be stopped after sending but before it sees the reply.

### Per feature

| Feature | Widget | App | Live messages |
| --- | --- | --- | --- |
| Turn-based game | Board, whose turn; simple moves by button | Full board and history | "Changed" notice |
| Messaging | Latest message and time; canned replies by button, as widgets have no text input | Conversation and typing | "Changed" notice |
| Whiteboard | Picture of the board | Canvas | Strokes, grouped 5 to 10 times a second |

### Whiteboard

Save strokes as compact JSON, which stays sharp and lets two people's drawings merge. When someone stops drawing, also save a PNG for the widget.

- **Size:** 300 px is safe but will look soft on current iPhones, where even a small widget is around 500 px wide. Use about 600 px. Decoded, that takes about 1.4 MB, against 0.4 MB at 300 px, and both are far below the commonly reported 30 MB limit.
- **Storage:** a simple drawing is a small file, so keep it in the database as base64 and return it from a function. This avoids a second service with its own access rules and cached copies. Move to Supabase Storage if pictures grow to photo size.

### Identity and access

Supabase's publishable key is meant to be public, so access must be enforced in the database.

**Start with invite codes.** Each room has a long random code, and each player gets their own random secret on joining. The app stores it in the Keychain, and database functions check it on every call. Nobody creates an account.

The simpler-looking choice, Supabase sign-in, has a trap here. The widget and the app view are separate programs sharing one login, and Supabase refresh tokens are single-use: reuse outside a short grace period can end the session. Users would appear to be signed out at random.

The trade-offs of invite codes: anyone holding a code can join until the room is full, so close rooms once everyone has joined. Live channels are protected only by a hard-to-guess name, so send no message text through them, only "changed" notices and strokes. If strokes need to be private too, add real sign-in and Supabase private channels. With sign-in, only the app view may hold the session.

### Alerts

Scriptable can schedule local notifications but its reference shows no way to receive a push. When a refresh finds that it is the user's turn, the widget can highlight it, and possibly schedule a local notification, though that needs testing from a widget. Neither beats the refresh delay.

If prompt alerts turn out to be essential, send them from the backend through something users already have, such as email or a messaging bot. That is a separate decision.

## Limits to plan for

| Limit | Consequence |
| --- | --- |
| iOS refreshes a frequently viewed widget about 40 to 70 times a day, at times it chooses | Never design a feature that needs the widget to be current |
| Free projects pause after about a week of low database activity, and must be resumed by hand | A few requests a day normally prevent this, so active widgets help. A game left alone may stop working |
| Free plan: 2 million live messages a month, counted once when sent and once per person receiving | Plenty for games and messaging. Two people drawing at 10 updates a second each use 40 a second, so about 14 hours of drawing a month; at 5 a second, about 28 hours |
| Free plan: 100 live messages a second and 200 connections at once, for the whole project | At 10 updates a second each, only two drawing pairs fit at the same time |
| Free plan: 500 MB database | Limit how much history and how many old boards are kept |

The free plan suits a group of friends. The paid plan, from $25 a month, removes pausing and raises the limits.

## Test before building features

Three small checks on two real phones, cheapest first. Any failure would change the design.

1. **Live connection:** can `app.html`, loaded from a local file, call Supabase and hold a WebSocket? Does it recover after the app is closed and reopened?
2. **Move from a widget:** does a button tap reliably save a move and show the result, and how long does it take?
3. **Real refresh delay:** over two days, how old is the other person's widget in practice?

If all three pass, build tic-tac-toe first. It is the smallest feature that uses every part, then messaging, then the whiteboard.

## Decisions

- **Path 3 is adopted.** Path 2 is considered only if a need appears.
- **It is an optional part.** A widget uses the relay only if its requirements include sharing between phones.
- **Widget delay is acceptable for now.** No separate alert channel is planned.
- **The widget's builder provides the database.** Players never need a Supabase account: they install the widget, then start a game or enter an invite code.

What builder-provided means in practice:

- The project address and publishable key ship inside the widget package, so an installed copy works at once. The publishable key is designed to be public. The secret key never leaves the builder.
- The `share-widget` skill currently excludes every key. When the first multiplayer widget is built, it needs an exception for the publishable key only.
- Everyone who installs the widget, including people it is passed on to, uses the builder's quota. Limit room creation and delete old rooms automatically.
- The builder can read whatever players store unless it is encrypted. For private content, such as messages, use end-to-end encryption as described in `.agents/core/patterns/end-to-end-encryption.md`. Games do not need it.
- One Supabase project can serve several of the builder's widgets.
- Keep the database setup script in the widget package, so someone who wants to run their own copy can.

## Sources

- Scriptable: [API reference](https://scriptable.app/docs/reference/listwidget/), checked for available classes, widget buttons and refresh behavior
- Supabase: [Realtime limits](https://supabase.com/docs/guides/realtime/limits), [message counting](https://supabase.com/docs/guides/platform/manage-your-usage/realtime-messages), [project pausing](https://supabase.com/docs/guides/platform/free-project-pausing), [sessions and refresh tokens](https://supabase.com/docs/guides/auth/sessions), [API keys](https://supabase.com/docs/guides/api/api-keys), [private channels](https://supabase.com/docs/guides/realtime/authorization), [pricing](https://supabase.com/pricing)
- Apple: [Keeping a widget up to date](https://developer.apple.com/documentation/widgetkit/keeping-a-widget-up-to-date). The 40 to 70 figure was seen only as quoted in an [Apple forum answer](https://developer.apple.com/forums/thread/733081)
- WebRTC relay rates vary by source and are mostly vendor estimates: [Telnyx](https://developers.telnyx.com/docs/development/webrtc/js-sdk/explanation/ice-and-turn), [discuss-webrtc](https://groups.google.com/g/discuss-webrtc/c/5d_EJwM6iJM)

Not confirmed from a source: the 30 MB widget memory limit, and how WebRTC and WebSockets behave in a page loaded from a local file inside Scriptable. The latency scores are judgments, not measurements.
