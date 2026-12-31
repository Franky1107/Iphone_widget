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

// The person's Google Apps Script: lists the pictures of the Drive folder "Quote Board Pins", newest first. With ?check=1 it copies new pins first
const LIST = "PASTE_THE_WEB_APP_URL_HERE";
const pictureOf = file => "https://lh3.googleusercontent.com/d/" + file + "=w800", pageOf = file => "https://drive.google.com/file/d/" + file + "/view";
// Every picture is turned -90. One that lies another way gets its turn at the end of its name in Drive: "... 90.jpg" or "... 0.jpg"
const turnOf = name => Number((String(name).match(/ (90|0)$/) || [0, -90])[1]);
const SLOT_MS = 15 * 60000;  // the background moves to the next pin every 15 minutes
const READY = 8;             // all pins take turns, but a widget holds at most 8 pictures at once: the one that shows and the next 7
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
  ["Genius is one percent inspiration and ninety-nine percent perspiration.", "Thomas Edison"],
  ["We suffer more often in imagination than in reality.", "Seneca"],
  ["Nothing in life is to be feared, it is only to be understood.", "Marie Curie"],
  ["You have a right to your actions, but never to the fruits of your actions.", "Bhagavad Gita"],
  ["Waste no more time arguing about what a good man should be. Be one.", "Marcus Aurelius"],
  ["First say to yourself what you would be, and then do what you have to do.", "Epictetus"],
  ["Chance favors only the prepared mind.", "Louis Pasteur"],
  ["The first principle is that you must not fool yourself, and you are the easiest person to fool.", "Richard Feynman"],
  ["The unexamined life is not worth living.", "Socrates"],
  ["Optimism is the faith that leads to achievement.", "Helen Keller"],
  ["Little strokes fell great oaks.", "Benjamin Franklin"],
  ["Premature optimization is the root of all evil.", "Donald Knuth"],
  ["Life is either a daring adventure or nothing.", "Helen Keller"],
  ["Difficulties strengthen the mind, as labor does the body.", "Seneca"],
  ["A foolish consistency is the hobgoblin of little minds.", "Ralph Waldo Emerson"],
  ["Our doubts are traitors, and make us lose the good we oft might win, by fearing to attempt.", "William Shakespeare"],
  ["Dripping water hollows out stone, not through force but through persistence.", "Ovid"],
  ["If the implementation is hard to explain, it's a bad idea.", "The Zen of Python"],
  ["It is not that we have a short time to live, but that we waste a lot of it.", "Seneca"],
  ["The only thing we have to fear is fear itself.", "Franklin D. Roosevelt"],
  ["We can only see a short distance ahead, but we can see plenty there that needs to be done.", "Alan Turing"],
  ["All things are ready, if our minds be so.", "William Shakespeare"],
  ["Program testing can be used to show the presence of bugs, but never to show their absence.", "Edsger Dijkstra"],
  ["I have no special talent. I am only passionately curious.", "Albert Einstein"],
  ["We know what we are, but know not what we may be.", "William Shakespeare"],
  ["Our greatest glory is not in never falling, but in rising every time we fall.", "Oliver Goldsmith"],
  ["Action may not always bring happiness, but there is no happiness without action.", "Benjamin Disraeli"],
  ["Diligence is the mother of good luck.", "Benjamin Franklin"],
  ["If I have seen further it is by standing on the shoulders of Giants.", "Isaac Newton"],
  ["A journey of a thousand miles begins with a single step.", "Lao Tzu"],
  ["Simplicity is prerequisite for reliability.", "Edsger Dijkstra"],
  ["To be great is to be misunderstood.", "Ralph Waldo Emerson"],
  ["Any fool can write code that a computer can understand. Good programmers write code that humans can understand.", "Martin Fowler"],
  ["Nothing great was ever achieved without enthusiasm.", "Ralph Waldo Emerson"],
  ["Life can only be understood backwards; but it must be lived forwards.", "Søren Kierkegaard"],
  ["Things do not change; we change.", "Henry David Thoreau"],
  ["Beware of bugs in the above code; I have only proved it correct, not tried it.", "Donald Knuth"],
  ["Errors should never pass silently.", "The Zen of Python"],
  ["The soul becomes dyed with the color of its thoughts.", "Marcus Aurelius"],
  ["The best way to predict the future is to invent it.", "Alan Kay"],
  ["It is not enough to have a good mind; the main thing is to use it well.", "René Descartes"],
  ["If you have built castles in the air, your work need not be lost; that is where they should be. Now put the foundations under them.", "Henry David Thoreau"],
  ["It is not things that disturb us, but our judgments about things.", "Epictetus"],
  ["The credit belongs to the man who is actually in the arena.", "Theodore Roosevelt"],
  ["He who has a why to live can bear almost any how.", "Friedrich Nietzsche"],
  ["They can because they think they can.", "Virgil"],
  ["Arise, awake, and stop not till the goal is reached.", "Swami Vivekananda"],
  ["A wise man will make more opportunities than he finds.", "Francis Bacon"],
  ["Adding manpower to a late software project makes it later.", "Fred Brooks"],
  ["We are what we repeatedly do. Excellence, then, is not an act, but a habit.", "Will Durant"],
  ["He who has begun has half done. Dare to be wise; begin!", "Horace"],
  ["The impediment to action advances action. What stands in the way becomes the way.", "Marcus Aurelius"],
  ["Make it work, make it right, make it fast.", "Kent Beck"],
  ["Our life is frittered away by detail. Simplify, simplify.", "Henry David Thoreau"],
  ["Simplicity does not precede complexity, but follows it.", "Alan Perlis"],
  ["What do we live for, if it is not to make life less difficult to each other?", "George Eliot"],
  ["The butterfly counts not months but moments, and has time enough.", "Rabindranath Tagore"],
  ["Programs must be written for people to read, and only incidentally for machines to execute.", "Abelson and Sussman"],
  ["Let me not pray to be sheltered from dangers, but to be fearless in facing them.", "Rabindranath Tagore"],
];
// QUOTE_SHIFT moves every day one quote on (asked: "change the quote")
const QUOTE_SHIFT = 1;
// The quote of the day, free with a link back. It changes at midnight in US Central time, 11:30 AM in India
const DAILY = "https://zenquotes.io/api/today", MORE = "https://zenquotes.io/api/quotes", CREDIT = "https://zenquotes.io/";
const quoteDay = now => new Date(now - 6 * 3600000).toISOString().slice(0, 10);
const pick = (list, day) => list[(((day + QUOTE_SHIFT) % list.length) + list.length) % list.length];
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const pinIndex = (now, skip, n) => (Math.floor(now / SLOT_MS) + (skip | 0)) % n;   // which pin shows: the 15-minute slot, moved on by the taps
// a quote that can show: medium holds 160 letters between the buttons, and the site signs its error notes "zenquotes.io"
const goodQuote = x => x?.q && x.a && x.a !== "zenquotes.io" && String(x.q).length <= 160;
const quoteOf = x => ({ text: String(x.q).trim(), who: String(x.a).trim().slice(0, 60) });

