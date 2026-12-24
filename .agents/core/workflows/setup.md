# Setup

Guide the user from the template to a working widget on their phone. Give one step at a time and wait for confirmation of each step only they can do. Skip steps already done.

The user needs an iPhone, a GitHub account, and [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) (free).

## Tracking progress

The Setup table in `.agents/custom/state.md` is the record of what is finished, so that no session repeats a step.

- Update a step's row as soon as it is finished, before starting the next. For steps on the phone, wait for the user to confirm.
- Commit each update and get it onto the default branch, since new sessions start from there. If you can only push to another branch, ask the user to merge it, and say that otherwise the next session will not know what was done.
- When a widget needs plumbing of its own, such as a database, an API key or a sign-in, add a row for each step and track it the same way.

### Resuming

1. Run `git fetch origin` and check whether an unmerged branch has a newer `state.md`. If so, use its table and ask the user to merge that branch.
2. Tell the user which step is next and ask whether they have already done it. If they have, record it and move on.
3. Continue from the first `pending` step. Never redo a finished one.

If the user asked for something else, and it does not depend on the pending step, do that first and mention the step afterwards.

### Changes later

Reopen only the affected row, by setting it back to `pending`:

| Event | Row |
| --- | --- |
| New phone | Loader running in Scriptable, and First widget on the Home Screen |
| Token expired, or expires within 2 weeks | GitHub token created |
| Repo changed between public and private | GitHub token created, and `main` protected |
| User agrees to install a newer loader | Loader running in Scriptable |

## 1. Copy the template

The user does this in a browser:

1. Open <https://github.com/mehdidotesk73/custom-iphone-widgets>.
2. Choose **Use this template > Create a new repository**. If the button is missing, the template setting is off in that repo; use GitHub's **Import a repository** page instead.
3. Pick the visibility:
   - **Private** if any widget will show personal data, such as a real itinerary. The phone then needs a token (step 3).
   - **Public** if everything can be seen by anyone. No token needed.

Do not fork: a fork of a public repo cannot be private.

Then continue in a session opened on the new repo.

## 2. Prepare the copy (agent)

1. In `bootloader/loader.js`, set `DEFAULT_REPO` to the new `owner/name`.
2. Delete `SUGGESTION_BOX.md`. Only the template keeps one.
3. Replace `README.md` with a short description of the user's project.
4. In `.agents/custom/state.md`, set `Role: clone`, set `GitHub token created` to `not needed` if the repo is public, and set `Last pattern review` to today.
5. Follow "Find the starting commit" in `.agents/core/skills/update-from-template/SKILL.md`. Record the commit it prints, and today as `Last template sync`.
6. If the repo is public, add `widgets/*/data.json` to `.gitignore`.
7. Ask what the first widget should show and fill in `.agents/custom/project.md`.
8. Set `Repo prepared` to done. Commit, and get the commit onto `main`, the branch the loader follows. If you can only push to another branch, ask the user to merge it.

### Protect `main`

Whatever is on `main` runs on the phone, so guard it. Guide the user through both settings, after the commit above is on `main`, then record the step.

1. **Protect the branch.** Available on public repos, and on private repos with a paid GitHub plan. In **Settings > Rules > Rulesets**, create an active branch ruleset for the default branch with **Require a pull request before merging** and **Block force pushes**. Leave required approvals at 0 when working alone: people cannot approve their own pull requests.
2. **Limit who can open pull requests.** In **Settings > General**, set the **Pull requests** option to **Collaborators only**. This matters most for public repos.

On a private repo without a paid plan, skip the first and note that in the Setup table. Agents then hold to the same rule themselves: change `main` only through pull requests the user merges.

## 3. Create a token (private repos only)

On GitHub: **Settings > Developer settings > Personal access tokens > Fine-grained tokens > Generate new token**. Choose **Only select repositories** and pick only this repo. Under repository permissions, set **Contents** to **Read-only**. Record the expiry date, never the token itself, in the Setup table.

The user must never paste the token into the chat, a script or the repo. The loader asks for it in the next step and keeps it in the iOS Keychain.

## 4. Install the loader

Have the user do this on the phone:

1. Install Scriptable from the App Store, if it is not there yet.
2. Open `bootloader/loader.js` in the new repo on GitHub and copy the whole file.
3. In Scriptable, tap **+**, paste, and name the script, for example "Widget Loader".
4. Run it. For a private repo, paste the token when asked.
5. Choose **Open**, or a preview size to see the widget.

Once the user confirms that it appears, record the step. For `Loader commit`, use the output of `git log -1 --format=%h -- bootloader/loader.js`.

## 5. Add widgets to the Home Screen

One loader script serves every widget. For each one:

1. Touch and hold the Home Screen, add a **Scriptable** widget, and choose a size.
2. Touch and hold the new widget and choose **Edit Widget**.
3. Set **Script** to the loader and **When Interacting** to **Run Script**.
4. Set **Parameter** to say which widget to show:

| Parameter | Shows |
| --- | --- |
| empty | `DEFAULT_WIDGET` from the loader |
| `travel-itinerary` | `widgets/travel-itinerary/` in this repo |
| `travel-itinerary@pr-12` | The same widget from pull request 12, with a refresh button |
| `travel-itinerary@some-branch` | The same widget from another branch |
| `owner/repo/widgets/travel-itinerary` | A widget folder in another repo. Only for repos the user trusts: its code can read every key saved in Scriptable |

As an alternative for several repos, keep one copy of the loader per repo, each with its own `DEFAULT_REPO`.

Once the user confirms it shows, record the step. Setup is then finished. Continue with `.agents/core/workflows/build-widget.md`.

## If something goes wrong

Running the loader inside Scriptable shows the error, and its log shows failed downloads.

| Symptom | Likely cause |
| --- | --- |
| `GitHub returned 404` | `DEFAULT_REPO` still says `OWNER/REPO`, the Parameter is misspelled, the change is not on that branch, or the repo is private and no token is saved |
| `GitHub returned 401` | The token expired or was pasted incompletely. Run the loader in the app and paste a new one |
| `GitHub returned 403` | The token lacks read access to Contents, or GitHub is limiting requests |
| "Tap to finish setup" | The widget needs a key. Tap it and answer the prompt |
| Sample data instead of the user's own | There is no `data.json` on the branch being followed |
| Buttons missing or not responding | They need Scriptable 1.8 and iOS 17 or later, and **When Interacting** set to **Run Script** |
| Correct in the app, old on the Home Screen | iOS has not refreshed the widget yet. It picks the moment itself |
| Update missing in the app right after a push | Public files can be served from GitHub's cache for about 5 minutes |
