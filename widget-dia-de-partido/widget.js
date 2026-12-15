const M = Modifier, P = ColorProvider, { Normal, SemiBold, Bold } = FontWeight, middle = Alignment.CenterVertically;
// Levante UD: azul de fondo, grana de acento
const K = { ground: P("#123C8C", "#0A2352"), ink: P("#FFFFFF", "#FFFFFF"), soft: P("#CBD7F2", "#BCC7DE"), box: P("#0D2E6E", "#14356F"), track: P("#3D5DA6", "#2B467F"), accent: P("#C8142F", "#C62943"), onAccent: P("#FFFFFF", "#FFFFFF") };
const TEAM = "1538", FEED = "https://site.api.espn.com/apis/site/v2/sports/soccer/all/teams/1538/schedule?fixture=true";
const RADIO = "https://sintregua.es/", MATCH = "https://www.espn.com/", REFRESH = 60, PLAY = 135 * 60000;
const COMPS = { "esp.1": "LaLiga", "esp.2": "LaLiga 2", "esp.copa_del_rey": "Copa del Rey", "esp.super_cup": "Supercopa" };

// DATES AND COUNTS, from start.js, as they are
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
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
const daysFrom = (first, n) => Array.from({ length: n }, (_, i) => first + i);
const weekOf = (day, firstWeekday = 0) => daysFrom(day - (partsOf(day).weekday - firstWeekday + 7) % 7, 7);
const weekdayLabels = (locale, firstWeekday = 0, width = "narrow") => daysFrom(3 + firstWeekday, 7).map(day => sayDay(day, locale, { weekday: width }));

// SYSTEM, from start.js, as it is
const edge = ctx => (ctx.width < 150 || ctx.height < 130 ? 16 : 20);
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...(more?.maxLines > 1 && size < 20 ? { lineHeight: size * 1.3 } : {}), ...more });
const heroSize = (value, room, most = 34) => [48, 34, 28].find(s => s <= most && [...String(value)].reduce((w, c) => w + (/[a-z .,:]/.test(c) ? 0.52 : c > '⹿' ? 1 : 0.6), 0) * s <= room * 0.92) ?? 20;
const pair = (K, title, meta, size = 15, m = M, lines = 1) => Column(m, { verticalArrangement: Arrangement.spacedBy(size > 13 ? 6 : 4) }, say(title, size, FontWeight.SemiBold, K.ink, M, { maxLines: lines }), meta ? say(meta, size, FontWeight.Normal, K.soft) : null);
const fits = (room, pitch, ctx) => Math.max(1, Math.floor(room / (pitch * Math.min(ctx.fontScale, 1.2)) + (ctx.fontScale > 1 ? 0.15 : 0)));
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
// El balón, plano, en 40 x 40: el disco grana y dos gajos azules
const BALL = [[0, "M0 20a20 20 0 1 0 40 0a20 20 0 1 0-40 0"], [1, "M5.6 6.1C12.5 12 12.5 28 5.6 33.9l-2.2-2.3c5.8-5.3 5.8-17.9 0-23.2zM34.4 6.1C27.5 12 27.5 28 34.4 33.9l2.2-2.3c-5.8-5.3-5.8-17.9 0-23.2z"]];
// Lo que ocupa un texto, para elegir la forma que cabe
const est = (t, size) => [...t].reduce((w, c) => w + (/[0-9]/.test(c) ? 0.6 : /[A-ZÁÉÍÓÚÑ]/.test(c) ? 0.7 : /[ .,:·]/.test(c) ? 0.3 : 0.56), 0) * size * 1.05;
const fit = (texts, w, size = 13) => texts.find(t => est(t, size) <= w) ?? texts[texts.length - 1];

