// Widget loader for Scriptable. Paste into a new Scriptable script once; after that, updates arrive from GitHub.
const REPO = "OWNER/REPO";
const DEFAULT_WIDGET = "travel-itinerary"; // folder in widgets/, or "folder@branch" to preview a branch

// A widget's Parameter field (long-press > Edit Widget) overrides the default, so one loader serves many widgets.
const [WIDGET, BRANCH = "main"] = (args.widgetParameter || DEFAULT_WIDGET).trim().split("@");
const TOKEN_KEY = `github_token:${REPO}`; // private repos only; saved by set-token.js
const TOKEN = Keychain.contains(TOKEN_KEY) ? Keychain.get(TOKEN_KEY) : null;
const fm = FileManager.local();
const cacheDir = fm.joinPath(fm.documentsDirectory(), `widget-cache/${REPO}/${BRANCH}/${WIDGET}`);
const fetched = {};

async function download(name) {
  const path = `widgets/${WIDGET}/${name}`;
  const request = new Request(TOKEN
    ? `https://api.github.com/repos/${REPO}/contents/${path}?ref=${encodeURIComponent(BRANCH)}`
    : `https://raw.githubusercontent.com/${REPO}/refs/heads/${BRANCH}/${path}`);
  if (TOKEN) request.headers = { Authorization: `Bearer ${TOKEN}`, Accept: "application/vnd.github.raw+json" };
  request.timeoutInterval = 10;
  const text = await request.loadString();
  const status = request.response.statusCode;
  if (status !== 200) throw new Error(`GitHub returned ${status} for ${path} on ${BRANCH}`);
  return text;
}

async function loadCached(name) {
  const file = fm.joinPath(cacheDir, name);
  if (!fm.fileExists(file)) throw new Error(`Could not download ${name}, and no saved copy exists yet`);
  return fm.readString(file);
}

async function loadLatest(name) {
  try {
    return (fetched[name] = await download(name));
  } catch (error) {
    logError(`${error}. Using the saved copy.`);
    return loadCached(name);
  }
}

async function run(loadFile) {
  const AsyncFunction = (async () => {}).constructor;
  await new AsyncFunction("loadFile", await loadFile("widget.js"))(loadFile);
}

try {
  await run(loadLatest);
  // Saved only after a clean run, so the cache always holds the last version that worked.
  fm.createDirectory(cacheDir, true);
  for (const name in fetched) fm.writeString(fm.joinPath(cacheDir, name), fetched[name]);
} catch (error) {
  if (config.runsInApp) throw error; // show the problem while testing in the app
  logError(error);
  await run(loadCached);
}
Script.complete(); // stops execution, so it must stay last