async function loadPins(ctx, url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error("HTTP " + r.status + " for the Drive list");
  const { pins } = await r.json();
  if (!Array.isArray(pins)) throw new Error("The Drive list has another shape");   // the last pins stay
  ctx.state.pins = pins.filter(x => /^[\w-]+$/.test(x?.file)).slice(0, 500).map(x => ({ file: x.file, turn: turnOf(x.pin) }));
}

widget = {
  layout: 2,
  initialState: { pins: [], daily: null, shown: null, skip: 0, quoteSkip: 0 },
  refreshMinutes: 60,
  async load(ctx) {
    // asked once for each day, as the site wants; with no answer the last quote stays until the next hour
    const get = url => fetch(url).then(x => (x.ok ? x.json() : null)).catch(() => null);
    const old = ctx.state.daily?.day !== quoteDay(ctx.now), daily = old ? get(DAILY) : null, more = old || !(await storage.get("more", [])).length ? get(MORE) : null;
    await loadPins(ctx, LIST);
    const today = (await daily)?.[0], batch = await more;
    if (goodQuote(today)) { ctx.state.daily = { day: today.date ?? quoteDay(ctx.now), ...quoteOf(today) }; ctx.state.shown = null; ctx.state.quoteSkip = 0; }   // a new day starts with its own quote
    if (Array.isArray(batch) && batch.some(goodQuote)) await storage.set("more", batch.filter(goodQuote).slice(0, 50).map(quoteOf));
  },
  actions: {
    // these two only move on among what is saved, with no fetch: on the Home Screen a tap that loads from the web opens the app instead
    async nextQuote(ctx) {
      const all = [ctx.state.daily, ...(await storage.get("more", []))], n = ctx.state.quoteSkip = (ctx.state.quoteSkip | 0) + 1;
      if (ctx.state.daily) ctx.state.shown = all[n % all.length];
    },
    nextPin(ctx) { ctx.state.skip = (ctx.state.skip | 0) + 1; },
    // copies new pins from Pinterest to Drive now. If that takes too long, the next hourly load brings them
    async checkPins(ctx) { await loadPins(ctx, LIST + "?check=1").catch(() => {}); },
  },
  // 1 picture for each 15-minute slot, 1 hour 45 minutes ahead; a reload every hour renews them
  timeline(ctx) {
    const first = (Math.floor(ctx.now / SLOT_MS) + 1) * SLOT_MS;
    return Array.from({ length: READY - 1 }, (_, i) => ({ at: first + i * SLOT_MS + 1000, state: {} }));
  },
  render(ctx) {
    const f = ctx.family, zone = ctx.timeZone, W = ctx.width, H = ctx.height;
    const pins = Array.isArray(ctx.state.pins) ? ctx.state.pins : [], at = pins.length ? pinIndex(ctx.now, ctx.state.skip, pins.length) : -1;
    const { file, turn } = pins[at] ?? {}, pin = file ? pictureOf(file) : null;
    const { t, second, root } = system({ ground: "#1B2540", ink: "#FFFFFF", gray: "#FFFFFF", accent: "#FFFFFF" });
    const { padding: _p, ...look } = root;
    // small has no room for a long quote, so it keeps the short ones
    const web = f === "small" ? null : ctx.state.shown ?? ctx.state.daily, day = dayOf(ctx.now, zone);
    const [quote, who] = web ? [web.text, web.who] : f === "small" ? pick(QUOTES, day) : pick(BIG, day + (ctx.state.quoteSkip | 0));
    // the pin fills every size edge to edge; turned upright first
    const picture = Math.abs(turn) === 90
      ? Image(pin, { mode: "fill", width: H, height: W, rotation: turn, margin: { horizontal: (W - H) / 2, vertical: (H - W) / 2 }, label: "Saved pin" })
      : Image(pin, { mode: "fill", width: W, height: H, label: "Saved pin" });
    // as large as the quote's length allows
    const size = f === "small" ? 15 : quote.length > 150 ? 13 : quote.length > 100 ? 15 : quote.length > 60 ? 17 : quote.length > 28 ? 20 : 28;
    // no box and no tint: 2 dark shadows around the words, one in the other, keep them readable on bright pins
    const shadow = { color: "#000000", radius: 4, x: 0, y: 0 };
    // a tap on the quote opens the picture on show in Drive, where it can be deleted
    // buttons with no look of their own: 0.2% black, since a fully clear fill may take no tap.
    const button = (action, label, props, ...inner) => Button({ action, label, height: 36, background: { color: "#000000", opacity: 0.002 }, ...props }, ...inner);
    const author = second(who, f === "small" ? 13 : 14, { lineLimit: f === "small" ? 1 : 2, lineGap: 0, minScale: 0.7, ...LEFT });
    const words = VStack({ align: "leading", spacing: 0, ...LEFT, shadow }, VStack({ align: "leading", spacing: f === "small" ? 0 : 6, ...LEFT, shadow },
      Link(file ? pageOf(file) : "https://drive.google.com/", t(quote, size, "semibold", { lineLimit: 8, lineGap: size > 15 ? 3 : 0, minScale: 0.8, accentable: true, minHeight: 32, ...LEFT })),
      // left: the author's name changes the quote. Right: the empty corner changes the picture
      f === "small" ? author : HStack({ spacing: 8, height: 36, align: "top", ...LEFT },
        button("nextQuote", "Next quote", { width: Math.round((W - 40) * 0.42) }, VStack({ height: 36, padding: { bottom: 4 }, ...LEFT }, author)),
        web ? Link(CREDIT, VStack({ height: 36, padding: { bottom: 4 } }, second("ZenQuotes", 13))) : null,
        button("nextPin", "Next picture", { maxWidth: "infinity", hidden: pins.length < 2 }, Rectangle({ fill: { color: "#000000", opacity: 0.002 }, maxWidth: "infinity", height: 36 })))));
    return ZStack({ ...look, design: "rounded", fullBleed: true, padding: 0, align: "bottomLeading" },
      pin ? ZStack({ width: W, height: H, align: "center" }, picture) : null,
      VStack({ align: "leading", spacing: 0, padding: { top: 12, horizontal: 20, bottom: f === "small" ? 20 : 8 }, ...FULL, frameAlign: "bottomLeading" }, words),
      // the empty top left corner looks for new pins
      f === "small" ? null : VStack({ spacing: 0, padding: 8, ...FULL, frameAlign: "topLeading" }, button("checkPins", "Look for new pins", { width: 80, height: 32 }, Rectangle({ fill: { color: "#000000", opacity: 0.002 }, width: 80, height: 32 }))));
  },
  extraWide: ctx => widget.render(ctx),
  leftOut: { small: ["nextQuote", "nextPin", "checkPins"] },   // no room there beside the quote
};
