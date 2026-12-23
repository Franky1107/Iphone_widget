// from parts.js, as it is
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
    round: (icon, label, action, args, o) => Button({ action, args, hidden: o?.hidden }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o, hidden: undefined })),
    tile: (name, o = {}) => Icon(name, { font: 20, color: accent, width: 36, height: 36, background: well, cornerRadius: 12, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    chip: (value, font = 15, o = {}) => t(value, font, "bold", { color: ground, background: accent, cornerRadius: 10, height: 36, padding: { horizontal: 8 }, ...o }),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

// from start.js, as they are
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));

const NAME = "Sourav";
// The person's public Pinterest board "post"; the www address is the backup
const BOARD = "https://in.pinterest.com/souravmallick90/post/";
const FEED = "https://in.pinterest.com/souravmallick90/post.rss";
const BACKUP = "https://www.pinterest.com/souravmallick90/post.rss";
// How far each sideways pin is turned, by image id. New pins are added to this list by hand or by a GitHub job
const TURNS = "https://raw.githubusercontent.com/Franky1107/Iphone_widget/main/daily-board/rotations.json";
const KNOWN = { cb807b284c81594247c5e5a64f5082e0: -90 };   // used until the list has loaded
const idOf = url => (String(url).match(/([0-9a-f]{32})\.jpg/) || [])[1];
// In the list: 90 or -90 is a sideways pin, "landscape" one that was saved wide, 0 any other
const isWide = v => v === "landscape" || Math.abs(v) === 90;
const SLOT_MS = 15 * 60000;  // the background moves to the next pin every 15 minutes
const MAX_PINS = 8;          // shortcut: only the 8 newest pins of each shape rotate, to stay in the widget's memory; raise if iOS keeps it alive with more
const IMG = /src=(?:"|&quot;)(https:\/\/i\.pinimg\.com\/[^"&\s]+)/;
const PIN_PAGE = /^https:\/\/([a-z]+\.)?pinterest\.com\/[^\s<>"]*$/;   // a tap opens only Pinterest addresses from the feed
// Quotes for the small and medium quote box: up to 4 lines there
const QUOTES = [
  ["Simplicity is prerequisite for reliability.", "Edsger Dijkstra"],
  ["Make it work, make it right, make it fast.", "Kent Beck"],
  ["Knowledge is power.", "Francis Bacon"],
  ["Real artists ship.", "Steve Jobs"],
  ["Now is better than never.", "The Zen of Python"],
  ["Diligence is the mother of good luck.", "Benjamin Franklin"],
  ["Well done is better than well said.", "Benjamin Franklin"],
  ["Talk is cheap. Show me the code.", "Linus Torvalds"],
  ["Fall seven times, stand up eight.", "Japanese proverb"],
  ["Lost time is never found again.", "Benjamin Franklin"],
  ["Stay hungry. Stay foolish.", "Steve Jobs"],
  ["Simple is better than complex.", "The Zen of Python"],
  ["Fortune favors the bold.", "Latin proverb"],
  ["Well begun is half done.", "Greek proverb"],
];
// Big quotes go in the large sizes, which have room for them
const BIG = [
  ["The only way to do great work is to love what you do.", "Steve Jobs"],
  ["Programs must be written for people to read, and only incidentally for machines to execute.", "Abelson and Sussman"],
  ["Any fool can write code that a computer can understand. Good programmers write code that humans can understand.", "Martin Fowler"],
  ["We are what we repeatedly do. Excellence, then, is not an act, but a habit.", "Will Durant"],
  ["It is not that we have a short time to live, but that we waste a lot of it.", "Seneca"],
  ["The impediment to action advances action. What stands in the way becomes the way.", "Marcus Aurelius"],
  ["Waste no more time arguing about what a good man should be. Be one.", "Marcus Aurelius"],
  ["If I have seen further it is by standing on the shoulders of Giants.", "Isaac Newton"],
  ["Genius is one percent inspiration and ninety-nine percent perspiration.", "Thomas Edison"],
  ["Premature optimization is the root of all evil.", "Donald Knuth"],
  ["Simplicity is prerequisite for reliability.", "Edsger Dijkstra"],
  ["Make it work, make it right, make it fast.", "Kent Beck"],
  ["The unexamined life is not worth living.", "Socrates"],
  ["Diligence is the mother of good luck.", "Benjamin Franklin"],
];
// QUOTE_SHIFT moves every day one quote on (asked: "change the quote")
const QUOTE_SHIFT = 1;
// 4 quotes a day: a new one at 12 AM, 6 AM, 12 PM and 6 PM, in the phone's time zone
const SLOTS = 4, SLOT_HOURS = 24 / SLOTS;
const quoteSlot = (day, hour) => day * SLOTS + Math.floor(hour / SLOT_HOURS);
const pick = (list, day) => list[(((day + QUOTE_SHIFT) % list.length) + list.length) % list.length];
// Same hours as the Scriptable widget: before 12 morning, before 18 afternoon, else evening
const PARTS = [
  { name: "Morning", greet: "Good morning", emoji: "☀️", icon: "sun-horizon", ground: "#3A2E5C", well: "#4A3D70", accent: "#FFC66D" },
  { name: "Afternoon", greet: "Good afternoon", emoji: "🌤️", icon: "sun", ground: "#1F4E8C", well: "#2B5E9E", accent: "#FFD98A" },
  { name: "Evening", greet: "Good evening", emoji: "🌙", icon: "moon-stars", ground: "#1E1E2E", well: "#2E2E44", accent: "#CBA6F7" },
];
// The shade over the pins: 1 deep tint and its lighter box color for each pin, all dark enough for white words
const TINTS = [
  ["#2D1B4E", "#3E2A66"],   // violet
  ["#0F3B57", "#1C4F70"],   // ocean blue
  ["#3D1F2B", "#55303F"],   // wine
  ["#1F3A2B", "#2E5040"],   // forest
  ["#3A2A12", "#52401F"],   // amber brown
  ["#1B2540", "#2A3659"],   // midnight
  ["#40213A", "#5A3352"],   // plum
  ["#12343A", "#1F4B52"],   // dark teal
];
const hourIn = (now, zone) => +formatOf("en-US", { timeZone: zone, hour: "numeric", hourCycle: "h23" }).format(new Date(now)) % 24;
const partIndex = h => (h < 12 ? 0 : h < 18 ? 1 : 2);
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
// which pin shows: the 15-minute slot, moved on by the taps on Next
const pinIndex = (now, skip, n) => (Math.floor(now / SLOT_MS) + (skip | 0)) % n;

widget = {
  layout: 2,
  initialState: { pins: [], links: [], skip: 0, turns: KNOWN },
  refreshMinutes: 60,
  async load(ctx) {
    const list = fetch(TURNS).then(x => (x.ok ? x.json() : null)).catch(() => null);   // no list: keep the last one
    let r = await fetch(FEED).catch(() => null);
    if (!r || !r.ok) r = await fetch(BACKUP);
    if (!r.ok) throw new Error("HTTP " + r.status + " for Pinterest board feed: " + (await r.text()).slice(0, 200));
    const xml = await r.text();
    // each <item> holds the pin's page in <link> and its picture as <img src="https://i.pinimg.com/236x/...">
    const seen = new Set(), items = [];
    for (const s of xml.split(/<item[\s>]/).slice(1)) {
      const img = (s.match(IMG) || [])[1], link = ((s.match(/<link>\s*([^<\s]+)\s*<\/link>/) || [])[1] || "").replace(/&amp;/g, "&");
      if (img && !seen.has(img)) { seen.add(img); items.push({ at: Date.parse((s.match(/<pubDate>([^<]+)/) || [])[1]) || 0, img: img.replace(/\/\d+x\//, "/736x/"), link: PIN_PAGE.test(link) ? link : BOARD }); }
    }
    if (!items.length) throw new Error("No pins in the Pinterest board feed");   // the last pins stay
    const turns = (await list) ?? ctx.state.turns ?? KNOWN, wide = x => isWide(turns[idOf(x.img)]);
    items.sort((a, b) => b.at - a.at);   // the feed is not in date order
    // the newest of each shape, so that new tall pins never push out the landscape ones that medium needs
    const kept = items.filter(x => items.filter(y => wide(y) === wide(x)).indexOf(x) < MAX_PINS);
    ctx.state.pins = kept.map(x => x.img);
    ctx.state.links = kept.map(x => x.link);
    ctx.state.turns = Object.fromEntries(kept.filter(wide).map(x => [idOf(x.img), turns[idOf(x.img)]]));
  },
  actions: {
    // Next only moves to the following saved pin, with no fetch: on the Home Screen a tap that loads from the web opened the app instead
    next(ctx) {
      ctx.state.skip = (ctx.state.skip | 0) + 1;
    },
  },
  // 1 picture for each 15-minute slot, 3 hours ahead; a reload every hour renews them
  timeline(ctx) {
    const first = (Math.floor(ctx.now / SLOT_MS) + 1) * SLOT_MS;
    return Array.from({ length: 12 }, (_, i) => ({ at: first + i * SLOT_MS + 1000, state: {} }));
  },
  render(ctx) {
    const f = ctx.family, zone = ctx.timeZone, today = dayOf(ctx.now, zone), hour = hourIn(ctx.now, zone), pi = partIndex(hour), p = PARTS[pi];
    const turns = ctx.state.turns ?? KNOWN, every = (Array.isArray(ctx.state.pins) ? ctx.state.pins : []).map((img, i) => ({ img, link: (ctx.state.links ?? [])[i], turn: turns[idOf(img)] }));
    // medium shows the landscape pins, small the others, the larger sizes the newest of both; with none of a shape, all
    const own = f === "medium" ? every.filter(x => isWide(x.turn)) : f === "small" ? every.filter(x => !isWide(x.turn)) : [];
    const pins = own.length ? own : every.slice(0, MAX_PINS);
    const at = pins.length ? pinIndex(ctx.now, ctx.state.skip, pins.length) : -1;
    // each pin has its own tint, which changes with the pin; with no pin the sky of the hour stays
    const [ground, well] = at >= 0 ? TINTS[at % TINTS.length] : [p.ground, p.well];
    const S = system({ ground, well, ink: "#FFFFFF", gray: "#FFFFFFB3", muted: "#FFFFFFA6", accent: p.accent });
    const { t, second, box, hero, round, root } = S;
    const { padding: _p, ...look } = root;
    const pin = at >= 0 ? pins[at].img : null;
    const open = at >= 0 && typeof pins[at].link === "string" && PIN_PAGE.test(pins[at].link) ? pins[at].link : BOARD;
    const slot = quoteSlot(today, hour), [quote] = pick(QUOTES, slot), [big, bigWho] = pick(BIG, slot);
    const weekday = sayDay(today, ctx.locale, { weekday: "long" });
    const greeting = (font, o) => t(p.emoji + " " + p.greet + ", " + NAME, font, "semibold", { ...LEFT, ...o });
    const col = { align: "leading", spacing: 0, padding: 20, ...FULL }, gap = n => Spacer({ minLength: n });
    // Next: a solid round button, so that its whole circle takes the tap, not only the thin arrow lines
    const d = f === "medium" ? 32 : 36;   // medium: smaller, so it clears the quote box below it
    const next = VStack({ padding: 12 }, round("arrow-right", "Next pin", "next", undefined, { color: S.ink, weight: "bold", width: d, height: d, background: S.well, clip: "circle", hidden: pins.length < 2 }));
    const wide = f !== "small";
    const shade = { linear: [ground + "E6", ground + "33"], from: wide ? "leading" : "top", to: wide ? "trailing" : "bottom" };
    // small: the pin fills the whole widget; medium and up: the pin takes the middle 70% of the width,
    // with its blurred copy as a 15% border at the left and the right
    // a landscape pin fills every size edge to edge; one that was saved sideways is turned upright first
    const turn = pin ? pins[at].turn : 0, W = ctx.width, H = ctx.height;
    const full = () => (turn === "landscape" ? Image(pin, { mode: "fill", width: W, height: H, label: "Pinterest pin" })
      : Image(pin, { mode: "fill", width: H, height: W, rotation: turn, margin: { horizontal: (W - H) / 2, vertical: (H - W) / 2 }, label: "Pinterest pin" }));
    const frame = (...kids) => ZStack({ ...look, design: "rounded", fullBleed: true, padding: 0, align: "topTrailing" },
      pin && !isWide(turn) && f !== "small" ? Image(pin, { mode: "fill", width: ctx.width, height: ctx.height, blur: 16, scale: 1.2, label: "Pinterest pin, blurred backdrop" }) : null,
      pin ? (isWide(turn) ? full() : f === "small" ? Image(pin, { mode: "fill", width: ctx.width, height: ctx.height, label: "Pinterest pin" })
        : ZStack({ width: ctx.width, height: ctx.height, align: "center" }, Image(pin, { mode: "fill", width: Math.round(ctx.width * 0.7), height: ctx.height, label: "Pinterest pin" }))) : null,
      pin ? Rectangle({ fill: shade, width: ctx.width, height: ctx.height }) : null,
      ...kids);
    // the date carries the tap: it opens the pin on show in the Pinterest app
    const go = (content, o = {}) => Link(open, HStack({ spacing: 6, align: "center", minHeight: 32, ...o }, content,
      Icon("arrow-square-out", { font: 17, color: S.gray, label: "Open in Pinterest" })));
    // the quote box of the sketch: the day's quote fills it; a little see-through, so the pin shows around the words
    const glass = well + "D9";
    const quoteCard = (font, margin) => box({ ...LEFT, maxHeight: "infinity", frameAlign: "topLeading", padding: { horizontal: 12, vertical: 10 }, margin, background: glass },
      t(quote, font, "semibold", { lineLimit: 4, ...LEFT }));

    if (f === "small") return frame(VStack(col,
      go(t(sayDay(today, ctx.locale), 20, "bold", { minScale: 0.7, accentable: true }), LEFT),
      Spacer({ minLength: 8, maxHeight: 8 }), quoteCard(13, { horizontal: -4, bottom: -4 })));

    if (f === "medium") return frame(VStack(col, greeting(15), gap(12),
      HStack({ align: "bottom", spacing: 16 },
        go(VStack({ width: 120, ...LEFT }, hero(weekday, sayDay(today, ctx.locale, { month: "short", day: "numeric" }), 34, { minScale: 0.8 }))),
        quoteCard(15, { trailing: -4, bottom: -4 }))), next);

    const head = [greeting(17, { padding: { bottom: 6 } }), go(hero(weekday, sayDay(today, ctx.locale, { month: "long", day: "numeric" }), 34, { minScale: 0.8 }))];
    const quoteBox = (margin, radius = 16) => box({ ...LEFT, spacing: 6, cornerRadius: radius, background: glass, margin: { horizontal: -4, ...margin } }, t(big, 17, "semibold", { lineLimit: 5, ...LEFT }), second(bigWho, 15, LEFT));
    const earlier = n => VStack({ align: "leading", spacing: 10, ...LEFT }, t("Earlier quotes", 15, "semibold", LEFT),
      Array.from({ length: n }, (_, i) => {
        const s = slot - i - 1, day = Math.floor(s / SLOTS), at = formatOf(ctx.locale, { hour: "numeric", timeZone: "UTC" }).format(new Date((s - day * SLOTS) * SLOT_HOURS * 3600000));
        return second(sayDay(day, ctx.locale) + ", " + at + " · " + pick(BIG, s)[0], 13, { lineLimit: 4, ...LEFT });
      }));

    if (f === "extraWide") return frame(HStack({ align: "top", spacing: 32, padding: 20, ...FULL },
      VStack({ align: "leading", spacing: 0, ...FULL }, ...head, gap(16), quoteBox({ bottom: -4 })),
      VStack({ align: "leading", spacing: 0, ...FULL, frameAlign: "topLeading", padding: { top: 40 } }, earlier(3))), next);
    if (f === "extraLarge") return frame(VStack(col, ...head, gap(16), quoteBox({}), gap(16), earlier(3)), next);
    return frame(VStack(col, ...head, gap(16), quoteBox({ bottom: -4 })), next);
  },
  extraWide: ctx => widget.render(ctx),
  leftOut: { small: ["next"] },
};
