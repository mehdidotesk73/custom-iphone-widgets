// Travel itinerary: what is next on the trip, with a live countdown.
// Runs through loader/bootloader.js, which provides loadFile(). Do not call Script.complete() here.

// To share this as one self-contained script, replace null with the contents of data.json.
const INLINE_DATA = null;
const trip = INLINE_DATA ?? JSON.parse(await loadFile("data.json"));

const REFRESH_MINUTES = 30;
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
const startOf = (item) => new Date(item.start);
const endOf = (item) => new Date(item.end ?? item.start);
const upcoming = trip.items
  .filter((item) => endOf(item) > now)
  .sort((a, b) => startOf(a) - startOf(b));
const next = upcoming[0];
const inProgress = next && startOf(next) <= now;

// Clock times are read from the text of the timestamp, so they stay local to the place, not the phone.
const clock = (iso) => iso.slice(11, 16);
function day(iso) {
  const [year, month, date] = iso.slice(0, 10).split("-").map(Number);
  const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date(Date.UTC(year, month - 1, date)).getUTCDay()];
  return `${weekday} ${date}`;
}
const when = (item) => `${day(item.start)} ${clock(item.start)}`;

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
function addCountdown(parent, font, color) {
  const row = parent.addStack();
  row.spacing = 4;
  addLine(row, inProgress ? "Ends in" : "In", font, color);
  const date = row.addDate(inProgress ? endOf(next) : startOf(next));
  date.applyRelativeStyle();
  date.font = font;
  date.textColor = color;
  date.lineLimit = 1;
  date.minimumScaleFactor = 0.7;
}

function addNext(parent) {
  const title = parent.addStack();
  title.centerAlignContent();
  title.spacing = 6;
  addIcon(title, next, 18);
  addLine(title, next.title, Font.semiboldSystemFont(16));
  parent.addSpacer(2);
  const details = [when(next), next.place].filter(Boolean).join(" · ");
  addLine(parent, details, Font.systemFont(12), SECONDARY);
  if (next.detail) addLine(parent, next.detail, Font.systemFont(12), SECONDARY);
  addCountdown(parent, Font.mediumSystemFont(12), ACCENT);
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

function buildHomeScreen(widget, laterCount) {
  widget.backgroundColor = BACKGROUND;
  addLine(widget, trip.title, Font.semiboldSystemFont(11), SECONDARY);
  widget.addSpacer(6);
  if (!next) {
    addLine(widget, "Trip complete", Font.semiboldSystemFont(16));
  } else {
    addNext(widget);
    for (const item of upcoming.slice(1, 1 + laterCount)) {
      widget.addSpacer(6);
      addRow(widget, item);
    }
  }
  widget.addSpacer();
}

function buildLockScreen(widget, family) {
  if (!next) {
    addLine(widget, family === "accessoryCircular" ? "Done" : "Trip complete", Font.systemFont(12));
  } else if (family === "accessoryInline") {
    addLine(widget, `${clock(next.start)} ${next.title}`, Font.systemFont(12));
  } else if (family === "accessoryCircular") {
    addIcon(widget, next, 16, Color.white());
    addLine(widget, clock(next.start), Font.semiboldSystemFont(12), Color.white());
  } else {
    addLine(widget, next.title, Font.semiboldSystemFont(14), Color.white());
    addLine(widget, when(next), Font.systemFont(12), Color.white());
    addCountdown(widget, Font.systemFont(12), Color.white());
  }
}

const family = config.widgetFamily ?? "medium"; // size previewed when run in the app
const widget = new ListWidget();
if (family.startsWith("accessory")) buildLockScreen(widget, family);
else buildHomeScreen(widget, { small: 0, medium: 2, large: 8, extraLarge: 8 }[family]);

if (next?.url) widget.url = next.url;

// Earliest refresh, not a promise: iOS picks the moment.
let refreshAt = new Date(now.getTime() + REFRESH_MINUTES * 60000);
if (next) {
  const change = inProgress ? endOf(next) : startOf(next);
  if (change < refreshAt) refreshAt = change;
}
widget.refreshAfterDate = refreshAt;

Script.setWidget(widget);
if (config.runsInApp) await widget.presentMedium();
