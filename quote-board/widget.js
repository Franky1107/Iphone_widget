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
const MAX_PINS = 8;          // shortcut: only the 8 newest landscape pins rotate, to stay in the widget's memory; raise if iOS keeps it alive with more
const IMG = /src=(?:"|&quot;)(https:\/\/i\.pinimg\.com\/[^"&\s]+)/;
const PIN_PAGE = /^https:\/\/([a-z]+\.)?pinterest\.com\/[^\s<>"]*$/;   // a tap opens only Pinterest addresses from the feed
// Short quotes for small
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
// Shown from medium up only while the quote of the day has not loaded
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
// The quote of the day, free with a link back. It changes at midnight in US Central time, 11:30 AM in India
const DAILY = "https://zenquotes.io/api/today", CREDIT = "https://zenquotes.io/";
const quoteDay = now => new Date(now - 6 * 3600000).toISOString().slice(0, 10);
const pick = (list, day) => list[(((day + QUOTE_SHIFT) % list.length) + list.length) % list.length];
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const pinIndex = (now, n) => Math.floor(now / SLOT_MS) % n;   // which pin shows

widget = {
  layout: 2,
  initialState: { pins: [], links: [], turns: KNOWN, daily: null },
  refreshMinutes: 60,
  async load(ctx) {
    // asked once for each day, as the site wants; with no answer the last quote stays until the next hour
    const daily = ctx.state.daily?.day === quoteDay(ctx.now) ? null : fetch(DAILY).then(x => (x.ok ? x.json() : null)).catch(() => null);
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
    const own = items.filter(wide), kept = (own.length ? own : items).slice(0, MAX_PINS);   // with no landscape pin on the board: any pin
    const { q, a, date } = (await daily)?.[0] ?? {};
    if (q && a && a !== "zenquotes.io" && String(q).length <= 240) ctx.state.daily = { day: date ?? quoteDay(ctx.now), text: String(q).trim(), who: String(a).trim().slice(0, 60) };   // its error notes are signed "zenquotes.io", and medium holds 240 letters
    ctx.state.pins = kept.map(x => x.img);
    ctx.state.links = kept.map(x => x.link);
    ctx.state.turns = Object.fromEntries(items.filter(wide).map(x => [idOf(x.img), turns[idOf(x.img)]]));
  },
  // 1 picture for each 15-minute slot, 3 hours ahead; a reload every hour renews them
  timeline(ctx) {
    const first = (Math.floor(ctx.now / SLOT_MS) + 1) * SLOT_MS;
    return Array.from({ length: 12 }, (_, i) => ({ at: first + i * SLOT_MS + 1000, state: {} }));
  },
  render(ctx) {
    const f = ctx.family, zone = ctx.timeZone, W = ctx.width, H = ctx.height, turns = ctx.state.turns ?? KNOWN;
    const pins = Array.isArray(ctx.state.pins) ? ctx.state.pins : [], at = pins.length ? pinIndex(ctx.now, pins.length) : -1;
    const pin = at >= 0 ? pins[at] : null, turn = pin ? turns[idOf(pin)] : 0, link = (ctx.state.links ?? [])[at];
    const { t, second, root } = system({ ground: "#1B2540", ink: "#FFFFFF", gray: "#FFFFFF", accent: "#FFFFFF" });
    const { padding: _p, ...look } = root;
    // small has no room for a long quote, so it keeps the short ones
    const daily = f === "small" ? null : ctx.state.daily, [quote, who] = daily ? [daily.text, daily.who] : pick(f === "small" ? QUOTES : BIG, dayOf(ctx.now, zone));
    // the pin fills every size edge to edge; one that was saved sideways is turned upright first
    const picture = Math.abs(turn) === 90
      ? Image(pin, { mode: "fill", width: H, height: W, rotation: turn, margin: { horizontal: (W - H) / 2, vertical: (H - W) / 2 }, label: "Pinterest pin" })
      : Image(pin, { mode: "fill", width: W, height: H, label: "Pinterest pin" });
    // as large as the quote's length allows
    const size = f === "small" ? 15 : quote.length > 150 ? 13 : quote.length > 100 ? 15 : quote.length > 80 ? 17 : quote.length > 50 ? 20 : 28;
    // no box and no tint: 2 dark shadows around the words, one in the other, keep them readable on bright pins
    const shadow = { color: "#000000", radius: 4, x: 0, y: 0 };
    // a tap on the quote opens the pin on show in the Pinterest app
    const words = VStack({ align: "leading", spacing: 0, ...LEFT, shadow }, VStack({ align: "leading", spacing: daily ? 0 : 4, ...LEFT, shadow },
      Link(typeof link === "string" && PIN_PAGE.test(link) ? link : BOARD, t(quote, size, "semibold", { lineLimit: 8, lineGap: size > 15 ? 3 : 0, accentable: true, minHeight: 32, ...LEFT })),
      daily ? Link(CREDIT, HStack({ spacing: 8, height: 32, ...LEFT }, second(who, 15, { minScale: 0.7, ...LEFT }), second("ZenQuotes", 13))) : second(who, f === "small" ? 13 : 15, LEFT)));
    return ZStack({ ...look, design: "rounded", fullBleed: true, padding: 0, align: "bottomLeading" },
      pin ? ZStack({ width: W, height: H, align: "center" }, picture) : null,
      VStack({ align: "leading", spacing: 0, padding: { top: 16, horizontal: 20, bottom: daily ? 12 : 20 }, ...FULL, frameAlign: "bottomLeading" }, words));
  },
  extraWide: ctx => widget.render(ctx),
};