widget = {
  initialState: { matches: null, loaded: 0 },
  refreshMinutes: REFRESH,
  async load(ctx) {
    const r = await fetch(FEED);
    if (!r.ok) throw new Error("status " + r.status);
    const j = await r.json();
    if (!Array.isArray(j?.events)) throw new Error("shape");
    const list = [];
    for (const e of j.events) {
      const c = e?.competitions?.[0], at = Date.parse(e?.date), us = c?.competitors?.find(t => String(t?.team?.id) === TEAM), them = c?.competitors?.find(t => String(t?.team?.id) !== TEAM);
      if (!c || isNaN(at) || !us || !them?.team) continue;
      const url = (e.links ?? []).map(l => l?.href).find(h => typeof h === "string" && h.startsWith(MATCH)) ?? null;
      list.push({ id: String(e.id), at, timed: e.timeValid !== false, home: us.homeAway === "home", rival: String(them.team.shortDisplayName || them.team.displayName || "Rival").slice(0, 40), comp: COMPS[e.league?.slug] ?? String(e.league?.abbreviation ?? "Partido").slice(0, 20), url });
    }
    list.sort((a, b) => a.at - b.at);
    ctx.state.matches = list.slice(0, 40);
    ctx.state.loaded = ctx.now;
  },
  // El número de días baja a medianoche; el día de partido cambia al empezar y al acabar
  timeline(ctx) {
    const out = midnights(ctx.now);
    for (const m of (ctx.state.matches ?? []).filter(m => m.at + PLAY > ctx.now).slice(0, 2)) {
      if (m.at > ctx.now && m.at - ctx.now < 3 * DAY) out.push({ at: m.at + 1000, state: {} });
      if (m.at + PLAY - ctx.now < 3 * DAY) out.push({ at: m.at + PLAY + 1000, state: {} });
    }
    return out.sort((a, b) => a.at - b.at);
  },
  actions: { async refresh(ctx) { await widget.load(ctx); } },
  leftOut: { small: ["refresh"], tall: ["refresh"], wide: ["refresh"] },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.size, E = edge(ctx), now = ctx.now, zone = ctx.timeZone, inner = W - 2 * E, loc = /^es/.test(ctx.locale ?? "") ? ctx.locale : "es-ES";
    const all = (ctx.state.matches ?? []).filter(m => m.at + PLAY > now), next = all[0], today = dayOf(now, zone);
    const left = m => dayOf(m.at, zone) - today, date = m => sayDay(dayOf(m.at, zone), loc).replace(",", ""), short = m => sayDay(dayOf(m.at, zone), loc, { day: "numeric", month: "short" });
    const time = m => formatOf(loc, { timeZone: zone, hour: "numeric", minute: "2-digit", hour12: ctx.units?.hours === 12 }).format(m.at);
    const where = m => (m.home ? "casa" : "fuera"), link = m => (typeof m.url === "string" && m.url.startsWith(MATCH) ? openUrl(m.url) : null);
    const flat = H < 160, wideW = Math.round(inner * 0.48), ctl = f === "small" && H < 180 ? 32 : 40, beside = f === "large" && inner >= 290;
    // La cabecera: cuánto falta, y el balón que abre la radio
    const n = next ? left(next) : 0, live = !!next && now >= next.at, ticking = !!next && !live && n === 0 && next.timed;
    const lab = !next ? (inner < 150 ? "Levante" : "Levante UD") : live ? "Ahora" : ticking ? "Faltan" : n === 0 ? "Partido" : n === 1 ? "Falta" : "Faltan";
    const val = !next ? (ctx.state.matches ? "Sin fechas" : "Sin datos") : live ? "En juego" : n === 0 ? "Hoy" : count(n, "día");
    const room = flat ? inner - 48 : f === "wide" ? wideW : f === "large" ? inner - 108 : inner, big = heroSize(ticking ? "0:00:00" : val, room, flat ? 28 : 34);
    const value = ticking ? Chronometer({ base: next.at, countDown: true, color: K.ink, fontSize: big, fontWeight: Bold }) : say(val, big, Bold, K.ink);
    const play = s => Box(M.size(s).clip(CircleShape).clickable(openUrl(RADIO)), { contentAlignment: Alignment.Center },
      Canvas(M.size(s), { viewport: [40, 40] }, d => BALL.forEach(([t, p]) => d.drawPath({ path: Path(p), color: t ? K.ground : K.accent }))),
      Icon("playFilled", M.size(s < 40 ? 16 : 20), { tint: K.onAccent, contentDescription: "Escuchar Sin Tregua Radio" }));
    const refresh = Box(M.size(40).clip(CircleShape).clickable(action("refresh")), { contentAlignment: Alignment.Center }, Icon("arrowClockwise", M.size(20), { tint: K.ink, contentDescription: "Actualizar" }));
    const label = m => say(lab, 15, Normal, K.soft, m), top = Row(M.fillMaxWidth(), { verticalAlignment: middle }, label(M.weight(1)), play(ctl));
    const head = m => Column(m, { verticalArrangement: Arrangement.spacedBy(4) }, label(M), value);
    // Los partidos: el próximo primero. Rival, fecha y hora, en casa o fuera
    const hours = ctx.state.loaded && now - ctx.state.loaded > 2 * REFRESH * 60000 ? Math.round((now - ctx.state.loaded) / 3600000) : 0, age = hours ? " · hace " + (hours < 48 ? hours + " h" : Math.round(hours / 24) + " d") : "";
    const forms = m => (m.timed ? [date(m) + " · " + time(m) + " · " + where(m), short(m) + " · " + time(m) + " · " + where(m), short(m) + " · " + time(m), short(m)] : [date(m) + " · " + where(m), short(m) + " · " + where(m), short(m)]);
    const meta = (m, w, more) => fit([...(more ? forms(m).map(t => t + more) : []), ...forms(m)], w - 3);
    const row = (k, w) => m => { const days = w >= 170 && m !== next, tw = days ? w - 48 : w, under = meta(m, tw, m === next ? age : ""), told = under.includes(where(m));
      return Row(M.fillMaxWidth().fillParentMaxHeight(1 / k).clickable(link(m)), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(8) },
        pair(K, fit([...(told ? [] : ["vs " + m.rival + " · " + where(m)]), "vs " + m.rival, m.rival], tw - 3, 13.5), under, 13, M.weight(1)), days ? say(left(m) + " d", 13, SemiBold, K.ink) : null); };
    const list = (m, room, w, rows = all) => rows.length ? LazyColumn(m, items(rows, { key: x => x.id }, row(fits(room, 50, ctx), w)))
      : Box(m.background(K.box, RoundedCornerShape(16)).padding(12), { contentAlignment: Alignment.Center }, say(next ? "Sin más fechas" : ctx.state.matches ? "Calendario por salir" : "Esperando datos", 13, Normal, K.soft, M, { maxLines: 2, textAlign: TextAlign.Center }));
    // El próximo partido, aparte, donde hay sitio
    const match = m => Column(m.clickable(link(next)), { verticalArrangement: Arrangement.spacedBy(6) }, say("vs " + next.rival, 15, SemiBold, K.ink, M, { maxLines: 2 }),
      say(date(next) + (next.timed ? " · " + time(next) : ""), 15, Normal, K.soft, M, { maxLines: 2 }), say((next.home ? "Casa" : "Fuera") + " · " + next.comp + age, 15, Normal, K.soft, M, { maxLines: 2 }));
    // Las próximas semanas: un punto por día, en grana los días de partido
    const strip = (weeks, cell) => { const first = weekOf(today, 1)[0], on = new Set(all.map(m => dayOf(m.at, zone)));
      return Column(M.width(7 * cell), { verticalArrangement: Arrangement.spacedBy(4) },
        Row(M.fillMaxWidth(), weekdayLabels(loc, 1).map(l => say(l, 13, Normal, K.soft, M.weight(1), { textAlign: TextAlign.Center }))),
        Dots(M.size(7 * cell, weeks * cell).semantics({ contentDescription: "Días de partido en las próximas " + weeks + " semanas" }), { data: daysFrom(first, weeks * 7).map(d => (on.has(d) ? 1 : 0)), columns: 7, gap: 0.3, shape: "circle", color: K.accent, empty: K.track, today: today - first })); };
    const root = content => MaterialTheme({ colorScheme: { primary: K.accent, onPrimary: K.onAccent } }, Surface({ color: K.ground, contentColor: K.ink }, content));

    if (flat) return root(Row(M.fillMaxSize().padding({ horizontal: E, vertical: 12 }), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(8) },
      Column(M.weight(1), { verticalArrangement: Arrangement.spacedBy(4) }, say(!next ? lab : ticking ? fit(["Faltan · vs " + next.rival, "Faltan"], room) : fit(["vs " + next.rival + " · " + short(next), "vs " + next.rival], room), 13, Normal, K.soft), value), play(40)));

    if (f === "small") return root(Column(M.fillMaxSize().padding(E), top, Spacer(M.height(4)), value, Spacer(M.height(6)), list(M.weight(1).fillMaxWidth(), H - 2 * E - ctl - 4 - big * 1.2 - 6, inner)));

    if (f === "wide") { const cell = Math.min(16, Math.floor((wideW - 66) / 7)), strips = !!next && cell >= 12;
      return root(Row(M.fillMaxSize().padding(E), { horizontalArrangement: Arrangement.spacedBy(12) },
        Column(M.width(wideW).fillMaxHeight(), head(M), Spacer(M.weight(1)), Row(M.fillMaxWidth(), { verticalAlignment: Alignment.Bottom }, play(56), Spacer(M.weight(1)), strips ? strip(2, cell) : null)),
        list(M.weight(1).fillMaxHeight(), H - 2 * E, inner - wideW - 12))); }

    if (f === "tall") { const cell = Math.min(18, Math.floor(inner / 7)), strips = !!next && H >= 400, used = ctl + 4 + big * 1.2 + (strips ? 12 + 19 + 2 * cell : 0) + 12;
      return root(Column(M.fillMaxSize().padding(E), top, Spacer(M.height(4)), value, strips ? [Spacer(M.height(12)), strip(2, cell)] : null, Spacer(M.height(12)), list(M.weight(1).fillMaxWidth(), H - 2 * E - used, inner))); }

    const weeks = H >= 480 ? 4 : 2, apart = !!next && (beside || H >= 400), block = !apart ? 0 : beside ? Math.max(72, 19 + weeks * 18) + 12 : 72 + 12 + 19 + weeks * 18 + 12;
    return root(Column(M.fillMaxSize().padding(E), Row(M.fillMaxWidth(), { verticalAlignment: Alignment.Top }, head(M.weight(1)), refresh, Spacer(M.width(4)), play(56)), Spacer(M.height(12)),
      !apart ? null : beside ? [Row(M.fillMaxWidth(), { horizontalArrangement: Arrangement.spacedBy(16) }, match(M.weight(1)), strip(weeks, 18)), Spacer(M.height(12))] : [match(M.fillMaxWidth()), Spacer(M.height(12)), strip(weeks, 18), Spacer(M.height(12))],
      list(M.weight(1).fillMaxWidth(), H - 2 * E - (64 + 12 + block), inner, apart ? all.slice(1) : all)));
  },
};
