# Setup

Guide the user from the template to a working widget on their phone. Give one step at a time and wait for confirmation of each step only they can do. Skip steps already done.

The user needs an iPhone, a GitHub account, and [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) (free).

## 1. Copy the template

The user does this in a browser:

1. Open <https://github.com/mehdidotesk73/custom-iphone-widgets>.
2. Choose **Use this template > Create a new repository**. If the button is missing, the template setting is off in that repo; use GitHub's **Import a repository** page instead.
3. Pick the visibility:
   - **Private** if any widget will show personal data, such as a real itinerary. The phone then needs a token (step 4).
   - **Public** if everything can be seen by anyone. No token needed.

Do not fork: a fork of a public repo cannot be private.

Then continue in a session opened on the new repo.

## 2. Prepare the copy (agent)

1. Set `REPO` to the new `owner/name` in both `loader/bootloader.js` and `loader/set-token.js`.
2. Delete `SUGGESTION_BOX.md`. Only the template keeps one.
3. Replace `README.md` with a short description of the user's project.
4. In `agents/custom/state.md`, set `Role: clone` and set `Last pattern review` to today.
5. Follow "Find the starting commit" in `agents/core/skills/update-from-template/SKILL.md`. Record the commit it prints, and today as `Last template sync`.
6. Ask what the first widget should show and fill in `agents/custom/project.md`.
7. Commit, and get the commit onto `main`, the branch the loader follows. If you can only push to another branch, ask the user to merge it.

## 3. Install the loader

Have the user do this on the phone:

1. Open `loader/bootloader.js` in the new repo on GitHub and copy the whole file.
2. In Scriptable, tap **+**, paste, and name the script, for example "Widget Loader".

## 4. Add a token (private repos only)

1. On GitHub: **Settings > Developer settings > Personal access tokens > Fine-grained tokens > Generate new token**.
2. Choose **Only select repositories** and pick only this repo. Under repository permissions, set **Contents** to **Read-only**. Note the expiry date.
3. In Scriptable, create a second script from `loader/set-token.js`, run it, and paste the token into its prompt. It is stored in the iOS Keychain.

The user must never paste the token into the chat, a script or the repo.

## 5. Check it, then add it to the Home Screen

1. Run the loader inside Scriptable. A medium preview of the sample itinerary should appear.
2. Touch and hold the Home Screen, add a **Scriptable** widget, and choose a size.
3. Touch and hold the new widget, choose **Edit Widget**, and set **Script** to the loader. Leave **Parameter** empty for the default widget, or enter another folder name from `widgets/`.

Once the user confirms it shows, continue with `agents/core/workflows/build-widget.md`.

## If something goes wrong

Running the loader inside Scriptable shows the error, and its log shows failed downloads.

| Symptom | Likely cause |
| --- | --- |
| `GitHub returned 404` | `REPO` still says `OWNER/REPO`, the change is not on the branch being followed, the widget name is misspelled, or the repo is private and no token is saved |
| `GitHub returned 401` | The token expired or was pasted incompletely. Create a new one and run `set-token.js` again |
| `GitHub returned 403` | The token lacks read access to Contents |
| Correct in the app, old on the Home Screen | iOS has not refreshed the widget yet. It picks the moment itself |
| Update missing in the app right after a push | Public files can be served from GitHub's cache for about 5 minutes |
