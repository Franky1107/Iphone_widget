// Photo frame: the landscape pins of a public Pinterest board, a new one every hour, edge to edge, with a small next button.
const HOUR = 3600000;
const off = now => new Date(now).getTimezoneOffset() * 60000;
const slotOf = now => Math.floor((now - off(now)) / HOUR);   // local hour number: the photo changes on the hour
const startOf = (slot, now) => slot * HOUR + off(now);
const FEED = "https://in.pinterest.com/souravmallick90/landscape.rss";
const BACKUP = "https://www.pinterest.com/souravmallick90/landscape.rss";
// Which pins are landscape pictures, by image id: 90 or -90 is saved sideways and turned upright here, "landscape" was saved wide
const TURNS = "https://raw.githubusercontent.com/Franky1107/Iphone_widget/main/daily-board/rotations.json";
const isWide = v => v === "landscape" || Math.abs(v) === 90;
const NEW_PIN = -90;         // a pin that is not in the list yet: nearly all on this board lie this way. The list corrects the others
const IMG = /src=(?:"|&quot;)https:\/\/i\.pinimg\.com\/\d+x\/([0-9a-f/]+\/([0-9a-f]{32})\.jpg)/;

widget = {
  layout: 2,
  initialState: { skip: 0, photos: [] },
  refreshMinutes: 60,
  async load(ctx) {
    const list = fetch(TURNS).then(r => (r.ok ? r.json() : null)).catch(() => null);
    let r = await fetch(FEED).catch(() => null);
    if (!r || !r.ok) r = await fetch(BACKUP);
    if (!r.ok) throw new Error("HTTP " + r.status + " for Pinterest board feed");
    const xml = await r.text(), turns = await list;
    if (!turns) throw new Error("The list of landscape pins did not load");   // the last photos stay
    const photos = xml.split(/<item[\s>]/).slice(1).map(s => {
      const [, path, id] = s.match(IMG) || [];
      return { url: "https://i.pinimg.com/736x/" + path, turn: id && (turns[id] ?? NEW_PIN), at: Date.parse((s.match(/<pubDate>([^<]+)/) || [])[1]) || 0 };
    }).filter(p => isWide(p.turn)).sort((a, b) => b.at - a.at);
    if (!photos.length) throw new Error("No landscape pins in the Pinterest board feed");
    ctx.state.photos = photos;
  },
  actions: { next(ctx) { ctx.state.skip += 1; } },
  // 2 hours ahead only: each entry needs its photo downloaded in advance
  timeline(ctx) { const s = slotOf(ctx.now); return [1, 2].map(i => ({ at: startOf(s + i, ctx.now) + 1000, state: {} })); },
  extraWide: ctx => widget.render(ctx),
  render(ctx) {
    const W = ctx.width, H = ctx.height, photos = ctx.state.photos ?? [], n = photos.length;
    const { url, turn } = n ? photos[(slotOf(ctx.now) + ctx.state.skip) % n] : {};
    const photo = !url ? Icon("image", { font: 34, color: "#FFFFFFB3", label: "No landscape pins yet" })
      : Math.abs(turn) === 90 ? Image(url, { mode: "fill", media: true, width: H, height: W, rotation: turn, margin: { horizontal: (W - H) / 2, vertical: (H - W) / 2 }, label: "Photo" })
      : Image(url, { mode: "fill", media: true, width: W, height: H, label: "Photo" });
    return ZStack({ align: "topTrailing", containerBackground: "#121212", fullBleed: true, padding: 0, tint: "#FFFFFF", color: "#FFFFFF", maxWidth: "infinity", maxHeight: "infinity" },
      ZStack({ width: W, height: H, align: "center" }, photo),
      // with 1 photo there is no next one, so nothing lies over it
      n > 1 ? VStack({ padding: 14 }, Button({ action: "next" },
        Icon("arrow-right", { label: "Next photo", font: 15, weight: "bold", color: "#FFFFFFD9", width: 32, height: 32, background: "#4A4A4AB3", clip: "circle" }))) : null);
  },
};
