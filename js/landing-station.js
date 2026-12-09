/* Landing Station: the homepage hero background. A sparse character map of
   the Atlantic and the Caribbean with the real submarine cables that land in
   Florida, drawn as dotted lines, and a few amber packets riding them.
   Pointing at a cable (or tapping near one) lights it and names the city at
   its far end. Visual only: nothing here is live traffic.

   The approach follows the ASCII screw on archimedeslab.dev: a coarse grid of
   cells, a glyph ramp ordered by how much ink each letter lays down, a fixed
   set of tone styles so the fill colour changes rarely, and a faint wash one
   pixel per cell stretched under the letters. Land and cables never move, so
   they are drawn once per size into two layers, and each frame only copies
   those and adds the packets, the lit cable and its label.

   Data: js/landing-station-data.json, built by scripts/build-landing-station.mjs. */

/* ------------------------------------------------------------------ TUNING
   Sizes are CSS pixels, times are seconds, brightness is 0 to 1. */
export const CONFIG = {
  FPS: 12,
  FPS_SMALL: 10,               // Phones and touch screens
  SMALL_WIDTH: 700,
  MAX_DPR: 2,
  MAX_DPR_SMALL: 1.5,
  CELL_MIN: 6.5,               // Cell width range; rows are ROW_RATIO taller
  CELL_MAX: 9,
  CELL_PER_WIDTH: 170,         // About this many columns across the hero
  ROW_RATIO: 1.32,

  // Equirectangular, true to scale at 22N. Miami is pinned just left of the
  // portrait and a little below it, so the cables fan out in the clear space
  // under the photo instead of behind it.
  MIAMI: { lon: -80.2, lat: 25.8 },
  PARALLEL: 22,
  DEG_PX: [15, 19],            // One degree of latitude, clamped from hero height / 36
  DEG_PX_SMALL: 12,
  MIAMI_GAP: 56,               // Miami sits this far left of the portrait
  MIAMI_DROP: 18,              // and this far below its bottom edge
  MIAMI_FALLBACK: [0.61, 0.4], // Share of the hero, if the portrait is missing
  MIAMI_SMALL: [0.72, 10],     // Phones: share of width, and px below the portrait's top

  // Brightness of each element before the quiet zones.
  COAST: 0.3,
  CABLE: 0.42,
  CABLE_PLANNED: 0.23,
  LANDING: 0.4,
  STIPPLE: 0.1,
  LAND_WASH: 0.03,
  LIT: 0.85,
  OTHERS_WHILE_LIT: 0.7,

  // The quiet zone around the name and standfirst, and a milder band over the
  // stamp and tabs. The floors are what each layer keeps at full quiet.
  QUIET_PAD: [32, 24],
  QUIET_FEATHER: 64,
  QUIET_RADIUS: 18,
  QUIET_FLOOR: { coast: 0.25, cable: 0.45, packet: 0.5, stipple: 0, lit: 0.6 },
  BAND_FLOOR: 0.6,
  BAND_PAD: 6,
  BAND_FEATHER: 24,
  EDGE_FADE: { side: 0.04, bottom: 0.12 },

  // Packets
  PACKETS: 5,
  PACKETS_SMALL: 2,
  PACKET_SPEED: [2, 5],        // Cells per second
  PACKET_REST: [0.8, 3],       // Pause before a spent packet sets off again
  OUTWARD: 0.6,                // Share that leave Florida rather than arrive
  PACKET_FADE: 3,              // Cells over which a packet fades at the end
  PACKET_TRAIL: 0.4,

  // Hover and label
  REACH: 3,                    // Cells from the pointer to a cable
  REACH_TOUCH: 5,
  LIGHT_IN: 0.18,
  LIGHT_OUT: 0.4,
  LABEL_SIZE: 11,
  LABEL_TRACKING: 0.08,        // em
};

const PALETTES = {
  dark: { map: [190, 212, 235], amber: [255, 176, 0], gain: 1, label: [226, 236, 248], back: [10, 23, 33] },
  light: { map: [22, 50, 82], amber: [179, 92, 0], gain: 1.1, label: [22, 50, 82], back: null },
};
const TONES = 20;
const RAMP = ".,:;-=+*%#";
const FONT_STACK = 'ui-monospace, "SF Mono", Menlo, Consolas, "Cascadia Mono", "DejaVu Sans Mono", "Liberation Mono", monospace';

const clamp = (n, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));
const smooth = (n) => { const t = clamp(n); return t * t * (3 - 2 * t); };
const RAD = Math.PI / 180;

/* ------------------------------------------------------------------- VIEW */

// The grid and the projection. `miami` is where Miami falls, in CSS pixels;
// `degPx` is one degree of latitude in CSS pixels. Pure, for the tests.
export function makeView(width, height, miami, degPx) {
  const cell = clamp(width / CONFIG.CELL_PER_WIDTH, CONFIG.CELL_MIN, CONFIG.CELL_MAX);
  const cols = Math.max(1, Math.round(width / cell));
  const rows = Math.max(1, Math.round(height / (cell * CONFIG.ROW_RATIO)));
  const cw = width / cols, ch = height / rows;
  const kx = degPx * Math.cos(CONFIG.PARALLEL * RAD);
  const { lon: lon0, lat: lat0 } = CONFIG.MIAMI;
  return {
    width, height, cols, rows, cw, ch,
    toCell(lon, lat) { return [(miami[0] + (lon - lon0) * kx) / cw, (miami[1] - (lat - lat0) * degPx) / ch]; },
  };
}

