# Cloud relay between phones

**TL;DR:** To connect several people's widgets, save every change to a shared online database first, then notify. The app view gets live updates; widgets read the saved state when they refresh.

## Description

Add this only when a widget must share something between phones. A widget for one person never needs it.

Widgets cannot connect to each other, and a direct link between two open apps ends when either closes. A database that both phones reach over the web works for the widget and the app view. Supabase is the default choice: it offers web requests, live updates and access rules in one place.

Save first and treat live messages only as a hint that something changed, so a lost message does no harm. Fetch the saved state again whenever the app opens or reconnects. Give each move a unique id and the version it was based on, so that repeats and outdated moves are harmless.

The person who builds the widget provides the database; the people who install it need no Supabase account. The project address and publishable key ship with the widget, and the secret key never does. Since anyone can read the publishable key, enforce all access in the database. Start with invite codes, and add sign-in only if a requirement calls for it.

A button tap updates only the widget that was tapped. Others catch up at their next refresh, often 15 to 60 minutes later. Free Supabase projects pause after about a week of little use.

## Example uses

- A turn-based game between friends.
- A shared shopping list.

**Status:** design only; not yet built or confirmed on a phone.
