// Travel itinerary. Widget: what is next, with a live countdown. App: the whole trip.
// The loader (bootloader/loader.js) provides `host`; see .agents/core/workflows/build-widget.md.

const REFRESH_MINUTES = 30;
const BROWSE_MINUTES = 10; // after browsing ahead, return to the next item
const SYMBOLS = {
  flight: "airplane",
  train: "tram.fill",
  car: "car.fill",
  hotel: "bed.double.fill",
  food: "fork.knife",
  activity: "ticket.fill",
};
const BACKGROUND = Color.dynamic(new Color("#ffffff"), new Color("#1c1c1e"));
const PRIMARY = Color.dynamic(new Color("#1c1c1e"), new Color("#ffffff"));
const SECONDARY = Color.dynamic(new Color("#6c6c70"), new Color("#aeaeb2"));
const ACCENT = Color.dynamic(new Color("#0a63c9"), new Color("#64a8ff"));

const now = new Date();
const minutesFrom = (date, minutes) => new Date(date.getTime() + minutes * 60000);
const startOf = (item) => new Date(item.start);
const endOf = (item) => new Date(item.end ?? item.start);

const trip = await host.readData();
trip.items.sort((a, b) => startOf(a) - startOf(b));

if (host.isApp) await showApp();
else await host.show(buildWidget());

async function showApp() {
  const view = new WebView();
  await view.loadFile(`${host.dir}/app.html`);
  await view.evaluateJavaScript(`render(${JSON.stringify(trip)}); 0`);
  await view.present(true);
}

function buildWidget() {
  const upcoming = trip.items.filter((item) => endOf(item) > now);
  const widget = new ListWidget();
  let refreshAt = minutesFrom(now, REFRESH_MINUTES);

  if (host.family?.startsWith("accessory")) {
    buildLockScreen(widget, upcoming[0]);
  } else {
    const { offset, until } = browse(upcoming.length);
    if (until && until < refreshAt) refreshAt = until;
    buildHomeScreen(widget, upcoming, offset);
  }

  // Earliest refresh, not a promise: iOS picks the moment.
  if (upcoming.length) {
    const change = isInProgress(upcoming[0]) ? endOf(upcoming[0]) : startOf(upcoming[0]);
    if (change < refreshAt) refreshAt = change;
  }
  widget.refreshAfterDate = refreshAt;
  return widget;
}

// Button ids name the item to show ("show-2"), so handling one twice does no harm.
function browse(count) {
  const action = args.widgetAction?.id;
  if (action?.startsWith("show-")) {
    host.writeState({ offset: Number(action.slice(5)), until: minutesFrom(now, BROWSE_MINUTES).getTime() });
  }
  const { offset = 0, until = 0 } = host.readState();
  if (offset < 1 || offset >= count || until <= now.getTime()) return { offset: 0 };
  return { offset, until: new Date(until) };
}

function isInProgress(item) {
  return startOf(item) <= now;
}

// Clock times are read from the text of the timestamp, so they stay local to the place, not the phone.
function clock(iso) {
  return iso.slice(11, 16);
}

function day(iso) {
  const [year, month, date] = iso.slice(0, 10).split("-").map(Number);
  const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date(Date.UTC(year, month - 1, date)).getUTCDay()];
  return `${weekday} ${date}`;
}

function when(item) {
  return `${day(item.start)} ${clock(item.start)}`;
}

function addLine(parent, text, font, color = PRIMARY) {
  const line = parent.addText(text);
  line.font = font;
  line.textColor = color;
  line.lineLimit = 1;
  line.minimumScaleFactor = 0.8;
  return line;
}

function addIcon(parent, item, size, color = ACCENT) {
  const symbol = SFSymbol.named(SYMBOLS[item.type] ?? "mappin") ?? SFSymbol.named("mappin");
  const icon = parent.addImage(symbol.image);
  icon.imageSize = new Size(size, size);
  icon.tintColor = color;
}

// iOS keeps this text ticking between refreshes.
function addCountdown(parent, item, font, color) {
  const row = parent.addStack();
  row.spacing = 4;
  addLine(row, isInProgress(item) ? "Ends in" : "In", font, color);
  const date = row.addDate(isInProgress(item) ? endOf(item) : startOf(item));
  date.applyRelativeStyle();
  date.font = font;
  date.textColor = color;
  date.lineLimit = 1;
  date.minimumScaleFactor = 0.7;
}

function addMain(parent, item) {
  const title = parent.addStack();
  title.centerAlignContent();
  title.spacing = 6;
  addIcon(title, item, 18);
  addLine(title, item.title, Font.semiboldSystemFont(16));
  parent.addSpacer(2);
  const details = [when(item), item.place].filter(Boolean).join(" · ");
  addLine(parent, details, Font.systemFont(12), SECONDARY);
  if (item.detail) addLine(parent, item.detail, Font.systemFont(12), SECONDARY);
  addCountdown(parent, item, Font.mediumSystemFont(12), ACCENT);
}

function addRow(parent, item) {
  const row = parent.addStack();
  row.centerAlignContent();
  row.spacing = 6;
  addIcon(row, item, 12, SECONDARY);
  addLine(row, item.title, Font.systemFont(12));
  row.addSpacer();
  addLine(row, when(item), Font.systemFont(12), SECONDARY);
}

function addHeader(widget, offset, count, family) {
  const header = widget.addStack();
  header.centerAlignContent();
  header.spacing = 6;
  addLine(header, trip.title, Font.semiboldSystemFont(11), SECONDARY);
  header.addSpacer();
  // Buttons need Scriptable 1.8 and iOS 17. Small widgets have no room for them.
  if (family === "small" || typeof header.addButton !== "function") return;
  if (offset > 0) header.addButton("‹", { id: `show-${offset - 1}` });
  if (offset < count - 1) header.addButton("›", { id: `show-${offset + 1}` });
  if (family !== "medium") header.addRefreshButton("↻");
}

function buildHomeScreen(widget, upcoming, offset) {
  const laterCount = { small: 0, medium: 1 }[host.family] ?? 7;
  widget.backgroundColor = BACKGROUND;
  addHeader(widget, offset, upcoming.length, host.family);
  widget.addSpacer(6);
  if (!upcoming.length) {
    addLine(widget, "Trip complete", Font.semiboldSystemFont(16));
  } else {
    addMain(widget, upcoming[offset]);
    for (const item of upcoming.slice(offset + 1, offset + 1 + laterCount)) {
      widget.addSpacer(6);
      addRow(widget, item);
    }
  }
  widget.addSpacer();
}

function buildLockScreen(widget, next) {
  const white = Color.white();
  if (!next) {
    addLine(widget, host.family === "accessoryCircular" ? "Done" : "Trip complete", Font.systemFont(12), white);
  } else if (host.family === "accessoryInline") {
    addLine(widget, `${clock(next.start)} ${next.title}`, Font.systemFont(12), white);
  } else if (host.family === "accessoryCircular") {
    addIcon(widget, next, 16, white);
    addLine(widget, clock(next.start), Font.semiboldSystemFont(12), white);
  } else {
    addLine(widget, next.title, Font.semiboldSystemFont(14), white);
    addLine(widget, when(next), Font.systemFont(12), white);
    addCountdown(widget, next, Font.systemFont(12), white);
  }
}