/* ------------------------------------------------------------------ SCENE */

function distanceKm(a, b) {
  const dLat = (b.lat - a.lat) * RAD, dLon = (b.lon - a.lon) * RAD;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.sin(dLon / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

// The landing a cable is named for: the one farthest from its Florida end.
export function farEnd(cable) {
  const home = cable.landings.filter((l) => l.florida);
  let best = null, bestKm = -1;
  for (const l of cable.landings) {
    if (l.florida) continue;
    const km = Math.min(...home.map((h) => distanceKm(h, l)));
    if (km > bestKm) { bestKm = km; best = l; }
  }
  return best || cable.landings[0];
}

// Walk a projected line in half-cell steps and keep each new cell it enters.
function walk(line, view) {
  const cells = [];
  let lastC = NaN, lastR = NaN;
  for (let i = 0; i + 3 < line.length; i += 2) {
    const [c0, r0] = view.toCell(line[i], line[i + 1]);
    const [c1, r1] = view.toCell(line[i + 2], line[i + 3]);
    const steps = Math.max(1, Math.ceil(Math.hypot(c1 - c0, r1 - r0) * 2));
    for (let s = i ? 1 : 0; s <= steps; s++) {
      const c = Math.floor(c0 + (c1 - c0) * s / steps), r = Math.floor(r0 + (r1 - r0) * s / steps);
      if (c === lastC && r === lastR) continue;
      cells.push(c, r);
      lastC = c; lastR = r;
    }
  }
  return cells;
}

// Split a walked line into the runs that fall on the grid.
function onGrid(cells, view) {
  const runs = [];
  let run = [];
  for (let i = 0; i < cells.length; i += 2) {
    const c = cells[i], r = cells[i + 1];
    if (c >= 0 && r >= 0 && c < view.cols && r < view.rows) run.push(c, r);
    else if (run.length) { runs.push(run); run = []; }
  }
  if (run.length) runs.push(run);
  return runs.filter((r) => r.length >= 4).map((r) => Int16Array.from(r));
}

const onEdge = (c, r, view) => c === 0 || r === 0 || c === view.cols - 1 || r === view.rows - 1;

// The cable cell nearest a point, within `reach` cells, or -1.
function snap(cells, cols, c, r, reach) {
  let best = -1, bestD = reach * reach;
  for (const i of cells) {
    const d = (i % cols - c) ** 2 + (Math.floor(i / cols) - r) ** 2;
    if (d <= bestD) { bestD = d; best = i; }
  }
  return best;
}

// Routes a packet can take: from the cable's Florida landing to each of its
// other landings on screen, and to each point where it leaves the screen.
// A breadth-first search over the cable's own cells, eight ways.
function routesFor(cells, starts, targets, cols) {
  if (!starts.length) return [];
  const parent = new Map(starts.map((s) => [s, -1]));
  const queue = [...starts];
  for (let q = 0; q < queue.length; q++) {
    const at = queue[q], c = at % cols, r = Math.floor(at / cols);
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (!dc && !dr) continue;
        const next = (r + dr) * cols + c + dc;
        if (c + dc < 0 || c + dc >= cols || !cells.has(next) || parent.has(next)) continue;
        parent.set(next, at);
        queue.push(next);
      }
    }
  }
  const routes = [];
  for (const target of new Set(targets)) {
    if (!parent.has(target) || starts.includes(target)) continue;
    const path = [];
    for (let at = target; at !== -1; at = parent.get(at)) path.push(at % cols, Math.floor(at / cols));
    if (path.length >= 12) routes.push(Int16Array.from(path).reverse().map((_, i, a) => a[i ^ 1]));
  }
  return routes;
}

// Everything that depends only on the data and the grid. Pure apart from the
// optional land rasteriser, so Node can build it in the tests.
export function buildScene(data, view, rasterLand) {
  const { cols, rows } = view;
  const cables = data.cables.map((cable, index) => {
    const runs = cable.paths.flatMap((line) => onGrid(walk(line, view), view));
    const cells = new Set();
    for (const run of runs) for (let i = 0; i < run.length; i += 2) cells.add(run[i + 1] * cols + run[i]);
    const landings = cable.landings.map((l) => {
      const [c, r] = view.toCell(l.lon, l.lat).map(Math.floor);
      const shown = c >= 0 && r >= 0 && c < cols && r < rows;
      return { ...l, c, r, shown, cell: shown ? snap(cells, cols, c, r, 3) : -1 };
    });
    const ends = [];
    for (const run of runs) {
      for (const at of [0, run.length - 2]) if (onEdge(run[at], run[at + 1], view)) ends.push(run[at + 1] * cols + run[at]);
    }
    const end = farEnd(cable);
    const [ec, er] = view.toCell(end.lon, end.lat);
    const endShown = ec >= 0 && er >= 0 && ec < cols && er < rows;
    // A far end off screen is marked where the cable leaves, nearest to it.
    let exit = -1;
    if (!endShown) {
      let bestD = Infinity;
      for (const e of ends) {
        const d = (e % cols + 0.5 - ec) ** 2 + (Math.floor(e / cols) + 0.5 - er) ** 2;
        if (d < bestD) { bestD = d; exit = e; }
      }
    }
    const starts = landings.filter((l) => l.florida && l.cell >= 0).map((l) => l.cell);
    const targets = [...landings.filter((l) => !l.florida && l.cell >= 0).map((l) => l.cell), ...ends];
    const routes = cable.planned ? [] : routesFor(cells, starts, targets, cols);
    let anchor = starts[0] ?? -1;
    return {
      index, id: cable.id, name: cable.name, planned: cable.planned, year: cable.year,
      runs, cells, landings, routes, size: cells.size,
      end, endCell: [ec, er], endShown, exit,
      home: anchor >= 0 ? [anchor % cols, Math.floor(anchor / cols)] : null,
    };
  });
  const coverage = rasterLand ? rasterLand(data.land, view) : new Float32Array(cols * rows);
  return { cols, rows, cables, coverage };
}

