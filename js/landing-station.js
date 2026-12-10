/* Landing Station: the homepage hero background. A depth chart of the
   Atlantic and the Caribbean with the real submarine cables that land in
   Florida, and light travelling along the ones in service. Pointing at a
   cable (or tapping near one) lights it and names the city at its far end.
   Visual only: the light is not live traffic.

   Three stacked canvases, so the expensive part is drawn once:
     chart  the sea tinted by depth, contour hairlines, the grid and the
            coast. Drawn once per size and theme, then left alone.
     sea    a slow shimmer over the water, at half resolution and a low rate.
     live   the cables (copied each frame from a cached layer), the light on
            them, ripples at the landings, the lit cable and its label.

   Data: js/landing-station-data.json, built by scripts/build-landing-station.mjs. */

/* ------------------------------------------------------------------ TUNING
   Sizes are CSS pixels, times are seconds, brightness is 0 to 1. */
export const CONFIG = {
  FPS: 60,
  FPS_SMALL: 30,               // Phones
  SMALL_WIDTH: 700,
  MAX_DPR: 2,

  // Equirectangular, true to scale at 22N.
  MIAMI: { lon: -80.2, lat: 25.8 },
  PARALLEL: 22,
  DEG_PX: [15, 19],            // One degree of latitude, from hero height / 36
  DEG_PX_SMALL: 12,
  // Where Miami goes. Beside the portrait when there is room to its right:
  // the photo then covers the American South East, where no cable runs, so
  // no cable passes behind it. As the room runs out, Miami tucks in under
  // the photo's right shoulder. With no room at all, it goes below and left.
  BESIDE: { gap: 50, drop: 80, tuck: -20, under: 40, span: 21, floor: 14, least: 0.78, min: 13, max: 14.5, tuned: 13.7 },
  BELOW: { gap: 56, drop: 18 },
  MIAMI_FALLBACK: [0.66, 0.45], // Share of the hero, if the portrait is missing
  MIAMI_SMALL: [0.72, 10],      // Phones: share of width, and px below the portrait's top

  // The chart.
  DEPTH_CUT: [0.3, 0.26, 0.24, 0.24, 0.3, 0.42, 0.6], // How much each deeper level darkens the tint
  CONTOUR: 0.055,
  GRID: 0.05,
  GRID_LABEL: 0.26,
  COAST: 0.5,
  LAND: 0.035,
  SEA_NAME: 0.21,

  // Cables at rest.
  CABLE: 0.42,
  CABLE_PLANNED: 0.24,
  CABLE_WIDTH: 0.85,
  DASH: [1.5, 4],
  OTHERS_WHILE_LIT: 0.62,      // The rest dim to this while one cable is lit

  // How much of each layer is taken away behind the name and standfirst (two
  // soft boxes, one inside the other), and behind the stamp and tabs.
  QUIET: { chart: [0.86, 0.6], live: [0.7, 0.4], pad: [26, 18], blur: 46, inner: 30 },
  BAND: { chart: 0.5, live: 0.34, pad: [8, 4], blur: 26 },
  EDGE_FADE: { side: 0.03, bottom: 0.16 },

  // The intro: cables draw themselves outward from Florida, once per session.
  INTRO: { hold: 0.3, stagger: 0.85, draw: [1.15, 1.7], ring: 0.5, key: "landing-station-intro" },

  // Light on the cables.
  PULSES: 13,
  PULSES_SMALL: 6,
  PULSE_SPEED: [24, 50],       // px per second
  PULSE_TAIL: [44, 70],        // px
  PULSE_GAP: [0.25, 1.1],      // Seconds between launches
  PULSE_FADE: 30,              // px over which a pulse fades in and out at a route's ends
  OUTWARD: 0.6,                // Share of pulses that leave Florida
  WEIGHT: { from: 1994, to: 2026, range: [0.5, 3] }, // Newer cables carry more light
  LIT_SPEED: 1.9,              // A lit cable's pulses run this much faster
  LIT_EXTRA: 4,                // and it gets up to this many more
  LIT_GAP: 0.55,
  RIPPLE: { life: 1.1, size: [2.5, 13], rest: 0.8 },

  // The sea's shimmer.
  SEA: { scale: 0.5, fps: 15, fps_small: 10, drift: [[5.5, 1.6], [-3.2, 2.4]], tile: [300, 410] },

  // Pointing.
  REACH: 20,
  REACH_TOUCH: 30,
  TIE: 5,
  LIGHT_IN: 0.26,
  LIGHT_OUT: 0.5,
  LABEL_SIZE: 10.5,
};

const PALETTES = {
  dark: {
    ink: [190, 212, 235], tint: [64, 128, 176, 0.3], amber: [255, 186, 84], core: [255, 240, 214],
    label: [238, 243, 247], shimmer: [150, 200, 236, 0.17], back: [8, 18, 27, 0.62],
  },
  light: {
    ink: [19, 35, 60], tint: [70, 110, 150, 0.34], amber: [176, 92, 6], core: [140, 66, 0],
    label: [19, 35, 60], shimmer: [56, 98, 142, 0.13], back: [238, 240, 243, 0.7],
  },
};
const FONT = '"IBM Plex Sans", system-ui, -apple-system, "Segoe UI", sans-serif';
const SEA_NAMES = [
  ["ATLANTIC OCEAN", [[-56, 26.2], [-62, 30.5], [-52, 23.5], [-66, 32], [-70.5, 29.5]]],
  ["CARIBBEAN SEA", [[-73.5, 14.7], [-69.5, 15.4], [-77.5, 16.2], [-66, 14.5], [-79.6, 15.7]]],
  ["GULF OF MEXICO", [[-90.5, 25], [-92.5, 23.6], [-89.5, 26.6]]],
  ["PACIFIC OCEAN", [[-112, 13], [-120, 20], [-104, 9], [-128, 26]]],
];

