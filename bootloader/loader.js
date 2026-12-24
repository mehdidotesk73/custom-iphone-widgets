// Universal widget loader for Scriptable. Paste into one Scriptable script; widgets then update from GitHub.
//
// A widget's Parameter (long-press > Edit Widget) selects what to show:
//   travel-itinerary                     widgets/travel-itinerary in DEFAULT_REPO
//   travel-itinerary@pr-12               the same, from pull request 12, with a refresh button
//   travel-itinerary@my-branch           the same, from another branch
//   owner/repo/widgets/travel-itinerary  a widget folder in another repo (also accepts @pr-12 and @branch)
const DEFAULT_REPO = "OWNER/REPO";
const DEFAULT_WIDGET = "travel-itinerary"; // used when Parameter is empty or the script is run directly

const query = args.queryParameters ?? {};
const source = parseSource(args.widgetParameter || query.widget || DEFAULT_WIDGET);
const fm = FileManager.local();
const homeDir = fm.joinPath(fm.documentsDirectory(), `widgets/${source.key}`); // separate for every source
const filesDir = fm.joinPath(homeDir, "files");
const stateFile = fm.joinPath(homeDir, "state.json");
const actionFile = fm.joinPath(homeDir, "last-action");
const tokenKey = `github_token:${source.repo}`;
const fetched = {};
let offline = false;
let preview = null; // widget size being previewed in the app

function parseSource(text) {
  const [location, branch = "main"] = String(text).trim().split("@");
  const parts = location.split("/");
  const valid = [...parts, ...branch.split("/")].every((part) => /^[\w.-]+$/.test(part) && !/^\.+$/.test(part));
  if (!valid || parts.length === 2) throw new Error(`"${text}" is not a widget. Use name, name@pr-12, name@branch or owner/repo/folder`);
  const local = parts.length === 1;
  const repo = local ? DEFAULT_REPO : parts.slice(0, 2).join("/");
  const path = local ? `widgets/${location.toLowerCase()}` : parts.slice(2).join("/");
  const pr = branch.match(/^pr-(\d+)$/i)?.[1];
  const ref = pr ? `refs/pull/${pr}/head` : `refs/heads/${branch}`; // GitHub keeps a ref for every pull request
  const id = `${repo}/${path}@${ref}`;
  let hash = 0x811c9dc5; // FNV-1a
  for (const char of id) hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193) >>> 0;
  return { repo, path, ref, pr, id, param: `${local ? location.toLowerCase() : location}@${branch}`, key: `${path.split("/").pop()}-${hash.toString(16)}` };
}

// ---- Files ----

async function download(name, binary = false) {
  if (offline) throw new Error(`Offline: ${name} was not downloaded`);
  const path = `${source.path}/${name}`;
  const token = Keychain.contains(tokenKey) ? Keychain.get(tokenKey) : null;
  // Raw files can be 5 minutes old. The API is fresher but limits requests without a token, so only previews use it then.
  const useApi = token || source.pr;
  const request = new Request(useApi
    ? `https://api.github.com/repos/${source.repo}/contents/${path}?ref=${encodeURIComponent(source.ref)}&t=${Date.now()}`
    : `https://raw.githubusercontent.com/${source.repo}/${source.ref}/${path}`);
  if (useApi) request.headers = { Accept: "application/vnd.github.raw+json", ...(token && { Authorization: `Bearer ${token}` }) };
  request.timeoutInterval = 10;
  let body;
  try {
    body = binary ? await request.load() : await request.loadString();
  } catch (error) {
    offline = true; // do not wait for a timeout on every remaining file
    throw error;
  }
  const status = request.response.statusCode;
  if (status !== 200) throw Object.assign(new Error(`GitHub returned ${status} for ${path} (${source.repo}, ${source.ref})`), { status });
  return body;
}

const savedPath = (name) => fm.joinPath(filesDir, name);
const isSaved = (name) => fm.fileExists(savedPath(name));

function prepareFolder(file) {
  fm.createDirectory(file.slice(0, file.lastIndexOf("/")), true);
  return file;
}

async function readSaved(name) {
  if (!isSaved(name)) throw new Error(`No saved copy of ${name}`);
  return fm.readString(savedPath(name));
}

async function readLatest(name) {
  try {
    return (fetched[name] = await download(name));
  } catch (error) {
    if (!isSaved(name)) throw error;
    logError(`${error}. Using the saved copy.`);
    return readSaved(name);
  }
}

// Called only after a clean run, so the saved copy is always the last version that worked.
function saveFetched() {
  for (const name in fetched) fm.writeString(prepareFolder(savedPath(name)), fetched[name]);
}

// Assets are for the app view only. Widgets have little memory, so they never load them.
async function saveAssets(names) {
  await Promise.all(names.map(async (name) => {
    try {
      const data = await download(name, true);
      fm.write(prepareFolder(savedPath(name)), data);
    } catch (error) {
      if (!isSaved(name)) throw error;
      logError(`${error}. Using the saved copy.`);
    }
  }));
}

// ---- Prompts, app only ----

