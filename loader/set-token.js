// Private repos only. Run once in Scriptable to save a read-only GitHub token in the iOS Keychain.
// Run again to replace an expired token. Never write the token into this file.
const REPO = "OWNER/REPO"; // must match REPO in the loader

const prompt = new Alert();
prompt.title = "GitHub token";
prompt.message = `Fine-grained token with read-only Contents access to ${REPO}`;
prompt.addSecureTextField("github_pat_...");
prompt.addAction("Save");
prompt.addCancelAction("Cancel");
if ((await prompt.presentAlert()) === 0) {
  const token = prompt.textFieldValue(0).trim();
  if (token) Keychain.set(`github_token:${REPO}`, token);
}
Script.complete();