const clamp = (n, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));
const smooth = (n) => { const t = clamp(n); return t * t * (3 - 2 * t); };
const easeOut = (n) => 1 - (1 - clamp(n)) ** 3;
const easeInOut = (n) => { const t = clamp(n); return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2; };
const lerp = (a, b, t) => a + (b - a) * t;
const RAD = Math.PI / 180;
const KX = Math.cos(CONFIG.PARALLEL * RAD);
const rgba = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${Math.max(0, a).toFixed(3)})`;
const spacing = (ctx, px) => { if ("letterSpacing" in ctx) ctx.letterSpacing = `${px}px`; };

/* ------------------------------------------------------------------- DATA */

// A packed line or ring back to [lon, lat, lon, lat, ...] in degrees. The
// file stores hundredths of a degree, each point as its step from the last.
export function unpack(packed) {
  const out = new Float64Array(packed.length);
  let x = 0, y = 0;
  for (let i = 0; i < packed.length; i += 2) {
    x += packed[i]; y += packed[i + 1];
    out[i] = x / 100; out[i + 1] = y / 100;
  }
  return out;
}

// The projection. `miami` is where Miami falls, in CSS pixels; `degPx` is one
// degree of latitude in CSS pixels. Pure, for the tests.
export function makeView(width, height, miami, degPx) {
  const kx = degPx * KX;
  const { lon: lon0, lat: lat0 } = CONFIG.MIAMI;
  return {
    width, height, degPx, kx, miami,
    x: (lon) => miami[0] + (lon - lon0) * kx,
    y: (lat) => miami[1] - (lat - lat0) * degPx,
    project(lon, lat) { return [miami[0] + (lon - lon0) * kx, miami[1] - (lat - lat0) * degPx]; },
  };
}

// Where Miami goes and how big a degree is, for a hero of this size. `photo`
// is the portrait's box in hero pixels, or null. Pure, for the tests.
export function placeMap(width, height, photo, small) {
  if (small) {
    return { degPx: CONFIG.DEG_PX_SMALL, miami: [width * CONFIG.MIAMI_SMALL[0], photo ? photo.top + CONFIG.MIAMI_SMALL[1] : height * 0.12], beside: false };
  }
  const degPx = clamp(height / 36, ...CONFIG.DEG_PX);
  if (!photo) return { degPx, miami: [width * CONFIG.MIAMI_FALLBACK[0], height * CONFIG.MIAMI_FALLBACK[1]], beside: false };
  const { gap, drop, tuck, under, span, floor, least, min, max } = CONFIG.BESIDE;
  const centre = (photo.top + photo.bottom) / 2, radius = (photo.bottom - photo.top) / 2;
  // The map wants `span` degrees of sea east of Miami. It shrinks to `min`
  // pixels a degree before Miami gives up its place beside the photo.
  const need = floor * KX * min;
  const fit = (scale) => {
    let x = photo.right + gap * scale;
    if (width - x < need) x = Math.max(photo.right + tuck, width - need);
    if (width - x < need * least) return null;
    const tucked = clamp((photo.right + gap * scale - x) / (gap * scale - tuck));
    return { degPx: clamp((width - x) / (span * KX), min, max), miami: [x, centre + lerp(drop * scale, radius + under, tucked)], beside: true };
  };
  // The offsets were set for a small map, and grow with it.
  const first = fit(1);
  if (first) return fit(first.degPx / CONFIG.BESIDE.tuned) || first;
  return { degPx, miami: [photo.left - CONFIG.BELOW.gap, photo.bottom + CONFIG.BELOW.drop], beside: false };
}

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

/* ---------------------------------------------------------------- NETWORK
   Each cable becomes a small graph, in map units (degrees of latitude; a
   degree of longitude counts as KX of one). It is built once, when the data
   arrives, and only projected again when the hero changes size. */

const STEP = 0.14;   // Spacing of points along a cable, about two pixels
const SNAP = 0.09;   // Points this close are the same point
const HARD_TURN = Math.cos(55 * RAD);

// A polyline with its corners rounded: each bend runs between the midpoints
// of the two segments that meet there. Corners marked in `hard` stay sharp.
function rounded(points, hard) {
  if (points.length < 3) return points;
  const out = [points[0]];
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let from = points[0];
  for (let i = 1; i < points.length - 1; i++) {
    const corner = points[i];
    if (hard[i]) { if (out[out.length - 1] !== corner) out.push(corner); from = corner; continue; }
    const to = hard[i + 1] ? points[i + 1] : mid(corner, points[i + 1]);
    const n = Math.max(1, Math.ceil((Math.hypot(corner[0] - from[0], corner[1] - from[1]) + Math.hypot(to[0] - corner[0], to[1] - corner[1])) / (STEP / 2)));
    for (let s = 1; s < n; s++) {
      const t = s / n, u = 1 - t;
      out.push([u * u * from[0] + 2 * u * t * corner[0] + t * t * to[0], u * u * from[1] + 2 * u * t * corner[1] + t * t * to[1]]);
    }
    out.push(to);
    from = to;
  }
  const last = points[points.length - 1];
  if (out[out.length - 1] !== last) out.push(last);
  return out;
}

// Points every STEP along a polyline, keeping both ends.
function resample(points) {
  const out = [points[0]];
  let carry = 0;
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1], [bx, by] = points[i];
    const length = Math.hypot(bx - ax, by - ay);
    let t = STEP - carry;
    while (t < length) { out.push([ax + (bx - ax) * t / length, ay + (by - ay) * t / length]); t += STEP; }
    carry = length - (t - STEP);
  }
  const last = points[points.length - 1], tail = out[out.length - 1];
  if (out.length === 1 || Math.hypot(last[0] - tail[0], last[1] - tail[1]) > STEP * 0.4) out.push(last); else out[out.length - 1] = last;
  return out;
}

class Heap {
  constructor() { this.items = []; }
  get size() { return this.items.length; }
  push(cost, node) {
    const a = this.items; let i = a.length; a.push([cost, node]);
    while (i > 0) { const p = (i - 1) >> 1; if (a[p][0] <= a[i][0]) break; [a[p], a[i]] = [a[i], a[p]]; i = p; }
  }
  pop() {
    const a = this.items, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last; let i = 0;
      for (;;) {
        const l = i * 2 + 1, r = l + 1; let m = i;
        if (l < a.length && a[l][0] < a[m][0]) m = l;
        if (r < a.length && a[r][0] < a[m][0]) m = r;
        if (m === i) break;
        [a[m], a[i]] = [a[i], a[m]]; i = m;
      }
    }
    return top;
  }
}

// The graph of one cable: its points, how far each is from Florida along the
// cable, the strokes to draw it with (each running away from Florida, so the
// intro can draw them outward), and a route to every landing light can reach.
export function buildNetwork(cable) {
  const landings = cable.landings.map((l) => [l.lon * KX, l.lat]);
  const us = [], vs = [], grid = new Map();
  const nodeAt = (u, v) => {
    const cu = Math.floor(u / SNAP), cv = Math.floor(v / SNAP);
    let best = -1, bestD = SNAP * SNAP;
    for (let du = -1; du <= 1; du++) for (let dv = -1; dv <= 1; dv++) {
      const list = grid.get((cu + du + 8192) * 16384 + cv + dv + 8192);
      if (!list) continue;
      for (const n of list) { const d = (us[n] - u) ** 2 + (vs[n] - v) ** 2; if (d < bestD) { bestD = d; best = n; } }
    }
    if (best >= 0) return best;
    const n = us.length; us.push(u); vs.push(v);
    const key = (cu + 8192) * 16384 + cv + 8192;
    if (grid.has(key)) grid.get(key).push(n); else grid.set(key, [n]);
    return n;
  };

  const seqs = [];
  for (const packed of cable.paths) {
    const flat = unpack(packed), points = [];
    for (let i = 0; i < flat.length; i += 2) points.push([flat[i] * KX, flat[i + 1]]);
    // Ends, landings and real corners stay sharp; everything else is rounded.
    const hard = points.map((p, i) => {
      if (i === 0 || i === points.length - 1) return true;
      if (landings.some((l) => Math.hypot(l[0] - p[0], l[1] - p[1]) < 0.06)) return true;
      const a = points[i - 1], b = points[i + 1];
      const ux = p[0] - a[0], uy = p[1] - a[1], vx = b[0] - p[0], vy = b[1] - p[1];
      return (ux * vx + uy * vy) / (Math.hypot(ux, uy) * Math.hypot(vx, vy) || 1) < HARD_TURN;
    });
    const seq = [];
    for (const [u, v] of resample(rounded(points, hard))) { const n = nodeAt(u, v); if (seq[seq.length - 1] !== n) seq.push(n); }
    if (seq.length > 1) seqs.push(seq);
  }

  const count = us.length;
  const edges = Array.from({ length: count }, () => []);
  for (const seq of seqs) for (let i = 1; i < seq.length; i++) {
    const a = seq[i - 1], b = seq[i], w = Math.hypot(us[a] - us[b], vs[a] - vs[b]);
    edges[a].push([b, w]); edges[b].push([a, w]);
  }
  const landingNode = landings.map(([u, v]) => {
    let best = -1, bestD = Infinity;
    for (let n = 0; n < count; n++) { const d = (us[n] - u) ** 2 + (vs[n] - v) ** 2; if (d < bestD) { bestD = d; best = n; } }
    return [best, Math.sqrt(bestD)];
  });

  // Distance from Florida along the cable.
  const dist = new Float32Array(count).fill(Infinity), parent = new Int32Array(count).fill(-1);
  const loose = new Uint8Array(count);   // Reached only by jumping a gap in the data
  const heap = new Heap();
  cable.landings.forEach((l, i) => {
    const [n, d] = landingNode[i];
    if (l.florida && n >= 0 && d < 1.5 && dist[n] > 0) { dist[n] = 0; heap.push(0, n); }
  });
  if (!heap.size && count) { dist[0] = 0; heap.push(0, 0); }
  const settle = () => {
    while (heap.size) {
      const [cost, n] = heap.pop();
      if (cost > dist[n]) continue;
      for (const [m, w] of edges[n]) if (cost + w < dist[m]) { dist[m] = cost + w; parent[m] = n; loose[m] = loose[n]; heap.push(dist[m], m); }
    }
  };
  settle();
  // A piece the data leaves unconnected still gets drawn, after the nearest
  // connected point; light does not cross the gap.
  const ends = [...new Set(seqs.flatMap((seq) => [seq[0], seq[seq.length - 1]]))];
  for (let guard = 0; guard < 64; guard++) {
    let from = -1, to = -1, gap = Infinity;
    for (const n of ends) {
      if (dist[n] !== Infinity) continue;
      for (let m = 0; m < count; m++) {
        if (dist[m] === Infinity) continue;
        const d = (us[n] - us[m]) ** 2 + (vs[n] - vs[m]) ** 2;
        if (d < gap) { gap = d; from = m; to = n; }
      }
    }
    if (to < 0) break;
    dist[to] = dist[from] + Math.sqrt(gap); loose[to] = 1; heap.push(dist[to], to);
    settle();
  }

  // Strokes: each path cut wherever it turns back toward Florida, and turned
  // so that it always runs away.
  const pieces = [];
  for (const seq of seqs) {
    let start = 0, sign = 0;
    const flush = (end) => {
      if (end - start < 1) return;
      const piece = seq.slice(start, end + 1);
      if (dist[piece[0]] > dist[piece[piece.length - 1]]) piece.reverse();
      pieces.push(Int32Array.from(piece));
    };
    for (let i = 1; i < seq.length; i++) {
      const s = Math.sign(dist[seq[i]] - dist[seq[i - 1]]);
      if (s && sign && s !== sign) { flush(i - 1); start = i - 1; }
      if (s) sign = s;
    }
    flush(seq.length - 1);
  }

  const routes = [];
  cable.landings.forEach((l, i) => {
    const [n, d] = landingNode[i];
    if (l.florida || n < 0 || d > 0.8 || loose[n] || dist[n] === Infinity || dist[n] < STEP * 3) return;
    const nodes = [];
    for (let at = n; at >= 0; at = parent[at]) nodes.push(at);
    routes.push({ landing: i, nodes: Int32Array.from(nodes.reverse()) });
  });

  return {
    count, lon: Float32Array.from(us, (u) => u / KX), lat: Float32Array.from(vs), dist, pieces, routes,
    landingNode: landingNode.map(([n, d]) => (d < 0.8 ? n : -1)),
  };
}

/* ------------------------------------------------------------------ LAYERS */

function sizedCanvas(width, height) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, width); c.height = Math.max(1, height);
  return c;
}

// A soft-edged rounded box, drawn as the shadow of a box parked off canvas so
// only the blur lands. `k` is device pixels per CSS pixel.
function softBox(ctx, k, box, padX, padY, blur, alpha, colour = [0, 0, 0]) {
  if (!box || alpha <= 0) return;
  const off = 20000;
  ctx.save();
  ctx.shadowColor = rgba(colour, alpha);
  ctx.shadowBlur = blur * k;
  ctx.shadowOffsetX = off * k;
  ctx.fillStyle = "#000";
  ctx.beginPath();
  ctx.roundRect(box.left - padX - off, box.top - padY, box.right - box.left + padX * 2, box.bottom - box.top + padY * 2, 24);
  ctx.fill();
  ctx.restore();
}

const overlap = (a, b, pad = 0) => a.left < b.right + pad && a.right > b.left - pad && a.top < b.bottom + pad && a.bottom > b.top - pad;
const inside = (x, y, b, pad = 0) => x >= b.left - pad && x <= b.right + pad && y >= b.top - pad && y <= b.bottom + pad;

/* ------------------------------------------------------------------- CLASS */

export class LandingStation {
  constructor(hero, canvas, data) {
    this.hero = hero;
    this.chart = canvas;
    this.data = data;
    // The shimmer and the live layer sit on top of the chart, in that order.
    this.sea = canvas.cloneNode(false);
    this.live = canvas.cloneNode(false);
    this.layers = [this.chart, this.sea, this.live];
    this.ctx = this.live.getContext("2d");
    this.motion = matchMedia("(prefers-reduced-motion: reduce)");
    this.frame = 0;
    this.visible = true;
    this.clock = 0;
    this.pulses = [];
    this.ripples = [];
    this.lit = -1;               // The cable the pointer picked
    this.shown = -1;             // The cable whose light is on screen
    this.light = 0;              // 0 to 1
    this.draws = 0;
    this.cost = { frames: 0, total: 0, worst: 0 };
    this.tick = this.tick.bind(this);

    this.land = data.land.map(unpack);
    this.depths = data.depths.map((d) => d.rings.map(unpack));
    const { from, to, range } = CONFIG.WEIGHT;
    this.cables = data.cables.map((cable, index) => ({
      ...cable, index,
      net: buildNetwork(cable),
      far: farEnd(cable),
      title: cable.name.replace(/\s*\(.*?\)\s*/g, " ").trim(),
      weight: cable.planned ? 0 : lerp(range[0], range[1], clamp((cable.year - from) / (to - from))),
    }));
    // Landings shared by several cables are one mark on the map.
    const spots = new Map();
    for (const cable of this.cables) {
      cable.spots = cable.landings.map((l) => {
        const key = `${l.lon},${l.lat}`;
        if (!spots.has(key)) spots.set(key, { lon: l.lon, lat: l.lat, florida: l.florida, live: false, shownAt: -1, rippled: -9 });
        const spot = spots.get(key);
        if (!cable.planned) spot.live = true;
        return spot;
      });
      cable.marks = [...new Set(cable.spots)];
    }
    this.spots = [...spots.values()];
  }

  start() {
    if (!this.ctx || !this.chart.getContext("2d")) return false;
    this.chart.after(this.sea, this.live);
    const resync = () => this.sync();
    this.motion.addEventListener("change", () => { this.endIntro(); this.measure(true); });
    document.addEventListener("visibilitychange", resync);
    document.addEventListener("site:theme", () => this.measure(true));
    this.resizer = new ResizeObserver(() => this.measure());
    this.resizer.observe(this.hero);
    this.watcher = new IntersectionObserver(([entry]) => { this.visible = entry.isIntersecting; resync(); });
    this.watcher.observe(this.hero);
    // The quiet zone and Miami follow the headline, and the labels use the
    // site's sans, so measure again once the web fonts are in.
    document.fonts?.ready.then(() => this.measure(true));
    this.listen();

    // The intro plays once per session; after that the map starts drawn.
    let seen = false;
    try { seen = Boolean(sessionStorage.getItem(CONFIG.INTRO.key)); } catch { seen = false; }
    this.intro = this.reduced || seen ? null : { t: 0 };
    if (this.intro) for (const c of this.layers) c.classList.add("is-intro");
    this.measure(true);
    for (const c of this.layers) c.classList.add("is-live");
    return true;
  }

  get reduced() { return this.motion.matches; }
  get palette() { return document.documentElement.getAttribute("data-theme") === "light" ? PALETTES.light : PALETTES.dark; }

  canAnimate() { return !this.reduced && this.visible && !document.hidden && Boolean(this.view); }

  sync() {
    const run = this.canAnimate();
    if (run && !this.frame) { this.lastDraw = 0; this.frame = requestAnimationFrame(this.tick); }
    else if (!run && this.frame) { cancelAnimationFrame(this.frame); this.frame = 0; }
  }

  tick(now) {
    this.frame = 0;
    if (!this.canAnimate()) return;
    const step = 1000 / (this.small ? CONFIG.FPS_SMALL : CONFIG.FPS);
    if (!this.lastDraw || now - this.lastDraw >= step - 3) {
      const dt = this.lastDraw ? Math.min((now - this.lastDraw) / 1000, 0.1) : 0;
      this.lastDraw = now;
      const began = performance.now();
      this.advance(dt);
      this.draw();
      this.shimmer(dt);
      const took = performance.now() - began;
      this.cost.frames++; this.cost.total += took; if (took > this.cost.worst) this.cost.worst = took;
    }
    this.frame = requestAnimationFrame(this.tick);
  }

  // Average and worst time spent on a frame, in milliseconds.
  timing(reset = false) {
    const { frames, total, worst } = this.cost;
    if (reset) this.cost = { frames: 0, total: 0, worst: 0 };
    return { frames, average: frames ? total / frames : 0, worst };
  }

  /* --------------------------------------------------------------- sizing */

  // A box around an element's words (or the element itself), relative to the hero.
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
    const ratio = Math.min(devicePixelRatio || 1, CONFIG.MAX_DPR);
    const px = Math.round(width * ratio), py = Math.round(height * ratio);
    const theme = this.palette;
    if (!force && this.view && px === this.live.width && py === this.live.height && theme === this.theme) return;
    this.small = width < CONFIG.SMALL_WIDTH;
    this.ratio = ratio;
    this.theme = theme;
    this.heroBox = box;
    for (const c of [this.chart, this.live]) { c.width = px; c.height = py; }
    this.cableLayer = sizedCanvas(px, py);
    this.keepChart = sizedCanvas(px, py);
    this.keepLive = sizedCanvas(px, py);

    const h1 = this.boxOf("h1"), standfirst = this.boxOf(".standfirst"), photo = this.boxOf(".portrait img", false);
    const stamp = this.boxOf(".stamp", false), tabs = this.boxOf(".tabs", false);
    const { miami, degPx } = placeMap(width, height, photo, this.small);
    this.view = makeView(width, height, miami, degPx);
    this.boxes = {
      text: h1 && standfirst ? { left: Math.min(h1.left, standfirst.left), right: Math.max(h1.right, standfirst.right), top: h1.top, bottom: standfirst.bottom } : h1 || standfirst,
      band: stamp && tabs ? { left: stamp.left, right: stamp.right, top: stamp.top, bottom: tabs.bottom } : stamp || tabs,
      photo,
    };
    // Where a label may go: clear of the edges' fade, the words and the photo.
    this.stage = { left: 14, right: width - 40, top: 26, bottom: height * (1 - CONFIG.EDGE_FADE.bottom) - 4 };
    this.avoid = [photo, h1, standfirst, this.boxes.band].filter(Boolean);

    this.project();
    this.paintKeep(this.keepChart, "chart");
    this.paintKeep(this.keepLive, "live");
    this.paintChart();
    this.paintCables();
    this.placeSeaNames();
    this.sizeSea();

    this.lit = this.shown = -1;
    this.light = 0;
    this.pulses = [];
    this.ripples = [];
    this.nextPulse = 0;
    this.labels = new Map();
    if (!this.reduced && !this.intro) this.seed();
    this.draw();
    this.shimmer(0, true);
    this.sync();
  }

  // Every cable's points in pixels, its routes cut where they leave the
  // screen, and a grid of points for finding the cable under the pointer.
  project() {
    const { view } = this, { width, height } = view;
    const on = (x, y, pad) => x >= -pad && x <= width + pad && y >= -pad && y <= height + pad;
    const cell = this.gridCell = 32;
    this.gridCols = Math.ceil(width / cell) + 1;
    this.grid = new Map();
    for (const spot of this.spots) { spot.x = view.x(spot.lon); spot.y = view.y(spot.lat); spot.on = on(spot.x, spot.y, 4); }
    let longest = 0;
    for (const cable of this.cables) {
      const { net } = cable, n = net.count;
      const x = cable.x = new Float32Array(n), y = cable.y = new Float32Array(n);
      let reach = 0;
      for (let i = 0; i < n; i++) {
        x[i] = view.x(net.lon[i]); y[i] = view.y(net.lat[i]);
        if (!on(x[i], y[i], 24)) continue;
        if (net.dist[i] > reach && net.dist[i] !== Infinity) reach = net.dist[i];
        if (i % 2 === 0 && on(x[i], y[i], 0)) {
          const key = Math.floor(y[i] / cell) * this.gridCols + Math.floor(x[i] / cell);
          const list = this.grid.get(key);
          if (list) list.push(cable.index, i); else this.grid.set(key, [cable.index, i]);
        }
      }
      cable.reach = reach;        // How far from Florida the cable is still on screen
      if (reach > longest) longest = reach;
      cable.strokes = net.pieces.filter((piece) => { for (const i of piece) if (on(x[i], y[i], 8)) return true; return false; });
      cable.homes = cable.spots.filter((s) => s.florida);
      cable.home = cable.homes[0] || null;
      cable.end = view.project(cable.far.lon, cable.far.lat);

      const seen = new Set();
      cable.routes = [];
      cable.routeTo = new Map();
      for (const route of net.routes) {
        const { nodes } = route;
        let cut = nodes.length;
        for (let i = 0; i < nodes.length; i++) if (!on(x[nodes[i]], y[nodes[i]], 40)) { cut = i + 1; break; }
        const made = this.makeRoute(cable, nodes.subarray(0, cut), cut === nodes.length ? cable.spots[route.landing] : null);
        cable.routeTo.set(route.landing, made);
        const key = nodes[cut - 1];
        if (cable.planned || made.total < 60 || seen.has(key)) continue;
        seen.add(key);
        cable.routes.push(made);
      }
    }
    // The intro's order: a sweep around Florida, north first, then clockwise.
    const { hold, stagger, draw, ring } = CONFIG.INTRO;
    const bearing = (c) => { const h = c.home || { x: view.miami[0], y: view.miami[1] }; return (Math.atan2(c.end[0] - h.x, -(c.end[1] - h.y)) + Math.PI * 2) % (Math.PI * 2); };
    const order = [...this.cables].sort((a, b) => bearing(a) - bearing(b));
    order.forEach((cable, i) => {
      cable.delay = hold + stagger * i / Math.max(1, order.length - 1);
      cable.duration = lerp(draw[0], draw[1], longest ? cable.reach / longest : 0);
    });
    this.introLength = hold + stagger + draw[1] + ring;
  }

  makeRoute(cable, nodes, spot) {
    const n = nodes.length, x = new Float32Array(n), y = new Float32Array(n), at = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      x[i] = cable.x[nodes[i]]; y[i] = cable.y[nodes[i]];
      if (i) at[i] = at[i - 1] + Math.hypot(x[i] - x[i - 1], y[i] - y[i - 1]);
    }
    // The Florida mark the route starts from.
    let from = null, near = Infinity;
    for (const s of cable.homes) { const d = Math.hypot(s.x - x[0], s.y - y[0]); if (d < near) { near = d; from = s; } }
    return { x, y, at, total: n ? at[n - 1] : 0, spot, from };
  }

  /* -------------------------------------------------------- static layers */

  trace(ctx, ring) {
    const { view } = this;
    ctx.moveTo(view.x(ring[0]), view.y(ring[1]));
    for (let i = 2; i < ring.length; i += 2) ctx.lineTo(view.x(ring[i]), view.y(ring[i + 1]));
    ctx.closePath();
  }

  // What of a layer survives: all of it in the open, less behind the words,
  // nothing at the hero's bottom and side edges.
  paintKeep(canvas, layer) {
    const { width, height } = this.view, k = this.ratio, ctx = canvas.getContext("2d");
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = "destination-out";
    const { QUIET, BAND, EDGE_FADE } = CONFIG, { text, band } = this.boxes;
    softBox(ctx, k, text, QUIET.pad[0], QUIET.pad[1], QUIET.blur, QUIET[layer][0]);
    softBox(ctx, k, text, 0, 0, QUIET.inner, QUIET[layer][1]);
    softBox(ctx, k, band, BAND.pad[0], BAND.pad[1], BAND.blur, BAND[layer]);
    const fade = (x0, y0, x1, y1, rect) => {
      const g = ctx.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,1)");
      ctx.fillStyle = g; ctx.fillRect(...rect);
    };
    const b = height * EDGE_FADE.bottom, s = width * EDGE_FADE.side;
    fade(0, height - b, 0, height, [0, height - b, width, b + 1]);
    fade(s, 0, 0, 0, [0, 0, s, height]);
    fade(width - s, 0, width, 0, [width - s, 0, s, height]);
    ctx.globalCompositeOperation = "source-over";
  }

  // The chart: the sea tinted by depth, contour hairlines, the grid, the land
  // and the coast. Drawn once per size and theme.
  paintChart() {
    const { view, theme } = this, { width, height } = view, k = this.ratio;
    const ink = (a) => rgba(theme.ink, a);

    // The tint is lightest on the shelves; each deeper level takes some away.
    const water = sizedCanvas(this.chart.width, this.chart.height), w = water.getContext("2d");
    w.setTransform(k, 0, 0, k, 0, 0);
    // Only inside the window the depth data covers; beyond it the sea is unknown.
    const { west, east, south, north } = this.data.box;
    w.fillStyle = rgba(theme.tint, theme.tint[3]);
    w.fillRect(view.x(west), view.y(north), view.x(east) - view.x(west), view.y(south) - view.y(north));
    w.globalCompositeOperation = "destination-out";
    this.depths.forEach((rings, level) => {
      w.fillStyle = `rgba(0,0,0,${CONFIG.DEPTH_CUT[level] ?? 0.3})`;
      w.beginPath();
      for (const ring of rings) this.trace(w, ring);
      w.fill("evenodd");
    });
    w.fillStyle = "#000";
    w.beginPath();
    for (const ring of this.land) this.trace(w, ring);
    w.fill();

    const ctx = this.chart.getContext("2d");
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(water, 0, 0, width, height);
    ctx.lineJoin = "round";
    ctx.strokeStyle = ink(CONFIG.CONTOUR);
    ctx.lineWidth = 0.5;
    for (const rings of this.depths.slice(0, 6)) {
      ctx.beginPath();
      for (const ring of rings) this.trace(ctx, ring);
      ctx.stroke();
    }
    // Sea and contours fade out toward the edge of that window, so it never
    // shows as a line on a very wide screen.
    this.fadeWindow(ctx);
    // The grid, every ten degrees, on whole pixels so the hairlines stay crisp.
    const lons = [], lats = [];
    ctx.strokeStyle = ink(CONFIG.GRID);
    ctx.beginPath();
    for (let lon = -170; lon <= 10; lon += 10) { const x = Math.round(view.x(lon)) + 0.5; if (x < 0 || x > width) continue; lons.push([lon, x]); ctx.moveTo(x, 0); ctx.lineTo(x, height); }
    for (let lat = -40; lat <= 60; lat += 10) { const y = Math.round(view.y(lat)) + 0.5; if (y < 0 || y > height) continue; lats.push([lat, y]); ctx.moveTo(0, y); ctx.lineTo(width, y); }
    ctx.stroke();
    ctx.fillStyle = ink(CONFIG.LAND);
    ctx.beginPath();
    for (const ring of this.land) this.trace(ctx, ring);
    ctx.fill();
    ctx.strokeStyle = ink(CONFIG.COAST);
    ctx.lineWidth = 0.7;
    ctx.stroke();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "destination-in";
    ctx.drawImage(this.keepChart, 0, 0);
    ctx.globalCompositeOperation = "source-over";

    // Grid labels sit at the frame's edge, where nothing else is.
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.font = `400 9px ${FONT}`;
    spacing(ctx, 1);
    ctx.fillStyle = ink(CONFIG.GRID_LABEL);
    ctx.textBaseline = "alphabetic";
    const free = (x, y) => !this.avoid.some((b) => inside(x, y, b, 14));
    const side = width * CONFIG.EDGE_FADE.side;
    ctx.textAlign = "left";
    for (const [lon, x] of lons) {
      if (x < side || x + 44 > width - side || !free(x + 20, 12)) continue;
      ctx.fillText(lon === 0 ? "0°" : `${Math.abs(lon)}°${lon < 0 ? "W" : "E"}`, x + 5, 15);
    }
    ctx.textAlign = "right";
    for (const [lat, y] of lats) {
      if (y < 30 || y > this.stage.bottom || !free(width - 30, y - 6)) continue;
      ctx.fillText(lat === 0 ? "0°" : `${Math.abs(lat)}°${lat > 0 ? "N" : "S"}`, width - 10, y - 5);
    }
    spacing(ctx, 0);
    ctx.textAlign = "left";
  }

  // Rubs out whatever is drawn toward the edges of the depth data's window.
  fadeWindow(ctx) {
    const { view } = this, { west, east, south, north } = this.data.box;
    const bx = [view.x(west), view.x(east)], by = [view.y(north), view.y(south)], soft = 70;
    const edge = (x0, y0, x1, y1, rect) => {
      const g = ctx.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0, "#000"); g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g; ctx.fillRect(...rect);
    };
    ctx.globalCompositeOperation = "destination-out";
    edge(bx[0], 0, bx[0] + soft, 0, [bx[0] - 2, by[0] - 2, soft + 2, by[1] - by[0] + 4]);
    edge(bx[1], 0, bx[1] - soft, 0, [bx[1] - soft, by[0] - 2, soft + 2, by[1] - by[0] + 4]);
    edge(0, by[0], 0, by[0] + soft, [bx[0] - 2, by[0] - 2, bx[1] - bx[0] + 4, soft + 2]);
    edge(0, by[1], 0, by[1] - soft, [bx[0] - 2, by[1] - soft, bx[1] - bx[0] + 4, soft + 2]);
    ctx.globalCompositeOperation = "source-over";
  }

  // One cable's strokes, as far from Florida as `reach` (map units).
  strokeCable(ctx, cable, reach) {
    const { x, y, net } = cable, d = net.dist;
    ctx.beginPath();
    for (const piece of cable.strokes) {
      let prev = piece[0];
      if (d[prev] > reach) continue;
      ctx.moveTo(x[prev], y[prev]);
      for (let i = 1; i < piece.length; i++) {
        const n = piece[i];
        if (d[n] <= reach) { ctx.lineTo(x[n], y[n]); prev = n; continue; }
        const t = (reach - d[prev]) / (d[n] - d[prev] || 1);
        ctx.lineTo(lerp(x[prev], x[n], t), lerp(y[prev], y[n], t));
        break;
      }
    }
    ctx.stroke();
  }

  restStyle(ctx, cable) {
    ctx.strokeStyle = rgba(this.theme.ink, cable.planned ? CONFIG.CABLE_PLANNED : CONFIG.CABLE);
    ctx.lineWidth = CONFIG.CABLE_WIDTH;
    ctx.setLineDash(cable.planned ? CONFIG.DASH : []);
  }

  // A landing mark: a small open ring the cable stops at, or a solid dot for
  // a Florida end. The ring is cleared first so the line does not run through it.
  mark(ctx, spot, alpha, colour, size = 1, strong = false) {
    if (!spot.on || alpha <= 0) return;
    ctx.globalAlpha = alpha;
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "#000";
    ctx.beginPath(); ctx.arc(spot.x, spot.y, 2.4 * size, 0, 7); ctx.fill();
    ctx.globalCompositeOperation = "source-over";
    if (spot.florida) {
      ctx.fillStyle = rgba(colour, 0.9);
      ctx.beginPath(); ctx.arc(spot.x, spot.y, 1.7 * size, 0, 7); ctx.fill();
    } else {
      ctx.strokeStyle = rgba(colour, strong ? 1 : spot.live ? 0.68 : 0.4);
      ctx.lineWidth = strong ? 1 : 0.85;
      ctx.beginPath(); ctx.arc(spot.x, spot.y, 1.9 * size, 0, 7); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  // All the cables at rest, with their landing marks, kept as one picture.
  paintCables() {
    const { width, height } = this.view, k = this.ratio, ctx = this.cableLayer.getContext("2d");
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    for (const cable of this.cables) { this.restStyle(ctx, cable); this.strokeCable(ctx, cable, Infinity); }
    ctx.setLineDash([]);
    for (const spot of this.spots) this.mark(ctx, spot, 1, this.theme.ink);
  }

  // Each sea's name goes at the first of its spots that is on stage and
  // clear of the words and the photo.
  placeSeaNames() {
    const { view, ctx, stage } = this;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.font = `400 10px ${FONT}`;
    spacing(ctx, 5);
    this.seaNames = [];
    for (const [text, places] of SEA_NAMES) {
      const w = ctx.measureText(text).width;
      for (const [lon, lat] of places) {
        const [x, y] = view.project(lon, lat);
        const box = { left: x - w / 2, right: x + w / 2, top: y - 10, bottom: y + 4 };
        if (box.left < stage.left + 10 || box.right > stage.right - 10 || box.top < stage.top + 16 || box.bottom > stage.bottom) continue;
        if (this.avoid.some((b) => overlap(box, b, 12))) continue;
        this.seaNames.push({ text, x, y, box, alpha: 1 });
        break;
      }
    }
    spacing(ctx, 0);
    ctx.restore();
  }

  /* ---------------------------------------------------------------- light */

  // Start with light already spread along the cables, as if it had been
  // running a while.
  seed() {
    const count = this.small ? CONFIG.PULSES_SMALL : CONFIG.PULSES;
    for (let n = 0; n < count; n++) { const p = this.launch(-1, true); if (p) this.pulses.push(p); }
  }

  ready(cable) { return !this.intro || this.intro.t >= cable.delay + cable.duration; }

  launch(only = -1, scatter = false, extra = false) {
    const pool = (only >= 0 ? [this.cables[only]] : this.cables).filter((c) => c.routes.length && this.ready(c));
    if (!pool.length) return null;
    // Newer cables carry more light; a cable already busy is passed over.
    const busy = (c) => this.pulses.reduce((n, p) => n + (p.cable === c.index && !p.extra ? 1 : 0), 0);
    let total = 0;
    const weights = pool.map((c) => { const w = c.weight / (1 + busy(c) * 1.6); total += w; return w; });
    let pick = Math.random() * total, cable = pool[0];
    for (let i = 0; i < pool.length; i++) { pick -= weights[i]; if (pick <= 0) { cable = pool[i]; break; } }
    // Longer routes are picked more often: they are on screen longer.
    let sum = 0;
    for (const r of cable.routes) sum += r.total;
    let at = Math.random() * sum, route = cable.routes[0];
    for (const r of cable.routes) { at -= r.total; if (at <= 0) { route = r; break; } }
    const [slow, fast] = CONFIG.PULSE_SPEED, [short, long] = CONFIG.PULSE_TAIL;
    const pace = Math.random();
    const dir = Math.random() < CONFIG.OUTWARD ? 1 : -1;
    return {
      cable: cable.index, route, dir, extra,
      speed: lerp(slow, fast, pace) * (this.small ? 0.85 : 1),
      tail: lerp(short, long, pace),
      s: scatter ? Math.random() * route.total : dir > 0 ? 0 : route.total,
    };
  }

  ripple(spot, strength) {
    if (!spot || !spot.on || this.clock - spot.rippled < CONFIG.RIPPLE.rest) return;
    spot.rippled = this.clock;
    this.ripples.push({ spot, born: this.clock, strength });
  }

  endIntro() {
    this.intro = null;
    for (const c of this.layers) c.classList.remove("is-intro");
  }

  // How far along a cable the intro has drawn: -1 before it starts, Infinity
  // once it is done (or when there is no intro).
  introReach(cable) {
    if (!this.intro) return Infinity;
    const t = (this.intro.t - cable.delay) / cable.duration;
    if (t >= 1) return Infinity;
    return t <= 0 ? -1 : easeInOut(t) * (cable.reach + STEP);
  }

  advance(dt) {
    this.clock += dt;
    const { intro } = this;
    if (intro) {
      if (!intro.t) { try { sessionStorage.setItem(CONFIG.INTRO.key, "1"); } catch { /* Private mode: the intro plays again next time. */ } }
      intro.t += dt;
      for (const cable of this.cables) {
        const reach = this.introReach(cable);
        cable.spots.forEach((spot, i) => {
          if (spot.shownAt >= 0) return;
          const node = cable.net.landingNode[i];
          const arrived = spot.florida ? intro.t > CONFIG.INTRO.hold * 0.5 : node >= 0 ? cable.net.dist[node] <= reach : reach === Infinity;
          if (arrived) spot.shownAt = intro.t;
        });
      }
      if (intro.t >= this.introLength) this.endIntro();
    }

    // The light fades out on the old cable before it comes up on the new one.
    if (this.shown !== this.lit && this.light <= 0) this.shown = this.lit;
    const target = this.shown === this.lit && this.lit >= 0 ? 1 : 0;
    const rate = dt / (target > this.light ? CONFIG.LIGHT_IN : this.lit >= 0 ? CONFIG.LIGHT_OUT * 0.4 : CONFIG.LIGHT_OUT);
    this.light = target > this.light ? Math.min(1, this.light + rate) : Math.max(0, this.light - rate);
    const glow = smooth(this.light);

    for (const p of this.pulses) {
      const quick = p.cable === this.shown ? 1 + (CONFIG.LIT_SPEED - 1) * glow : 1;
      p.s += p.dir * p.speed * quick * dt;
      if (p.dir > 0 && p.s >= p.route.total) { p.done = true; if (p.route.spot) this.ripple(p.route.spot, p.cable === this.shown ? 1 : 0.7); }
      else if (p.dir < 0 && p.s <= 0) { p.done = true; this.ripple(p.route.from, 0.5); }
    }
    this.pulses = this.pulses.filter((p) => !p.done);
    this.ripples = this.ripples.filter((r) => this.clock - r.born < CONFIG.RIPPLE.life);

    const want = this.small ? CONFIG.PULSES_SMALL : CONFIG.PULSES;
    const base = this.pulses.reduce((n, p) => n + (p.extra ? 0 : 1), 0);
    if (base < want && this.clock >= this.nextPulse) {
      const p = this.launch();
      if (p) this.pulses.push(p);
      const [a, b] = CONFIG.PULSE_GAP;
      this.nextPulse = this.clock + lerp(a, b, Math.random()) * (base < want * 0.6 ? 0.4 : 1);
    }
    // A lit cable gets busier.
    if (this.lit >= 0 && this.shown === this.lit && this.clock >= (this.nextExtra || 0)) {
      const extras = this.pulses.reduce((n, p) => n + (p.extra && p.cable === this.lit ? 1 : 0), 0);
      if (extras < CONFIG.LIT_EXTRA) { const p = this.launch(this.lit, false, true); if (p) this.pulses.push(p); }
      this.nextExtra = this.clock + CONFIG.LIT_GAP * lerp(0.7, 1.4, Math.random());
    }

    // A sea's name steps aside while a label sits on it.
    const label = this.light > 0 && this.shown >= 0 ? this.labelFor(this.cables[this.shown]) : null;
    for (const name of this.seaNames) {
      const hidden = label && overlap(name.box, label.box, 10);
      name.alpha = clamp(name.alpha + (hidden ? -1 : 1) * dt / 0.3);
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
  near(px, py, reach) {
    const cell = this.gridCell, best = new Map();
    for (let gy = Math.floor((py - reach) / cell); gy <= Math.floor((py + reach) / cell); gy++) {
      for (let gx = Math.max(0, Math.floor((px - reach) / cell)); gx <= Math.min(this.gridCols - 1, Math.floor((px + reach) / cell)); gx++) {
        const list = this.grid.get(gy * this.gridCols + gx);
        if (!list) continue;
        for (let i = 0; i < list.length; i += 2) {
          const cable = this.cables[list[i]], n = list[i + 1];
          const d = Math.hypot(cable.x[n] - px, cable.y[n] - py);
          if (d <= reach && d < (best.get(cable) ?? Infinity)) best.set(cable, d);
        }
      }
    }
    return [...best].map(([cable, d]) => ({ cable, d })).sort((a, b) => a.d - b.d);
  }

  point(clientX, clientY, tap) {
    if (!this.view || this.intro) return;
    const box = this.hero.getBoundingClientRect();
    const x = clientX - box.left, y = clientY - box.top;
    const found = this.near(x, y, tap ? CONFIG.REACH_TOUCH : CONFIG.REACH);
    if (!found.length) { this.setLit(-1); return; }
    const tied = found.filter((f) => f.d - found[0].d <= CONFIG.TIE).map((f) => f.cable);
    let pick;
    const again = tap && this.lastTap && Math.hypot(x - this.lastTap[0], y - this.lastTap[1]) < 14;
    if (again && tied.length > 1) {
      const at = tied.findIndex((c) => c.index === this.lit);
      pick = tied[(at + 1) % tied.length];
    } else if (tied.some((c) => c.index === this.lit)) {
      pick = this.cables[this.lit];
    } else if (tied.length > 1) {
      // Equally near: the cable that heads the way the pointer is from Florida.
      const bearing = (c) => {
        if (!c.home) return Infinity;
        const a = Math.atan2(c.end[1] - c.home.y, c.end[0] - c.home.x) - Math.atan2(y - c.home.y, x - c.home.x);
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
    this.nextExtra = 0;
    if (!this.frame) {
      // Nothing is animating (reduced motion, or paused): switch at once.
      this.shown = index;
      this.light = index >= 0 ? 1 : 0;
      const label = index >= 0 ? this.labelFor(this.cables[index]) : null;
      for (const name of this.seaNames) name.alpha = label && overlap(name.box, label.box, 10) ? 0 : 1;
      this.draw();
    }
  }

  /* --------------------------------------------------------------- labels */

  // Where a cable's label goes, worked out once per size. The label names the
  // far end: beside its mark if that is on stage, otherwise where the cable
  // leaves the stage on its way there, with an arrow.
  labelFor(cable) {
    if (this.labels.has(cable.index)) return this.labels.get(cable.index);
    const { stage, avoid, ctx } = this, size = CONFIG.LABEL_SIZE;
    const city = cable.far.place.toUpperCase();
    const note = `${cable.title}  ·  ${cable.planned ? "planned " : ""}${cable.year}`;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.font = `500 ${size}px ${FONT}`;
    spacing(ctx, 1.5);
    const cityWidth = ctx.measureText(city).width;
    ctx.font = `400 ${size}px ${FONT}`;
    spacing(ctx, 0.3);
    const noteWidth = ctx.measureText(note).width;
    spacing(ctx, 0);
    ctx.restore();

    const clear = (x, y) => inside(x, y, stage) && !avoid.some((b) => inside(x, y, b, 6));
    const farIndex = cable.landings.indexOf(cable.far);
    const route = cable.routeTo.get(farIndex);
    const endSpot = cable.spots[farIndex];
    // Anchors to try: the far end itself, or else points back along the way
    // to it, starting from where the cable leaves the stage.
    const anchors = [];
    if (endSpot && clear(endSpot.x, endSpot.y)) anchors.push({ x: endSpot.x, y: endSpot.y, arrow: null });
    else if (route && route.x.length > 1) {
      let last = -1;
      for (let i = 0; i < route.x.length; i++) {
        if (clear(route.x[i], route.y[i])) last = i;
        else if (last >= 0) break;
      }
      for (let i = last, back = 0; i > 0 && back < 6; i -= 12, back++) {
        const j = Math.max(0, i - 4);
        anchors.push({ x: route.x[i], y: route.y[i], arrow: Math.atan2(route.y[i] - route.y[j], route.x[i] - route.x[j]) });
      }
    }
    if (!anchors.length) {
      // No route to follow: the point of the cable nearest its far end.
      let best = -1, bestD = Infinity;
      for (let i = 0; i < cable.net.count; i++) {
        if (!clear(cable.x[i], cable.y[i])) continue;
        const d = Math.hypot(cable.x[i] - cable.end[0], cable.y[i] - cable.end[1]);
        if (d < bestD) { bestD = d; best = i; }
      }
      if (best < 0) { this.labels.set(cable.index, null); return null; }
      anchors.push({ x: cable.x[best], y: cable.y[best], arrow: Math.atan2(cable.end[1] - cable.y[best], cable.end[0] - cable.x[best]) });
    }

    const height = size * 2 + 9;
    let pick = null, top = -Infinity;
    anchors.forEach((anchor, order) => {
      const lead = anchor.arrow === null ? 0 : 15;
      const width = Math.max(cityWidth + lead, noteWidth);
      for (const gap of [14, 26, 42]) {
        for (const [dx, dy] of [[1, 0], [-1, 0], [1, -1], [-1, -1], [1, 1], [-1, 1], [0, -1], [0, 1]]) {
          const left = dx > 0 ? anchor.x + gap : dx < 0 ? anchor.x - gap - width : anchor.x - width / 2;
          const up = gap * (dx ? 0.7 : 1);
          const topY = dy === 0 ? anchor.y - height / 2 : dy < 0 ? anchor.y - up - height : anchor.y + up;
          const box = { left, right: left + width, top: topY, bottom: topY + height };
          if (box.left < stage.left || box.right > stage.right || box.top < stage.top || box.bottom > stage.bottom) continue;
          let score = -gap * 0.3 - order * 14 - (dy > 0 ? 3 : 0) - (dx === 0 ? 2 : 0);
          for (const b of avoid) if (overlap(box, b, 8)) score -= 200;
          // Clear air around the lit cable itself, up to a point.
          let air = 18;
          for (let i = 0; i < cable.net.count; i += 2) {
            const ex = Math.max(box.left - cable.x[i], 0, cable.x[i] - box.right), ey = Math.max(box.top - cable.y[i], 0, cable.y[i] - box.bottom);
            const d = Math.hypot(ex, ey);
            if (d < air) { air = d; if (!air) break; }
          }
          score += air * 2;
          // And not on top of other landings' marks, where there is a choice.
          for (const spot of this.spots) if (spot.on && inside(spot.x, spot.y, box, 3)) score -= 6;
          if (score > top) { top = score; pick = { anchor, box, lead, beside: dy === 0 }; }
        }
      }
    });
    if (!pick) { this.labels.set(cable.index, null); return null; }
    const { anchor, box } = pick;
    // The way the label slides in: away from its anchor. A label set level
    // with a landing's mark also gets a short leader from the mark.
    const tx = clamp(anchor.x, box.left, box.right), ty = clamp(anchor.y, box.top + 5, box.bottom - 5);
    const length = Math.hypot(tx - anchor.x, ty - anchor.y) || 1;
    const ux = (tx - anchor.x) / length, uy = (ty - anchor.y) / length;
    const label = {
      city, note, box, lead: pick.lead, arrow: anchor.arrow, anchor,
      leader: anchor.arrow === null && pick.beside && length > 13 ? [anchor.x + ux * 6, anchor.y, tx - ux * 5, anchor.y] : null,
      slide: [ux, uy],
    };
    this.labels.set(cable.index, label);
    return label;
  }

  drawLabel(ctx, cable, level) {
    const label = this.labelFor(cable);
    if (!label || level <= 0) return;
    const { theme } = this, size = CONFIG.LABEL_SIZE;
    // The words slide the last few pixels into place as they fade in.
    const rise = easeOut(level), shift = (1 - rise) * 7;
    const x = label.box.left - label.slide[0] * shift, y = label.box.top - label.slide[1] * shift;
    // A soft patch of the page's own colour, so the words stay clean over the chart.
    softBox(ctx, this.ratio, label.box, 6, 4, 9, theme.back[3] * smooth(level), theme.back);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    if (label.leader) {
      const [x0, y0, x1, y1] = label.leader, t = easeOut(level * 1.4);
      ctx.strokeStyle = rgba(theme.amber, 0.75 * rise);
      ctx.lineWidth = 0.75;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(lerp(x0, x1, t), lerp(y0, y1, t)); ctx.stroke();
    }
    const words = smooth((level - 0.15) / 0.85);
    ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    if (label.arrow !== null) {
      ctx.save();
      ctx.translate(x + 5, y + size * 0.66);
      ctx.rotate(label.arrow);
      ctx.strokeStyle = rgba(theme.amber, words);
      ctx.lineWidth = 1.05;
      ctx.beginPath(); ctx.moveTo(-4.6, 0); ctx.lineTo(3.4, 0); ctx.moveTo(0.4, -3); ctx.lineTo(3.4, 0); ctx.lineTo(0.4, 3); ctx.stroke();
      ctx.restore();
    }
    ctx.font = `500 ${size}px ${FONT}`;
    spacing(ctx, 1.5);
    ctx.fillStyle = rgba(theme.label, 0.96 * words);
    ctx.fillText(label.city, x + label.lead, y + size);
    ctx.font = `400 ${size}px ${FONT}`;
    spacing(ctx, 0.3);
    ctx.fillStyle = rgba(theme.ink, (theme === PALETTES.light ? 0.66 : 0.6) * smooth((level - 0.3) / 0.7));
    ctx.fillText(label.note, x, y + size * 2 + 5);
    spacing(ctx, 0);
  }

  /* -------------------------------------------------------------- drawing */

  // The glow at the head of a pulse, drawn once and stamped.
  sprite(lit) {
    const key = `${lit ? "lit" : "rest"}:${this.theme === PALETTES.light ? "light" : "dark"}:${this.ratio}`;
    this.sprites ||= new Map();
    if (this.sprites.has(key)) return this.sprites.get(key);
    const { theme } = this, r = lit ? 15 : 10, k = this.ratio;
    const c = sizedCanvas(Math.ceil(r * 2 * k), Math.ceil(r * 2 * k)), g = c.getContext("2d");
    g.setTransform(k, 0, 0, k, 0, 0);
    const halo = g.createRadialGradient(r, r, 0, r, r, r);
    halo.addColorStop(0, rgba(theme.amber, lit ? 0.7 : 0.5));
    halo.addColorStop(0.3, rgba(theme.amber, lit ? 0.24 : 0.15));
    halo.addColorStop(1, rgba(theme.amber, 0));
    g.fillStyle = halo;
    g.fillRect(0, 0, r * 2, r * 2);
    g.fillStyle = rgba(theme.core, 0.96);
    g.beginPath(); g.arc(r, r, lit ? 1.45 : 1.1, 0, 7); g.fill();
    const made = { canvas: c, r };
    this.sprites.set(key, made);
    return made;
  }

  // The point `s` pixels along a route, with the index of the point before it.
  along(route, s) {
    const { at, x, y } = route;
    let lo = 0, hi = at.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (at[mid] <= s) lo = mid; else hi = mid; }
    const t = clamp((s - at[lo]) / (at[hi] - at[lo] || 1));
    return [lerp(x[lo], x[hi], t), lerp(y[lo], y[hi], t), lo];
  }

  // A pulse: a tail that fades out behind a small glowing head.
  drawPulse(ctx, p, glow) {
    const { route } = p, { theme } = this;
    const edge = smooth(Math.min(p.s, route.total - p.s) / CONFIG.PULSE_FADE);
    if (edge <= 0.01) return;
    const mine = p.cable === this.shown;
    const lit = mine ? glow : 0;
    // While another cable is lit, the rest of the traffic steps back a little.
    const alpha = edge * (mine ? lerp(0.82, 1, glow) : lerp(0.82, 0.55, glow));
    const back = clamp(p.s - p.dir * p.tail * (1 + 0.5 * lit), 0, route.total);
    const [hx, hy, hi] = this.along(route, p.s), [tx, ty, ti] = this.along(route, back);
    const g = ctx.createLinearGradient(tx, ty, hx, hy);
    g.addColorStop(0, rgba(theme.amber, 0));
    g.addColorStop(1, rgba(theme.amber, alpha));
    ctx.strokeStyle = g;
    ctx.lineWidth = lerp(1.25, 1.7, lit);
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    if (p.dir > 0) for (let i = ti + 1; i <= hi; i++) ctx.lineTo(route.x[i], route.y[i]);
    else for (let i = ti; i > hi; i--) ctx.lineTo(route.x[i], route.y[i]);
    ctx.lineTo(hx, hy);
    ctx.stroke();
    const stamp = (sprite, a) => {
      if (a <= 0.01) return;
      ctx.globalAlpha = a;
      ctx.drawImage(sprite.canvas, hx - sprite.r, hy - sprite.r, sprite.r * 2, sprite.r * 2);
    };
    stamp(this.sprite(false), alpha * (1 - lit));
    stamp(this.sprite(true), alpha * lit);
    ctx.globalAlpha = 1;
  }

  draw() {
    const { ctx, view, theme, intro } = this;
    if (!view) return;
    const { width, height } = view, k = this.ratio;
    const glow = smooth(this.light);
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, width, height);
    ctx.lineJoin = "round"; ctx.lineCap = "round";

    ctx.font = `400 10px ${FONT}`;
    spacing(ctx, 5);
    ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    for (const name of this.seaNames) {
      if (name.alpha <= 0) continue;
      ctx.fillStyle = rgba(theme.ink, CONFIG.SEA_NAME * smooth(name.alpha));
      ctx.fillText(name.text, name.x, name.y);
    }
    spacing(ctx, 0);

    if (intro) {
      // The cables draw themselves; each mark fades in as its cable arrives.
      for (const cable of this.cables) {
        const reach = this.introReach(cable);
        if (reach < 0) continue;
        this.restStyle(ctx, cable);
        this.strokeCable(ctx, cable, reach);
      }
      ctx.setLineDash([]);
      for (const spot of this.spots) if (spot.shownAt >= 0) this.mark(ctx, spot, smooth((intro.t - spot.shownAt) / CONFIG.INTRO.ring), theme.ink);
    } else {
      ctx.globalAlpha = lerp(1, CONFIG.OTHERS_WHILE_LIT, glow);
      ctx.drawImage(this.cableLayer, 0, 0, width, height);
      ctx.globalAlpha = 1;
    }

    const { life, size } = CONFIG.RIPPLE;
    for (const r of this.ripples) {
      const t = (this.clock - r.born) / life;
      ctx.strokeStyle = rgba(theme.amber, 0.5 * r.strength * (1 - t) ** 2);
      ctx.lineWidth = lerp(1.1, 0.5, t);
      ctx.beginPath(); ctx.arc(r.spot.x, r.spot.y, lerp(size[0], size[1], easeOut(t)), 0, 7); ctx.stroke();
    }

    const cable = this.shown >= 0 && glow > 0 ? this.cables[this.shown] : null;
    if (cable) {
      // A wide soft stroke under a thin bright one.
      ctx.setLineDash([]);
      ctx.strokeStyle = rgba(theme.amber, 0.16 * glow);
      ctx.lineWidth = 5.5;
      this.strokeCable(ctx, cable, Infinity);
      ctx.strokeStyle = rgba(theme.amber, 0.92 * glow);
      ctx.lineWidth = 1.15;
      ctx.setLineDash(cable.planned ? [2, 4] : []);
      this.strokeCable(ctx, cable, Infinity);
      ctx.setLineDash([]);
      for (const spot of cable.marks) this.mark(ctx, spot, glow, theme.amber, 1.15, true);
    }
    for (const p of this.pulses) this.drawPulse(ctx, p, glow);

    // Quiet behind the words, and gone at the edges.
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "destination-in";
    ctx.drawImage(this.keepLive, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.setTransform(k, 0, 0, k, 0, 0);
    if (cable) this.drawLabel(ctx, cable, this.light);
    this.draws++;
  }

  /* -------------------------------------------------------------- the sea */

  sizeSea() {
    const { SEA } = CONFIG, { width, height } = this.view;
    const w = Math.max(1, Math.round(width * SEA.scale)), h = Math.max(1, Math.round(height * SEA.scale));
    this.sea.width = w; this.sea.height = h;
    const ctx = this.seaCtx = this.sea.getContext("2d");
    // Where the shimmer may show: the water, as far as the chart shows it.
    const mask = this.seaMask = sizedCanvas(w, h), m = mask.getContext("2d");
    const { view } = this, { west, east, south, north } = this.data.box;
    m.setTransform(SEA.scale, 0, 0, SEA.scale, 0, 0);
    m.fillStyle = "#000";
    m.fillRect(view.x(west), view.y(north), view.x(east) - view.x(west), view.y(south) - view.y(north));
    this.fadeWindow(m);
    m.globalCompositeOperation = "destination-out";
    m.fillStyle = "#000";
    m.beginPath();
    for (const ring of this.land) this.trace(m, ring);
    m.fill();
    m.setTransform(1, 0, 0, 1, 0, 0);
    m.globalCompositeOperation = "destination-in";
    m.drawImage(this.keepChart, 0, 0, w, h);
    // Two tiles of soft blobs. Where they overlap as they drift past each
    // other, the water lifts a touch.
    const [r, g, b] = this.theme.shimmer;
    this.tiles = SEA.tile.map((size, which) => {
      const s = Math.max(8, Math.round(size * SEA.scale)), tile = sizedCanvas(s, s), t = tile.getContext("2d");
      let seed = 7 + which * 131;
      const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let n = 0; n < 9; n++) {
        const cx = random() * s, cy = random() * s, radius = s * lerp(0.16, 0.34, random()), strength = lerp(0.45, 0.95, random());
        for (const ox of [-s, 0, s]) for (const oy of [-s, 0, s]) {
          const blob = t.createRadialGradient(cx + ox, cy + oy, 0, cx + ox, cy + oy, radius);
          blob.addColorStop(0, `rgba(${r},${g},${b},${strength})`);
          blob.addColorStop(1, `rgba(${r},${g},${b},0)`);
          t.fillStyle = blob;
          t.fillRect(cx + ox - radius, cy + oy - radius, radius * 2, radius * 2);
        }
      }
      return { pattern: ctx.createPattern(tile, "repeat"), size: s };
    });
    this.seaClock ||= 0;
    this.seaWait = 0;
  }

  shimmer(dt, force = false) {
    const { SEA } = CONFIG, ctx = this.seaCtx;
    if (!ctx) return;
    const { width: w, height: h } = this.sea;
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    if (this.reduced) { ctx.clearRect(0, 0, w, h); return; }
    this.seaClock += dt;
    this.seaWait -= dt;
    if (!force && this.seaWait > 0) return;
    this.seaWait = 1 / (this.small ? SEA.fps_small : SEA.fps);
    ctx.clearRect(0, 0, w, h);
    this.tiles.forEach(({ pattern, size }, which) => {
      const [vx, vy] = SEA.drift[which];
      const ox = ((this.seaClock * vx * SEA.scale) % size + size) % size, oy = ((this.seaClock * vy * SEA.scale) % size + size) % size;
      ctx.globalCompositeOperation = which ? "destination-in" : "source-over";
      ctx.fillStyle = pattern;
      ctx.save();
      ctx.translate(ox, oy);
      ctx.fillRect(-ox, -oy, w, h);
      ctx.restore();
    });
    ctx.globalCompositeOperation = "destination-in";
    ctx.globalAlpha = this.theme.shimmer[3];
    ctx.drawImage(this.seaMask, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  remove() { for (const c of this.layers) c.remove(); }
}

/* ------------------------------------------------------------------- MOUNT */

async function mount() {
  const hero = document.querySelector('.hero[data-hero="landing-station"]');
  const canvas = hero && hero.querySelector("canvas.landing-station");
  if (!canvas) return;
  try {
    const response = await fetch(new URL("./landing-station-data.json?v=2", import.meta.url));
    if (!response.ok) throw new Error(String(response.status));
    const station = new LandingStation(hero, canvas, await response.json());
    if (!station.start()) station.remove();
    else window.landingStation = station;
  } catch (error) {
    // Without the map the hero keeps its plain background.
    canvas.remove();
    if (location.hostname === "localhost") console.warn("landing station:", error);
  }
}

if (typeof document !== "undefined") mount();