async function askSecret(title, message, key) {
  const alert = new Alert();
  alert.title = title;
  alert.message = message;
  alert.addSecureTextField("Paste here");
  alert.addAction("Save");
  alert.addCancelAction("Cancel");
  const choice = await alert.presentAlert();
  const value = choice === 0 ? alert.textFieldValue(0).trim() : "";
  if (value) Keychain.set(key, value);
  return Boolean(value);
}

// Any web page can open a scriptable:// link, so unfamiliar code needs a yes first.
// That includes pull requests, which strangers can open on a public repo.
async function confirmSource() {
  if ((source.repo === DEFAULT_REPO && !source.pr) || isSaved("widget.json")) return;
  const alert = new Alert();
  alert.title = source.pr ? `Run code from pull request ${source.pr}?` : "Run code from another repo?";
  alert.message = `${source.id}\n\nIt can read everything Scriptable can, including saved keys. Continue only if you trust it.`;
  alert.addAction("Run");
  alert.addCancelAction("Cancel");
  if ((await alert.presentAlert()) !== 0) throw new Error("Cancelled");
}

async function checkAccess() {
  try {
    await download("widget.json");
  } catch (error) {
    if (![401, 403, 404].includes(error.status)) return;
    await askSecret("GitHub access", `${error.message}\n\nIf this repo is private, paste a fine-grained token with read-only Contents access. Otherwise cancel and check the name.`, tokenKey);
  }
}

async function chooseView() {
  const menu = new Alert();
  menu.title = source.param;
  const sizes = ["Small", "Medium", "Large"];
  menu.addAction("Open");
  for (const size of sizes) menu.addAction(`Preview ${size.toLowerCase()} widget`);
  menu.addCancelAction("Cancel");
  const choice = await menu.presentSheet();
  if (choice > 0) preview = sizes[choice - 1];
  return choice >= 0;
}

// ---- Running a widget ----

function appUrl() {
  const url = URLScheme.forRunningScript();
  return `${url}${url.includes("?") ? "&" : "?"}widget=${encodeURIComponent(source.param)}`;
}

async function show(widget) {
  if (!widget.url) widget.url = appUrl();
  // Previews get a button that names the pull request and loads its latest version.
  if (source.pr && !config.widgetFamily?.startsWith("accessory") && typeof widget.addRefreshButton === "function") {
    widget.addRefreshButton(`↻ PR ${source.pr}`);
  }
  if (config.runsInApp) await widget[`present${preview ?? "Medium"}`](); // widgets without an app view
  else Script.setWidget(widget);
}

function setupWidget(name) {
  const widget = new ListWidget();
  widget.addText(name).font = Font.semiboldSystemFont(14);
  widget.addText("Tap to finish setup").font = Font.systemFont(12);
  return widget;
}

async function run(read) {
  const manifest = JSON.parse(await read("widget.json"));
  const missingKeys = (manifest.requiredKeychainKeys ?? []).filter(({ key }) => !Keychain.contains(key));
  if (!config.runsInApp && missingKeys.length) return show(setupWidget(manifest.name));
  for (const { key, label } of missingKeys) {
    if (!(await askSecret(manifest.name, label, key))) throw new Error(`${manifest.name} needs: ${label}`);
  }
  if (config.runsInApp && !preview) await saveAssets(manifest.assets ?? []);

  const host = {
    dir: filesDir,
    appUrl: appUrl(),
    family: preview ? preview.toLowerCase() : config.widgetFamily ?? "medium",
    isApp: config.runsInApp && !preview,
    show,
    readText: read,
    async readData() {
      try {
        return JSON.parse(await read("data.json"));
      } catch (error) {
        if (error instanceof SyntaxError || (error.status && error.status !== 404)) throw error;
        return JSON.parse(await read("data.example.json"));
      }
    },
    readState: () => (fm.fileExists(stateFile) ? JSON.parse(fm.readString(stateFile)) : {}),
    writeState: (state) => fm.writeString(prepareFolder(stateFile), JSON.stringify(state)),
  };
  const AsyncFunction = (async () => {}).constructor;
  await new AsyncFunction("host", await read(manifest.entry))(host);
}

// iOS renders the widget again right after a button tap. Both runs use the saved copy so taps feel quick.
function isActionRun() {
  if (!isSaved("widget.json")) return false;
  if (args.widgetAction) {
    fm.writeString(prepareFolder(actionFile), String(Date.now()));
    return true;
  }
  return fm.fileExists(actionFile) && Math.abs(Date.now() - Number(fm.readString(actionFile))) < 10000;
}

if (config.runsInApp) {
  await confirmSource();
  await checkAccess();
  if (query.widget || (await chooseView())) {
    await run(readLatest); // errors are shown, not hidden, while in the app
    saveFetched();
  }
} else if (isActionRun()) {
  await run(readSaved); // no retry: an action must not run twice
} else {
  try {
    await run(readLatest);
    saveFetched();
  } catch (error) {
    if (!isSaved("widget.json")) throw error;
    logError(error);
    await run(readSaved);
  }
}
Script.complete(); // must stay last