// Fill the land outlines three pixels per cell, then average each cell.
const SUPER = 3;
function rasterLandOnCanvas(rings, view) {
  const { cols, rows } = view;
  const out = new Float32Array(cols * rows);
  const canvas = document.createElement("canvas");
  canvas.width = cols * SUPER; canvas.height = rows * SUPER;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return out;
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  for (const ring of rings) {
    for (let i = 0; i < ring.length; i += 2) {
      const [c, r] = view.toCell(ring[i], ring[i + 1]);
      if (i) ctx.lineTo(c * SUPER, r * SUPER); else ctx.moveTo(c * SUPER, r * SUPER);
    }
    ctx.closePath();
  }
  ctx.fill("nonzero");
  const px = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const w = canvas.width;
  for (let y = 0; y < canvas.height; y++) {
    const row = Math.floor(y / SUPER) * cols;
    for (let x = 0; x < w; x++) out[row + Math.floor(x / SUPER)] += px[(y * w + x) * 4 + 3] / (255 * SUPER * SUPER);
  }
  return out;
}

/* ----------------------------------------------------------------- DRAWING */

// Order the glyphs by how much ink each lays down in this font, so the
// shading holds whichever monospace face the device supplies.
function inkRamp(glyphs, font) {
  const fallback = [...glyphs];
  try {
    const probe = document.createElement("canvas");
    probe.width = probe.height = 32;
    const ctx = probe.getContext("2d", { willReadFrequently: true });
    if (!ctx) return fallback;
    ctx.font = `24px ${font}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const scored = fallback.map((glyph, order) => {
      ctx.clearRect(0, 0, 32, 32);
      ctx.fillStyle = "#fff";
      ctx.fillText(glyph, 16, 16);
      const px = ctx.getImageData(0, 0, 32, 32).data;
      let ink = 0;
      for (let i = 3; i < px.length; i += 4) ink += px[i];
      return { glyph, ink, order };
    });
    if (scored.some((s) => s.ink === 0)) return fallback;
    return scored.sort((p, q) => p.ink - q.ink || p.order - q.order).map((s) => s.glyph);
  } catch { return fallback; }
}

const toneStyles = (rgb, gain) => Array.from({ length: TONES }, (_, n) =>
  `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${Math.min(1, (n + 1) / TONES * gain).toFixed(3)})`);
// Brightness snaps to one of the TONES steps, so a frame sets few styles.
const toneOf = (v) => Math.min(TONES - 1, Math.max(0, Math.round(v * TONES) - 1));
const batch = () => Array.from({ length: TONES }, () => []);

// A shoreline glyph from the way the land runs through this cell.
function coastGlyph(gx, gy, coverage, ramp) {
  if (Math.hypot(gx, gy) < 0.06) return ramp[Math.min(ramp.length - 1, Math.floor(coverage * ramp.length))];
  // The shore runs at right angles to the slope of the land. Screen y is down.
  let a = Math.atan2(gy, gx) / RAD + 90;
  a = ((a % 180) + 180) % 180;
  if (a < 22.5 || a >= 157.5) return "-";
  if (a < 67.5) return "\\";
  if (a < 112.5) return "|";
  return "/";
}

// Signed distance from a point to a rounded box.
function boxDistance(x, y, box, radius) {
  const dx = Math.max(Math.abs(x - box.cx) - box.hx + radius, 0);
  const dy = Math.max(Math.abs(y - box.cy) - box.hy + radius, 0);
  const inside = Math.min(Math.max(Math.abs(x - box.cx) - box.hx, Math.abs(y - box.cy) - box.hy), 0);
  return Math.hypot(dx, dy) - radius + inside;
}

export class LandingStation {
  constructor(hero, canvas, data) {
    this.hero = hero;
    this.canvas = canvas;
    this.data = data;
    this.ctx = canvas.getContext("2d");
    this.landLayer = document.createElement("canvas");
    this.cableLayer = document.createElement("canvas");
    this.ramp = inkRamp(RAMP, FONT_STACK);
    this.motion = matchMedia("(prefers-reduced-motion: reduce)");
    this.coarse = matchMedia("(pointer: coarse)");
    this.frame = 0;
    this.visible = true;
    this.packets = [];
    this.lit = -1;               // The cable the pointer picked
    this.shown = -1;             // The cable whose light is on screen
    this.light = 0;              // 0 to 1
    this.draws = 0;
    this.tick = this.tick.bind(this);
  }

  start() {
    if (!this.ctx) return false;
    const resync = () => this.sync();
    this.motion.addEventListener("change", () => this.measure(true));
    document.addEventListener("visibilitychange", resync);
    document.addEventListener("site:theme", () => this.measure(true));
    this.resizer = new ResizeObserver(() => this.measure());
    this.resizer.observe(this.hero);
    this.watcher = new IntersectionObserver(([entry]) => { this.visible = entry.isIntersecting; resync(); });
    this.watcher.observe(this.hero);
    // The quiet zone and Miami follow the headline, so measure again once the web font is in.
    document.fonts?.ready.then(() => this.measure(true));
    this.listen();
    this.measure(true);
    this.canvas.classList.add("is-live");
    return true;
  }

  get reduced() { return this.motion.matches; }
  get palette() { return document.documentElement.getAttribute("data-theme") === "light" ? PALETTES.light : PALETTES.dark; }

  canAnimate() { return !this.reduced && this.visible && !document.hidden && Boolean(this.scene); }

  sync() {
    const run = this.canAnimate();
    if (run && !this.frame) { this.lastDraw = 0; this.frame = requestAnimationFrame(this.tick); }
    else if (!run && this.frame) { cancelAnimationFrame(this.frame); this.frame = 0; }
  }

  tick(now) {
    this.frame = 0;
    if (!this.canAnimate()) return;
    const step = 1000 / (this.small ? CONFIG.FPS_SMALL : CONFIG.FPS);
    if (!this.lastDraw || now - this.lastDraw >= step - 1) {
      const dt = this.lastDraw ? Math.min((now - this.lastDraw) / 1000, 0.25) : 0;
      this.lastDraw = now;
      this.advance(dt);
      this.draw();
    }
    this.frame = requestAnimationFrame(this.tick);
  }

  /* --------------------------------------------------------------- sizing */

  // A box around an element's words (or the element, for the photo), relative to the hero.
  boxOf(selector, words = true) {
    const el = this.hero.querySelector(selector);
    if (!el) return null;
    let b = el.getBoundingClientRect();
    if (!b.width || !b.height) return null;
    if (words) {
      const range = document.createRange();
      range.selectNodeContents(el);
      const r = range.getBoundingClientRect();
      if (r.width) b = r;
    }
    const h = this.heroBox;
    return { left: b.left - h.left, right: b.right - h.left, top: b.top - h.top, bottom: b.bottom - h.top };
  }

  measure(force = false) {
    const box = this.hero.getBoundingClientRect();
    const width = Math.round(box.width), height = Math.round(box.height);
    if (width <= 0 || height <= 0) return;
    this.small = width < CONFIG.SMALL_WIDTH;
    const ratio = Math.min(devicePixelRatio || 1, this.small || this.coarse.matches ? CONFIG.MAX_DPR_SMALL : CONFIG.MAX_DPR);
    const px = Math.round(width * ratio), py = Math.round(height * ratio);
    const theme = this.palette;
    if (!force && this.scene && px === this.canvas.width && py === this.canvas.height && theme === this.theme) return;
    this.ratio = ratio;
    this.theme = theme;
    this.heroBox = box;
    for (const c of [this.canvas, this.landLayer, this.cableLayer]) { c.width = px; c.height = py; }

    const h1 = this.boxOf("h1"), standfirst = this.boxOf(".standfirst"), photo = this.boxOf(".portrait img", false);
    let miami, degPx;
    if (this.small) {
      degPx = CONFIG.DEG_PX_SMALL;
      miami = [width * CONFIG.MIAMI_SMALL[0], photo ? photo.top + CONFIG.MIAMI_SMALL[1] : height * 0.44];
    } else {
      degPx = clamp(height / 36, ...CONFIG.DEG_PX);
      miami = photo ? [photo.left - CONFIG.MIAMI_GAP, photo.bottom + CONFIG.MIAMI_DROP] : [width * CONFIG.MIAMI_FALLBACK[0], height * CONFIG.MIAMI_FALLBACK[1]];
    }
    this.view = makeView(width, height, miami, degPx);
    this.scene = buildScene(this.data, this.view, rasterLandOnCanvas);
    this.zones(h1, standfirst, photo);

    this.lit = this.shown = -1;
    this.light = 0;
    this.packets = [];
    const count = this.reduced ? 0 : this.small ? CONFIG.PACKETS_SMALL : CONFIG.PACKETS;
    for (let n = 0; n < count; n++) { const p = this.launch(true); if (p) this.packets.push(p); }
    this.paintLayers();
    this.draw();
    this.sync();
  }

  // Per cell: how far inside the quiet zone (0 to 1), how far inside the band,
  // the fade at the hero's edges, and whether the photo covers it.
  zones(h1, standfirst, photo) {
    const { cols, rows, cw, ch } = this.view;
    const n = cols * rows;
    this.quiet = new Float32Array(n);
    this.band = new Float32Array(n);
    this.edge = new Float32Array(n);
    this.covered = new Uint8Array(n);
    const [padX, padY] = CONFIG.QUIET_PAD;
    const pad = (b, x, y) => b && { cx: (b.left + b.right) / 2, cy: (b.top + b.bottom) / 2, hx: (b.right - b.left) / 2 + x, hy: (b.bottom - b.top) / 2 + y };
    const words = [h1, standfirst].filter(Boolean);
    const main = words.length ? pad({
      left: Math.min(...words.map((b) => b.left)), right: Math.max(...words.map((b) => b.right)),
      top: Math.min(...words.map((b) => b.top)), bottom: Math.max(...words.map((b) => b.bottom)),
    }, padX, padY) : null;
    const bands = [".stamp", ".tabs"].map((s) => pad(this.boxOf(s), CONFIG.BAND_PAD, CONFIG.BAND_PAD)).filter(Boolean);
    this.keepClear = [main, ...bands].filter(Boolean);
    if (photo) this.keepClear.push(pad(photo, 12, 12));
    const photoR = photo ? (photo.right - photo.left) / 2 + 2 : 0;
    const pcx = photo ? (photo.left + photo.right) / 2 : 0, pcy = photo ? (photo.top + photo.bottom) / 2 : 0;
    const { side, bottom } = CONFIG.EDGE_FADE;
    for (let r = 0; r < rows; r++) {
      const y = (r + 0.5) * ch, fy = smooth((1 - (r + 0.5) / rows) / bottom);
      for (let c = 0; c < cols; c++) {
        const x = (c + 0.5) * cw, i = r * cols + c;
        const fx = (c + 0.5) / cols;
        this.edge[i] = fy * smooth(fx / side) * smooth((1 - fx) / side);
        if (main) this.quiet[i] = 1 - smooth(boxDistance(x, y, main, CONFIG.QUIET_RADIUS) / CONFIG.QUIET_FEATHER);
        for (const b of bands) this.band[i] = Math.max(this.band[i], 1 - smooth(boxDistance(x, y, b, 4) / CONFIG.BAND_FEATHER));
        if (photo && Math.hypot(x - pcx, y - pcy) < photoR) this.covered[i] = 1;
      }
    }
  }

  // What a layer keeps in this cell, given its floor inside the quiet zone.
  keep(i, floor) {
    if (this.covered[i]) return 0;
    return (1 - this.quiet[i] * (1 - floor)) * (1 - this.band[i] * (1 - CONFIG.BAND_FLOOR)) * this.edge[i];
  }

  /* -------------------------------------------------------------- packets */

  // A new packet on a cable no other packet is using, picked by on-screen length.
  launch(scatter = false, only = -1, extra = false) {
    const busy = new Set(this.packets.map((p) => p.cable));
    const pool = only >= 0 ? [this.scene.cables[only]] : this.scene.cables.filter((c) => c.routes.length && !busy.has(c.index));
    if (!pool.length || !pool[0].routes.length) return null;
    let pick = Math.random() * pool.reduce((s, c) => s + c.size, 0), cable = pool[0];
    for (const c of pool) { pick -= c.size; if (pick <= 0) { cable = c; break; } }
    const route = cable.routes[Math.floor(Math.random() * cable.routes.length)];
    const length = route.length / 2;
    const [lo, hi] = CONFIG.PACKET_SPEED, [restLo, restHi] = CONFIG.PACKET_REST;
    return {
      cable: cable.index, route, length, extra,
      outward: only >= 0 || Math.random() < CONFIG.OUTWARD,
      at: scatter ? Math.random() * length * 0.8 : 0,
      speed: lo + (hi - lo) * Math.random(),
      rest: scatter || only >= 0 ? 0 : restLo + (restHi - restLo) * Math.random(),
    };
  }

  advance(dt) {
    for (let n = this.packets.length - 1; n >= 0; n--) {
      const p = this.packets[n];
      if (p.rest > 0) { p.rest -= dt; continue; }
      p.at += p.speed * dt;
      if (p.at < p.length) continue;
      if (p.extra) { this.packets.splice(n, 1); continue; }
      // Off the end: remove it first, so the next one picks a different cable.
      this.packets.splice(n, 1);
      const next = this.launch(false);
      if (next) this.packets.splice(n, 0, next);
    }
    // The light fades out from the old cable before it comes up on the new one.
    if (this.lit !== this.shown) {
      this.light -= dt / CONFIG.LIGHT_OUT;
      if (this.light <= 0) { this.light = 0; this.shown = this.lit; }
    } else if (this.shown >= 0 && this.light < 1) {
      this.light = Math.min(1, this.light + dt / CONFIG.LIGHT_IN);
    }
  }

  /* ---------------------------------------------------------------- hover */

  listen() {
    let queued = null;
    this.hero.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      queued = e;
      if (this.looking) return;
      this.looking = requestAnimationFrame(() => { this.looking = 0; this.point(queued.clientX, queued.clientY, false); });
    }, { passive: true });
    this.hero.addEventListener("pointerleave", (e) => { if (e.pointerType !== "touch") this.setLit(-1); }, { passive: true });
    // A tap that isn't on a link lights the nearest cable. Tapping the same
    // spot again moves through cables that are equally near; elsewhere, clears.
    this.hero.addEventListener("pointerup", (e) => {
      if (e.pointerType !== "touch" || e.target.closest("a")) return;
      this.point(e.clientX, e.clientY, true);
    }, { passive: true });
  }

  // Cables near a point, nearest first, with their distance in pixels.
  near(x, y, reach) {
    const { cw, ch, cols } = this.view;
    const found = [];
    for (const cable of this.scene.cables) {
      let best = reach * reach;
      for (const i of cable.cells) {
        const dx = (i % cols + 0.5) * cw - x, dy = (Math.floor(i / cols) + 0.5) * ch - y;
        const d = dx * dx + dy * dy;
        if (d < best) best = d;
      }
      if (best < reach * reach) found.push({ cable, d: Math.sqrt(best) });
    }
    return found.sort((a, b) => a.d - b.d);
  }

  point(clientX, clientY, tap) {
    if (!this.scene) return;
    const box = this.hero.getBoundingClientRect();
    const x = clientX - box.left, y = clientY - box.top;
    const { cw, ch } = this.view;
    const found = this.near(x, y, (tap ? CONFIG.REACH_TOUCH : CONFIG.REACH) * cw);
    if (!found.length) { this.setLit(-1); return; }
    const tied = found.filter((f) => f.d - found[0].d <= cw / 2).map((f) => f.cable);
    let pick;
    const again = tap && this.lastTap && Math.hypot(x - this.lastTap[0], y - this.lastTap[1]) < cw * 1.5;
    if (again && tied.length > 1) {
      const at = tied.findIndex((c) => c.index === this.lit);
      pick = tied[(at + 1) % tied.length];
    } else if (tied.some((c) => c.index === this.lit)) {
      pick = this.scene.cables[this.lit];
    } else if (tied.length > 1) {
      // Equally near: the cable that heads the way the pointer is from Florida.
      const bearing = (c) => {
        if (!c.home) return Infinity;
        const [hx, hy] = [(c.home[0] + 0.5) * cw, (c.home[1] + 0.5) * ch];
        const [ex, ey] = [c.endCell[0] * cw, c.endCell[1] * ch];
        const a = Math.atan2(ey - hy, ex - hx) - Math.atan2(y - hy, x - hx);
        return Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
      };
      pick = tied.reduce((a, b) => (bearing(b) < bearing(a) ? b : a));
    } else pick = tied[0];
    if (tap) this.lastTap = [x, y];
    this.setLit(pick.index);
  }

  setLit(index) {
    if (index === this.lit) return;
    this.lit = index;
    // A lit cable with no packet on it gets one, outward, as an extra.
    if (index >= 0 && !this.reduced && !this.packets.some((p) => p.cable === index)) {
      const p = this.launch(false, index, true);
      if (p) this.packets.push(p);
    }
    if (!this.frame) {
      // Nothing is animating (reduced motion, or paused): switch at once.
      this.shown = index;
      this.light = index >= 0 ? 1 : 0;
      this.draw();
    }
  }

  /* -------------------------------------------------------------- drawing */

  font(weight = "") { return `${weight}${(this.view.ch * this.ratio * 0.9).toFixed(2)}px ${FONT_STACK}`; }

  flush(ctx, batches, styles) {
    const { cw, ch } = this.view, k = this.ratio;
    ctx.font = this.font();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let t = 0; t < TONES; t++) {
      const list = batches[t];
      if (!list.length) continue;
      ctx.fillStyle = styles[t];
      for (let i = 0; i < list.length; i += 3) ctx.fillText(list[i + 2], (list[i] + 0.5) * cw * k, (list[i + 1] + 0.5) * ch * k);
    }
  }

  // Land (wash, coast, stipple, landings) and cables: everything that holds still.
  paintLayers() {
    const { cols, rows, coverage, cables } = this.scene, theme = this.theme;
    this.mapStyles = toneStyles(theme.map, theme.gain);
    this.amberStyles = toneStyles(theme.amber, 1);
    const Q = CONFIG.QUIET_FLOOR;
    const land = (i) => coverage[i] >= 0.4;

    const lctx = this.landLayer.getContext("2d");
    lctx.clearRect(0, 0, this.landLayer.width, this.landLayer.height);
    // A soft wash over the land, one pixel per cell, stretched smooth.
    const tile = document.createElement("canvas");
    tile.width = cols; tile.height = rows;
    const tctx = tile.getContext("2d");
    if (tctx) {
      const img = tctx.createImageData(cols, rows), px = img.data;
      for (let i = 0; i < coverage.length; i++) {
        px[i * 4] = theme.map[0]; px[i * 4 + 1] = theme.map[1]; px[i * 4 + 2] = theme.map[2];
        // The wash is too faint to cost the text anything, and dimming it in the
        // quiet zone would print the zone's box on the land, so only the edges fade it.
        px[i * 4 + 3] = Math.round(255 * CONFIG.LAND_WASH * theme.gain * clamp(coverage[i]) * this.edge[i]);
      }
      tctx.putImageData(img, 0, 0);
      lctx.imageSmoothingEnabled = true;
      lctx.imageSmoothingQuality = "high";
      lctx.drawImage(tile, 0, 0, this.landLayer.width, this.landLayer.height);
    }
    const marks = batch();
    const put = (list, c, r, v, glyph) => { if (v >= 0.5 / TONES) list[toneOf(v)].push(c, r, glyph); };
    // Past the hero's edge the land carries on, so clamp instead of calling it sea.
    const cov = (c, r) => coverage[clamp(r, 0, rows - 1) * cols + clamp(c, 0, cols - 1)];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c, v = coverage[i];
        if (v < 0.15) continue;
        let neighbours = 0;
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if ((dc || dr) && cov(c + dc, r + dr) >= 0.4) neighbours++;
        if (!neighbours) { put(marks, c, r, CONFIG.COAST * this.keep(i, Q.coast), ":"); continue; }
        if (!land(i)) continue;
        const sea = cov(c - 1, r) < 0.4 || cov(c + 1, r) < 0.4 || cov(c, r - 1) < 0.4 || cov(c, r + 1) < 0.4;
        if (sea) {
          const gx = (cov(c + 1, r) - cov(c - 1, r)) / this.view.cw, gy = (cov(c, r + 1) - cov(c, r - 1)) / this.view.ch;
          put(marks, c, r, CONFIG.COAST * this.keep(i, Q.coast), coastGlyph(gx * this.view.cw, gy * this.view.cw, v, this.ramp));
        } else if (c % 4 === (r % 2) * 2 && r % 3 === 0) {
          // A staggered lattice inside the land: one cell in twelve.
          put(marks, c, r, CONFIG.STIPPLE * this.keep(i, Q.stipple), ".");
        }
      }
    }
    // One landing mark per cell, however many cables share it.
    const landed = new Set();
    for (const cable of cables) {
      for (const l of cable.landings) {
        const i = l.r * cols + l.c;
        if (!l.shown || landed.has(i)) continue;
        landed.add(i);
        put(marks, l.c, l.r, CONFIG.LANDING * this.keep(i, Q.cable), "o");
      }
    }
    this.flush(lctx, marks, this.mapStyles);

    // Cables: walk each route and drop a dot only where no dot is already
    // within one cell. A lone cable comes out dotted every other cell, and a
    // corridor that many cables share collapses into one dotted line.
    const cctx = this.cableLayer.getContext("2d");
    cctx.clearRect(0, 0, this.cableLayer.width, this.cableLayer.height);
    const dots = batch(), taken = new Uint8Array(cols * rows);
    const claim = (c, r, gap) => {
      for (let dr = -gap; dr <= gap; dr++) {
        for (let dc = -gap; dc <= gap; dc++) {
          const cc = c + dc, rr = r + dr;
          if (cc >= 0 && rr >= 0 && cc < cols && rr < rows && taken[rr * cols + cc]) return false;
        }
      }
      taken[r * cols + c] = 1;
      return true;
    };
    for (const i of landed) taken[i] = 1;
    // In-service cables first, so they win where a planned one shares the corridor.
    const order = [...cables].sort((a, b) => a.planned - b.planned);
    for (const cable of order) {
      const strength = cable.planned ? CONFIG.CABLE_PLANNED : CONFIG.CABLE;
      for (const run of cable.runs) {
        // Planned cables space their dots wider: about one cell in three.
        for (let k = 0, since = 9; k < run.length; k += 2, since++) {
          if (cable.planned && since < 3) continue;
          const c = run[k], r = run[k + 1];
          if (!claim(c, r, 1)) continue;
          since = 0;
          put(dots, c, r, strength * this.keep(r * cols + c, Q.cable), "·");
        }
      }
    }
    this.flush(cctx, dots, this.mapStyles);
  }

  draw() {
    const { ctx, canvas } = this;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!this.scene) return;
    const { cols, cables } = this.scene, Q = CONFIG.QUIET_FLOOR;
    const level = this.shown >= 0 ? smooth(this.light) : 0;
    ctx.drawImage(this.landLayer, 0, 0);
    ctx.globalAlpha = 1 - (1 - CONFIG.OTHERS_WHILE_LIT) * level;
    ctx.drawImage(this.cableLayer, 0, 0);
    ctx.globalAlpha = 1;

    const amber = batch();
    const put = (c, r, v, glyph) => { if (v >= 0.5 / TONES) amber[toneOf(v)].push(c, r, glyph); };
    if (level > 0) {
      // The lit cable, every cell dotted, and its landings.
      const cable = cables[this.shown];
      for (const i of cable.cells) put(i % cols, Math.floor(i / cols), CONFIG.LIT * level * this.keep(i, Q.lit), "·");
      for (const l of cable.landings) {
        if (!l.shown) continue;
        const far = l === cable.landings.find((x) => x.name === cable.end.name && x.lon === cable.end.lon);
        put(l.c, l.r, level * Math.max(this.keep(l.r * cols + l.c, Q.lit), 0.3), far ? "O" : "o");
      }
    }
    for (const p of this.packets) {
      if (p.rest > 0) continue;
      const step = Math.floor(p.at);
      const fade = clamp((p.length - p.at) / CONFIG.PACKET_FADE);
      const cellAt = (s) => {
        const j = p.outward ? s : p.length - 1 - s;
        return j >= 0 && j < p.length ? [p.route[j * 2], p.route[j * 2 + 1]] : null;
      };
      const head = cellAt(step), tail = cellAt(step - 1);
      if (head) put(head[0], head[1], fade * this.keep(head[1] * cols + head[0], Q.packet), "•");
      if (tail) put(tail[0], tail[1], CONFIG.PACKET_TRAIL * fade * this.keep(tail[1] * cols + tail[0], Q.packet), "·");
    }
    this.flush(ctx, amber, this.amberStyles);
    if (level > 0) this.label(cables[this.shown], level);
    this.draws++;
  }

  // The far-end city, beside its landing point (or where the cable leaves the
  // screen, with an arrow), kept off the name, the photo and the edges.
  label(cable, level) {
    const { ctx } = this, k = this.ratio, { cw, ch, cols, width, height } = this.view, theme = this.theme;
    const size = CONFIG.LABEL_SIZE;
    const main = cable.end.place.toUpperCase();
    const suffix = cable.planned ? `  PLANNED ${cable.year}` : "";
    let arrow = "", side = "right";
    let ax, ay;
    if (cable.endShown) {
      ax = cable.endCell[0] * cw; ay = cable.endCell[1] * ch;
    } else if (cable.exit >= 0) {
      const c = cable.exit % cols, r = Math.floor(cable.exit / cols);
      ax = (c + 0.5) * cw; ay = (r + 0.5) * ch;
      if (c === cols - 1) side = "exit-right";
      else if (c === 0) side = "exit-left";
      else if (r === 0) side = "exit-top";
      else side = "exit-bottom";
      arrow = { "exit-right": " >", "exit-left": "< ", "exit-top": "^ ", "exit-bottom": "v " }[side];
    } else return;

    ctx.font = `400 ${size * k}px ${FONT_STACK}`;
    if ("letterSpacing" in ctx) ctx.letterSpacing = `${(CONFIG.LABEL_TRACKING * size * k).toFixed(2)}px`;
    const before = side === "exit-right" ? "" : arrow, after = side === "exit-right" ? arrow : "";
    const wMain = ctx.measureText(before + main).width / k;
    const wSuffix = suffix ? ctx.measureText(suffix).width / k : 0;
    const wAfter = after ? ctx.measureText(after).width / k : 0;
    const w = wMain + wSuffix + wAfter, h = size + 6;

    // Candidate spots, tried in order until one is clear.
    const gap = 2 * cw, spots = [];
    if (side === "right") {
      const right = width - ax < 160 ? [] : [[ax + gap, ay]];
      spots.push(...right, [ax - gap - w, ay], [ax + gap, ay + ch], [ax - gap - w, ay + ch], [ax + gap, ay - ch]);
    } else if (side === "exit-right") spots.push([ax - gap - w, ay], [ax - gap - w, ay + ch], [ax - gap - w, ay - ch]);
    else if (side === "exit-left") spots.push([ax + gap, ay], [ax + gap, ay + ch], [ax + gap, ay - ch]);
    else if (side === "exit-top") spots.push([ax - w / 2, ay + gap], [ax + gap, ay + gap], [ax - gap - w, ay + gap]);
    else spots.push([ax - w / 2, ay - 2 * ch], [ax + gap, ay - 2 * ch], [ax - gap - w, ay - 2 * ch]);
    const fits = ([x, y]) => x >= 8 && x + w <= width - 8 && y - h / 2 >= 4 && y + h / 2 <= height - 4 &&
      !this.keepClear.some((b) => x < b.cx + b.hx && x + w > b.cx - b.hx && y - h / 2 < b.cy + b.hy && y + h / 2 > b.cy - b.hy);
    let [x, y] = spots.find(fits) || spots[0];
    x = clamp(x, 8, width - w - 8);
    y = Math.round(clamp(y, h / 2 + 4, height - h / 2 - 4) / ch - 0.5) * ch + ch / 2;

    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    if (theme.back) {
      ctx.fillStyle = `rgba(${theme.back.join(",")},${(0.7 * level).toFixed(3)})`;
      ctx.fillRect((x - 5) * k, (y - h / 2) * k, (w + 10) * k, h * k);
    }
    const ink = (a) => `rgba(${theme.label.join(",")},${(a * level).toFixed(3)})`;
    ctx.fillStyle = ink(0.92);
    ctx.fillText(before + main, x * k, y * k);
    if (suffix) { ctx.fillStyle = ink(0.55); ctx.fillText(suffix, (x + wMain) * k, y * k); }
    if (after) { ctx.fillStyle = ink(0.92); ctx.fillText(after, (x + wMain + wSuffix) * k, y * k); }
    if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
  }
}

/* ------------------------------------------------------------------- MOUNT */

async function mount() {
  const hero = document.querySelector('.hero[data-hero="landing-station"]');
  const canvas = hero && hero.querySelector("canvas.landing-station");
  if (!canvas) return;
  try {
    const response = await fetch(new URL("./landing-station-data.json?v=1", import.meta.url));
    if (!response.ok) throw new Error(String(response.status));
    const station = new LandingStation(hero, canvas, await response.json());
    if (!station.start()) canvas.remove();
    else window.landingStation = station;
  } catch (error) {
    // Without the map the hero keeps its plain background.
    canvas.remove();
    if (location.hostname === "localhost") console.warn("landing station:", error);
  }
}

if (typeof document !== "undefined") mount();
