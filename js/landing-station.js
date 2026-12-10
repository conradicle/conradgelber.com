/* Landing Station: the homepage hero background. A depth chart of the
   Atlantic and the Caribbean with the real submarine cables in service that
   land in Florida, and a slow light travelling along each one. Visual only:
   the light is not live traffic.

   At rest it frames Florida beside the portrait. A pinch over the hero (or
   ctrl and the scroll wheel) zooms out to the whole basin, a drag pans, a
   double click goes there and back, and it eases home on its own. Plain
   scrolling is left alone. Pointing at, tapping or arrowing onto a cable
   lights it and names it in one line.

   One canvas. What does not move is drawn once, offscreen:
     chart   the sea tinted by depth, contours, grid, land and coast, already
             quietened behind the words. Redrawn when a new view settles.
     cables  every cable at rest, the landing marks and NAP of the Americas.
     wide    the chart for everywhere a view can reach, at the widest zoom, so
             a zoom in progress is shown by scaling one picture.
   Each frame copies those, adds the sea's shimmer, the pulses and the lit
   cable, and takes the moving parts down behind the words.

   Data: js/landing-station-data.json, built by scripts/build-landing-station.mjs. */

/* ------------------------------------------------------------------ TUNING
   Sizes are CSS pixels, times are seconds, brightness is 0 to 1. */
export const CONFIG = {
  FPS: 60,
  FPS_SMALL: 30,               // Phones and touch screens
  SMALL_WIDTH: 700,
  MAX_DPR: 2,
  MAX_PIXELS: 12e6,            // No canvas holds more device pixels than this

  // Equirectangular, true to scale at 22N.
  MIAMI: { lon: -80.2, lat: 25.8 },
  PARALLEL: 22,
  DEG_PX: [15, 19],            // One degree of latitude, from hero height / 36
  DEG_PX_SMALL: 12,
  // Where Miami goes at rest. Beside the portrait when there is room to its
  // right: the photo then covers the American South East, where no cable
  // runs. As the room runs out, Miami tucks in under the photo's right
  // shoulder. With no room at all, it goes below and left.
  BESIDE: { gap: 50, drop: 80, tuck: -20, under: 40, span: 21, floor: 14, least: 0.78, min: 13, max: 14.5, tuned: 13.7 },
  BELOW: { gap: 56, drop: 18 },
  MIAMI_FALLBACK: [0.66, 0.45], // Share of the hero, if the portrait is missing
  MIAMI_SMALL: [0.72, 10],      // Phones: share of width, and px below the portrait's top

  // Zooming out. The widest view holds this box; a view's centre may stray
  // ROAM degrees past the rest and basin views.
  BASIN: { west: -100, east: -60, south: -12, north: 35 },
  WIDEST: 0.8,                 // The widest view is at least this much smaller than rest
  ROAM: 9,
  GLIDE: 0.9,                  // A zoom there or back
  HOME: 1.4,                   // Easing home on its own
  IDLE: { leave: 2.5, touch: 8, still: 40 }, // Quiet time before easing home
  SETTLE: 0.14,                // A view still this long is drawn sharp
  WHEEL: 0.01,

  // The chart.
  DEPTH_CUT: [0.3, 0.26, 0.24, 0.24, 0.3, 0.42, 0.6], // How much each deeper level darkens the tint
  CONTOUR: 0.055,
  GRID: 0.05,
  GRID_LABEL: 0.26,
  COAST: 0.5,
  LAND: 0.035,
  SEA_NAME: 0.21,

  // Cables at rest. Beyond the rest view they step down to under half.
  CABLE: 0.42,
  CABLE_WIDTH: 0.85,
  FAR: [1, 0.8, 0.62, 0.45],
  FAR_STEP: 1.4,               // Degrees outside the rest view per step
  NAP: 0.8,
  OTHERS_WHILE_LIT: 0.62,      // The rest dim to this while one cable is lit

  // How much of the moving layer (and of the chart) is taken away behind the
  // name and standfirst (two soft boxes, one inside the other), and behind
  // the stamp and tabs: a soft scrim of the hero's own navy.
  QUIET: { chart: [0.86, 0.6], live: [0.76, 0.45], pad: [26, 18], blur: 46, inner: 30 },
  BAND: { chart: 0.5, live: 0.45, pad: [8, 4], blur: 26 },
  EDGE_FADE: { side: 0.03, bottom: 0.16 },

  // The intro: cables draw themselves outward from Florida, once per session.
  INTRO: { hold: 0.3, stagger: 0.85, draw: [1.15, 1.7], ring: 0.5, key: "landing-station-intro" },

  // One light per cable, each on its own clock.
  PULSE_SPEED: [20, 32],       // px per second at rest
  PULSE_TAIL: [44, 66],        // px
  PULSE_REST: [0.8, 4.5],      // Seconds between runs
  PULSE_ALPHA: 0.74,
  PULSE_FADE: 30,              // px over which a pulse fades in and out at a run's ends
  PULSE_MIN: 50,               // px of cable on screen a run needs
  OUTWARD: 0.6,                // Share of runs that leave Florida
  LIT_SPEED: 1.6,              // A lit cable's light runs this much faster
  RIPPLE: { life: 1.1, size: [2.5, 13], rest: 0.8 },

  // The sea's shimmer.
  SEA: { scale: 0.5, fps: 15, fps_small: 10, drift: [[5.5, 1.6], [-3.2, 2.4]], tile: [300, 410], fade: 0.5 },

  // Pointing.
  REACH: 20,
  REACH_TOUCH: 36,
  TIE: 5,
  LIGHT_IN: 0.26,
  LIGHT_OUT: 0.5,
  LABEL_SIZE: 11,
};

const PALETTES = {
  dark: {
    ink: [190, 212, 235], tint: [64, 128, 176, 0.3], amber: [255, 186, 84], core: [255, 240, 214],
    label: [238, 243, 247], shimmer: [150, 200, 236, 0.17], back: [8, 18, 27, 0.72],
  },
  light: {
    ink: [19, 35, 60], tint: [70, 110, 150, 0.34], amber: [176, 92, 6], core: [140, 66, 0],
    label: [19, 35, 60], shimmer: [56, 98, 142, 0.13], back: [238, 240, 243, 0.8],
  },
};
const FONT = '"IBM Plex Sans", system-ui, -apple-system, "Segoe UI", sans-serif';
const SEA_NAMES = [
  ["ATLANTIC OCEAN", [[-56, 26.2], [-62, 30.5], [-52, 23.5], [-66, 32], [-70.5, 29.5]]],
  ["CARIBBEAN SEA", [[-73.5, 14.7], [-69.5, 15.4], [-77.5, 16.2], [-66, 14.5], [-79.6, 15.7]]],
  ["GULF OF MEXICO", [[-90.5, 25], [-92.5, 23.6], [-89.5, 26.6]]],
  ["PACIFIC OCEAN", [[-112, 13], [-120, 20], [-104, 9], [-128, 26]]],
];
const HINT = "Arrow keys: next cable. Minus: zoom out. Plus: back. Esc: clear.";

const clamp = (n, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));
const smooth = (n) => { const t = clamp(n); return t * t * (3 - 2 * t); };
const easeOut = (n) => 1 - (1 - clamp(n)) ** 3;
const easeInOut = (n) => { const t = clamp(n); return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2; };
const lerp = (a, b, t) => a + (b - a) * t;
const RAD = Math.PI / 180;
const KX = Math.cos(CONFIG.PARALLEL * RAD);
const rgba = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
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

/* ------------------------------------------------------------------- VIEWS
   A camera is the point at the hero's centre and how many CSS pixels one
   degree of latitude takes. The projection is a flat equirectangular one, so
   a view is only a scale and an offset. Pure, for the tests. */

export function viewFrom(width, height, cam) {
  const deg = cam.deg, kx = deg * KX;
  const x0 = width / 2 - cam.lon * kx, y0 = height / 2 + cam.lat * deg;
  return {
    width, height, degPx: deg, kx, x0, y0,
    x: (lon) => x0 + lon * kx,
    y: (lat) => y0 - lat * deg,
    project: (lon, lat) => [x0 + lon * kx, y0 - lat * deg],
    lon: (x) => (x - x0) / kx,
    lat: (y) => (y0 - y) / deg,
  };
}

// The camera that puts Miami at `miami`, with `degPx` to a degree.
export function restCamera(width, height, miami, degPx) {
  const { lon, lat } = CONFIG.MIAMI;
  return { lon: lon - (miami[0] - width / 2) / (degPx * KX), lat: lat + (miami[1] - height / 2) / degPx, deg: degPx };
}

export function makeView(width, height, miami, degPx) {
  return { ...viewFrom(width, height, restCamera(width, height, miami, degPx)), miami };
}

// The widest view: the whole basin inside the hero, and always a real step
// out from rest.
export function basinCamera(width, height, rest) {
  const { west, east, south, north } = CONFIG.BASIN;
  const fit = Math.min(width / ((east - west) * KX), height / (north - south));
  return { lon: (west + east) / 2, lat: (south + north) / 2, deg: Math.min(fit, rest.deg * CONFIG.WIDEST) };
}

// Where a view's centre may go: around the rest and basin views.
export function roamArea(rest, basin) {
  const r = CONFIG.ROAM;
  return {
    west: Math.min(rest.lon, basin.lon) - r / KX, east: Math.max(rest.lon, basin.lon) + r / KX,
    south: Math.min(rest.lat, basin.lat) - r, north: Math.max(rest.lat, basin.lat) + r,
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

// A cable's line in the label: its name, the year it entered service, and
// where it runs, from its Florida landings to its far end.
export function cableLine(cable) {
  const home = [...new Set(cable.landings.filter((l) => l.florida).map((l) => l.name))];
  return `${cable.short || cable.name}, ${cable.year}, ${home.join(" and ")} FL to ${farEnd(cable).place}`;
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
  c.width = Math.max(1, Math.round(width)); c.height = Math.max(1, Math.round(height));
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
const HOME_AT = { z: 0, lon: 0, lat: 0 }, WIDE_AT = { z: 1, lon: 0, lat: 0 };
const sameCam = (a, b) => Boolean(a && b) && Math.abs(a.lon - b.lon) < 1e-4 && Math.abs(a.lat - b.lat) < 1e-4 && Math.abs(a.deg / b.deg - 1) < 1e-4;

/* ------------------------------------------------------------------- CLASS */

export class LandingStation {
  constructor(hero, canvas, data) {
    this.hero = hero;
    this.canvas = canvas;
    this.data = data;
    this.ctx = canvas.getContext("2d");
    this.motion = matchMedia("(prefers-reduced-motion: reduce)");
    this.coarse = matchMedia("(pointer: coarse)");
    this.frame = 0;
    this.pending = 0;
    this.visible = true;
    this.clock = 0;
    this.pulses = [];
    this.ripples = [];
    this.lit = -1;               // The cable picked
    this.shown = -1;             // The cable whose light is on screen
    this.light = 0;              // 0 to 1
    this.by = "pointer";         // What picked it: "pointer" or "key"
    this.pointer = null;         // Where the pointer last was, in hero pixels
    this.touches = new Map();
    this.seaAlpha = 0;
    this.draws = 0;
    this.cost = { frames: 0, total: 0, worst: 0 };
    this.tick = this.tick.bind(this);

    this.land = data.land.map(unpack);
    this.depths = data.depths.map((d) => d.rings.map(unpack));
    this.cables = data.cables.filter((c) => !c.planned).map((cable, index) => {
      const net = buildNetwork(cable);
      // Every run the light can make, measured in map units (degrees of
      // latitude; a degree of longitude counts as KX of one).
      const routes = net.routes.map(({ landing, nodes }) => {
        const at = new Float32Array(nodes.length);
        for (let i = 1; i < nodes.length; i++) {
          const a = nodes[i - 1], b = nodes[i];
          at[i] = at[i - 1] + Math.hypot((net.lon[b] - net.lon[a]) * KX, net.lat[b] - net.lat[a]);
        }
        return { landing, nodes, at, total: at[nodes.length - 1] || 0, vis: 0 };
      }).filter((r) => r.total > 0.8);
      return { ...cable, index, net, routes, far: farEnd(cable), line: cableLine(cable) };
    });
    // Landings shared by several cables are one mark on the map.
    const spots = new Map();
    for (const cable of this.cables) {
      cable.spots = cable.landings.map((l) => {
        const key = `${l.lon},${l.lat}`;
        if (!spots.has(key)) spots.set(key, { lon: l.lon, lat: l.lat, florida: l.florida, shownAt: -1, rippled: -9 });
        return spots.get(key);
      });
      cable.marks = [...new Set(cable.spots)];
      cable.homes = cable.spots.filter((s) => s.florida);
      cable.home = cable.homes[0] || null;
      for (const route of cable.routes) {
        route.spot = cable.spots[route.landing];
        const n = route.nodes[0];
        let near = Infinity;
        for (const s of cable.homes) { const d = Math.hypot(s.lon - cable.net.lon[n], s.lat - cable.net.lat[n]); if (d < near) { near = d; route.from = s; } }
      }
    }
    this.spots = [...spots.values()];
    this.nap = data.nap ? { ...data.nap, florida: true, on: false } : null;
  }

  start() {
    if (!this.ctx) return false;
    // Out of the flow whatever the stylesheet says, so the canvas can never
    // push the hero taller and be sized up again in a loop.
    Object.assign(this.canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%" });
    this.say = document.createElement("p");
    this.say.className = "skip";
    this.say.setAttribute("aria-live", "polite");
    this.hero.append(this.say);

    this.motion.addEventListener("change", () => { this.endIntro(); this.jumpHome(); this.measure(true); });
    document.addEventListener("visibilitychange", () => { if (document.hidden) this.jumpHome(); this.sync(); });
    document.addEventListener("site:theme", () => this.measure(true));
    this.resizer = new ResizeObserver(() => {
      if (this.resizing) return;
      this.resizing = requestAnimationFrame(() => { this.resizing = 0; this.measure(); });
    });
    this.resizer.observe(this.hero);
    this.watcher = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      if (!this.visible) this.jumpHome();
      this.sync();
    });
    this.watcher.observe(this.hero);
    // The quiet zone and Miami follow the headline, and the labels use the
    // site's sans, so measure again once the web fonts are in.
    document.fonts?.ready.then(() => this.measure(true));
    this.listen();

    // The intro plays once per session; after that the map starts drawn.
    let seen = false;
    try { seen = Boolean(sessionStorage.getItem(CONFIG.INTRO.key)); } catch { seen = false; }
    this.intro = this.reduced || seen ? null : { t: 0 };
    if (this.intro) this.canvas.classList.add("is-intro");
    this.measure(true);
    this.canvas.classList.add("is-live");
    // The wide picture is only needed once someone zooms; make it while idle.
    (window.requestIdleCallback || ((f) => setTimeout(f, 1500)))(() => { if (!this.wide && this.size) this.buildWide(); });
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

  // One frame, when nothing is animating (reduced motion, or paused).
  redraw() {
    if (this.frame || this.pending) return;
    this.pending = requestAnimationFrame(() => { this.pending = 0; this.draw(); });
  }

  tick(now) {
    this.frame = 0;
    if (!this.canAnimate()) return;
    const step = 1000 / (this.small || this.coarse.matches ? CONFIG.FPS_SMALL : CONFIG.FPS);
    if (!this.lastDraw || now - this.lastDraw >= step - 3) {
      const dt = this.lastDraw ? Math.min((now - this.lastDraw) / 1000, 0.1) : 0;
      this.lastDraw = now;
      const began = performance.now();
      this.advance(dt);
      this.shimmer(dt);
      this.draw();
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
    // The canvas is out of the flow, so the hero's height never depends on
    // it. The cap is a backstop in case that ever stops being true.
    const width = Math.round(box.width), height = Math.round(Math.min(box.height, Math.max(innerHeight * 2, 1600)));
    if (width <= 0 || height <= 0) return;
    const ratio = Math.min(devicePixelRatio || 1, CONFIG.MAX_DPR, Math.sqrt(CONFIG.MAX_PIXELS / (width * height)));
    const px = Math.round(width * ratio), py = Math.round(height * ratio);
    const theme = this.palette;
    if (!force && this.view && px === this.canvas.width && py === this.canvas.height && theme === this.theme) return;
    const at = this.at && !this.atHome() ? this.at : HOME_AT;
    this.small = width < CONFIG.SMALL_WIDTH;
    this.ratio = ratio;
    this.theme = theme;
    this.heroBox = box;
    this.size = [width, height];
    this.canvas.width = px; this.canvas.height = py;
    for (const name of ["layer", "chartCache", "cableCache", "keepChart", "keepLive"]) this[name] = sizedCanvas(px, py);
    this.wide = null;
    this.sprites = null;

    const h1 = this.boxOf("h1"), standfirst = this.boxOf(".standfirst"), photo = this.boxOf(".portrait img", false);
    const stamp = this.boxOf(".stamp", false), tabs = this.boxOf(".tabs", false);
    const { miami, degPx } = placeMap(width, height, photo, this.small);
    this.home = restCamera(width, height, miami, degPx);
    this.basin = basinCamera(width, height, this.home);
    this.area = roamArea(this.home, this.basin);
    this.homeView = viewFrom(width, height, this.home);
    this.boxes = {
      text: h1 && standfirst ? { left: Math.min(h1.left, standfirst.left), right: Math.max(h1.right, standfirst.right), top: h1.top, bottom: standfirst.bottom } : h1 || standfirst,
      band: stamp && tabs ? { left: stamp.left, right: stamp.right, top: stamp.top, bottom: tabs.bottom } : stamp || tabs,
      photo,
      name: h1,
    };
    // Where a sea's name may go: clear of the edges' fade.
    this.stage = { left: 14, right: width - 40, top: 26, bottom: height * (1 - CONFIG.EDGE_FADE.bottom) - 4 };
    this.avoid = [photo, h1, standfirst, this.boxes.band].filter(Boolean);

    this.paintKeep(this.keepChart, "chart");
    this.paintKeep(this.keepLive, "live");
    this.prepareCables();
    this.glide = null;
    this.place(at);
    this.settle();

    this.lit = this.shown = -1;
    this.light = 0;
    this.ripples = [];
    this.pulses = [];
    if (!this.reduced && !this.intro) this.seed();
    this.draw();
    this.sync();
  }

  // What only changes with the hero's size: each cable's points at rest (for
  // the intro), how far from the rest view each point lies, and the paths
  // the cables are stroked with, in map units.
  prepareCables() {
    const view = this.homeView, { width, height } = view;
    const west = view.lon(0), east = view.lon(width), north = view.lat(0), south = view.lat(height);
    const on = (x, y, pad) => x >= -pad && x <= width + pad && y >= -pad && y <= height + pad;
    let longest = 0;
    for (const cable of this.cables) {
      const { net } = cable, n = net.count;
      const far = cable.farStep = new Uint8Array(n);
      let reach = 0;
      for (let i = 0; i < n; i++) {
        const lon = net.lon[i], lat = net.lat[i];
        const out = Math.max((west - lon) * KX, (lon - east) * KX, south - lat, lat - north, 0);
        far[i] = out <= 0 ? 0 : Math.min(CONFIG.FAR.length - 1, Math.ceil(out / CONFIG.FAR_STEP));
        if (on(view.x(lon), view.y(lat), 24) && net.dist[i] > reach && net.dist[i] !== Infinity) reach = net.dist[i];
      }
      cable.reach = reach;        // How far from Florida the cable is still on screen at rest
      if (reach > longest) longest = reach;
      // One path per step of strength, plus one of the whole cable for when it is lit.
      cable.parts = CONFIG.FAR.map(() => new Path2D());
      cable.all = new Path2D();
      for (const piece of net.pieces) {
        const last = new Int32Array(CONFIG.FAR.length).fill(-1);
        cable.all.moveTo(net.lon[piece[0]] * KX, net.lat[piece[0]]);
        for (let i = 1; i < piece.length; i++) {
          const a = piece[i - 1], b = piece[i], step = Math.max(far[a], far[b]), path = cable.parts[step];
          if (last[step] !== a) path.moveTo(net.lon[a] * KX, net.lat[a]);
          path.lineTo(net.lon[b] * KX, net.lat[b]);
          last[step] = b;
          cable.all.lineTo(net.lon[b] * KX, net.lat[b]);
        }
      }
    }
    // The intro's order, and the keyboard's: a sweep around Florida, north first, then clockwise.
    const { hold, stagger, draw, ring } = CONFIG.INTRO;
    const bearing = (c) => {
      const h = c.home ? view.project(c.home.lon, c.home.lat) : view.project(CONFIG.MIAMI.lon, CONFIG.MIAMI.lat), e = view.project(c.far.lon, c.far.lat);
      return (Math.atan2(e[0] - h[0], -(e[1] - h[1])) + Math.PI * 2) % (Math.PI * 2);
    };
    this.order = [...this.cables].sort((a, b) => bearing(a) - bearing(b));
    this.order.forEach((cable, i) => {
      cable.delay = hold + stagger * i / Math.max(1, this.order.length - 1);
      cable.duration = lerp(draw[0], draw[1], longest ? cable.reach / longest : 0);
    });
    this.introLength = hold + stagger + draw[1] + ring;
  }

  /* --------------------------------------------------------------- camera */

  // Where the view is: `z` runs from the rest view (0) to the basin (1) along
  // a straight path, and `lon`, `lat` are a drag's offset from that path. A
  // pinch moves along the path; pinching back in also takes the offset away.
  atHome() { return this.at.z <= 0 && Math.abs(this.at.lon) < 1e-4 && Math.abs(this.at.lat) < 1e-4; }
  isSettled() { return sameCam(this.settled, this.cam); }

  pathAt(z) {
    const { home, basin } = this, e = smooth(z);
    return { lon: lerp(home.lon, basin.lon, e), lat: lerp(home.lat, basin.lat, e), deg: home.deg * (basin.deg / home.deg) ** z };
  }

  // Inside the roaming area, and with the view's edges a few degrees inside
  // the data's window (the rest view always counts as inside).
  clampCam(cam) {
    const { area, home } = this, deg = cam.deg, { east, south, north } = this.data.box;
    const halfLon = this.size[0] / 2 / (deg * KX), halfLat = this.size[1] / 2 / deg;
    const lonMax = Math.min(area.east, Math.max(east - 3 - halfLon, home.lon));
    const latMin = Math.max(area.south, Math.min(south + 3 + halfLat, home.lat)), latMax = Math.min(area.north, Math.max(north - 3 - halfLat, home.lat));
    return { lon: clamp(cam.lon, area.west, lonMax), lat: latMin > latMax ? home.lat : clamp(cam.lat, latMin, latMax), deg };
  }

  // Moves the view. The sharp layers are redrawn once it has been still a moment.
  place(at) {
    const z = clamp(at.z), base = this.pathAt(z);
    this.cam = this.clampCam({ lon: base.lon + at.lon, lat: base.lat + at.lat, deg: base.deg });
    this.at = { z, lon: this.cam.lon - base.lon, lat: this.cam.lat - base.lat };
    this.view = viewFrom(this.size[0], this.size[1], this.cam);
    this.reproject();
    this.settleSoon();
    this.redraw();
  }

  // Draws the sharp layers once the view has been still a moment, and not
  // while a finger or the mouse is still holding it.
  settleSoon() {
    clearTimeout(this.settling);
    this.settling = setTimeout(() => {
      if (this.touches.size || this.drag) this.settleSoon();
      else if (!this.glide) this.settle();
    }, CONFIG.SETTLE * 1000);
  }

  glideTo(at, seconds) {
    if (this.intro) this.endIntro();
    if (at.z === this.at.z && at.lon === this.at.lon && at.lat === this.at.lat) return;
    if (this.reduced || !this.canAnimate()) { this.jumpTo(at); return; }
    this.glide = { from: { ...this.at }, to: at, t: 0, seconds };
  }

  jumpTo(at) {
    this.glide = null;
    this.place(at);
    this.settle();
  }

  jumpHome() {
    clearTimeout(this.idle);
    if (this.home && !this.atHome()) this.jumpTo(HOME_AT);
  }

  zoomAt(x, y, factor) {
    if (!this.view || !Number.isFinite(factor) || factor <= 0) return;
    if (this.intro) this.endIntro();
    if (this.reduced) {
      // No animation: a pinch out jumps to the basin, a pinch in jumps home.
      this.nudge = (this.nudge || 0) + Math.log(factor);
      if (Math.abs(this.nudge) > 0.12) { this.jumpTo(this.nudge < 0 ? WIDE_AT : HOME_AT); this.nudge = 0; }
      return;
    }
    const { at } = this, z = clamp(at.z - Math.log(factor) / Math.log(this.home.deg / this.basin.deg));
    const keep = z < at.z && at.z > 0 ? z / at.z : 1;
    this.glide = null;
    this.place({ z, lon: at.lon * keep, lat: at.lat * keep });
  }

  panBy(dx, dy) {
    if (!this.view || (!dx && !dy)) return;
    if (this.intro) this.endIntro();
    this.glide = null;
    const { at, cam } = this;
    this.place({ z: at.z, lon: at.lon - dx / (cam.deg * KX), lat: at.lat + dy / cam.deg });
  }

  // Someone is using the map: wait a while before easing home.
  interact(seconds = CONFIG.IDLE.still) {
    clearTimeout(this.idle);
    this.idle = setTimeout(() => this.goHome(), seconds * 1000);
  }

  goHome(seconds = CONFIG.HOME) {
    if (this.drag || this.touches.size || this.focused) return;
    this.glideTo(HOME_AT, seconds);
  }

  /* -------------------------------------------------------------- project */

  // Every point in pixels for the current view, and how far along each run
  // the light can go before it leaves the screen.
  reproject() {
    const { view } = this, { width, height } = view;
    const on = (x, y, pad) => x >= -pad && x <= width + pad && y >= -pad && y <= height + pad;
    for (const spot of this.spots) { spot.x = view.x(spot.lon); spot.y = view.y(spot.lat); spot.on = on(spot.x, spot.y, 4); }
    if (this.nap) { this.nap.x = view.x(this.nap.lon); this.nap.y = view.y(this.nap.lat); this.nap.on = on(this.nap.x, this.nap.y, 4); }
    for (const cable of this.cables) {
      const { net } = cable, n = net.count;
      const x = cable.x ||= new Float32Array(n), y = cable.y ||= new Float32Array(n);
      for (let i = 0; i < n; i++) { x[i] = view.x(net.lon[i]); y[i] = view.y(net.lat[i]); }
      cable.end = view.project(cable.far.lon, cable.far.lat);
      for (const route of cable.routes) {
        const { nodes, at } = route;
        let vis = route.total;
        for (let i = 0; i < nodes.length; i++) if (!on(x[nodes[i]], y[nodes[i]], 40)) { vis = at[i]; break; }
        route.vis = vis;
      }
    }
  }

  // reproject(), plus a grid of points for finding the cable under the pointer.
  project() {
    this.reproject();
    const { view } = this, { width, height } = view, cell = this.gridCell = 32;
    this.gridCols = Math.ceil(width / cell) + 1;
    this.grid = new Map();
    for (const cable of this.cables) {
      const { x, y } = cable;
      for (let i = 0; i < x.length; i += 2) {
        if (x[i] < 0 || x[i] > width || y[i] < 0 || y[i] > height) continue;
        const key = Math.floor(y[i] / cell) * this.gridCols + Math.floor(x[i] / cell);
        const list = this.grid.get(key);
        if (list) list.push(cable.index, i); else this.grid.set(key, [cable.index, i]);
      }
    }
  }

  // The view has stopped: draw its sharp layers.
  settle() {
    clearTimeout(this.settling);
    if (!this.size) return;
    this.view = viewFrom(this.size[0], this.size[1], this.cam);
    this.settled = { ...this.cam };
    this.project();
    this.paintChart(this.chartCache.getContext("2d"), this.view, this.ratio, true);
    this.paintCables();
    this.placeSeaNames();
    this.sizeSea();
    this.seaAlpha = 0;
    this.shimmer(0, true);
    this.redraw();
  }

  /* -------------------------------------------------------- static layers */

  trace(ctx, ring, view) {
    ctx.moveTo(view.x(ring[0]), view.y(ring[1]));
    for (let i = 2; i < ring.length; i += 2) ctx.lineTo(view.x(ring[i]), view.y(ring[i + 1]));
    ctx.closePath();
  }

  // What of a layer survives: all of it in the open, less behind the words,
  // nothing at the hero's bottom and side edges.
  paintKeep(canvas, layer) {
    const [width, height] = this.size, k = this.ratio, ctx = canvas.getContext("2d");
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

  // The chart for `view`, on a canvas `k` device pixels to a CSS pixel: the
  // sea tinted by depth, contour hairlines, the grid, the land and the coast.
  // `full` also quietens it behind the words and adds the grid's labels.
  paintChart(ctx, view, k, full) {
    const { theme } = this, { width, height } = view;
    const ink = (a) => rgba(theme.ink, a);

    // The tint is lightest on the shelves; each deeper level takes some away.
    const water = sizedCanvas(ctx.canvas.width, ctx.canvas.height), w = water.getContext("2d");
    w.setTransform(k, 0, 0, k, 0, 0);
    // Only inside the window the depth data covers; beyond it the sea is unknown.
    const { west, east, south, north } = this.data.box;
    w.fillStyle = rgba(theme.tint, theme.tint[3]);
    w.fillRect(view.x(west), view.y(north), view.x(east) - view.x(west), view.y(south) - view.y(north));
    w.globalCompositeOperation = "destination-out";
    this.depths.forEach((rings, level) => {
      w.fillStyle = `rgba(0,0,0,${CONFIG.DEPTH_CUT[level] ?? 0.3})`;
      w.beginPath();
      for (const ring of rings) this.trace(w, ring, view);
      w.fill("evenodd");
    });
    w.fillStyle = "#000";
    w.beginPath();
    for (const ring of this.land) this.trace(w, ring, view);
    w.fill();

    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(water, 0, 0, width, height);
    ctx.lineJoin = "round";
    ctx.strokeStyle = ink(CONFIG.CONTOUR);
    ctx.lineWidth = 0.5;
    for (const rings of this.depths.slice(0, 6)) {
      ctx.beginPath();
      for (const ring of rings) this.trace(ctx, ring, view);
      ctx.stroke();
    }
    // Sea and contours fade out toward the edge of that window, so it never
    // shows as a line.
    this.fadeWindow(ctx, view);
    // The grid, every ten degrees, on whole pixels so the hairlines stay crisp.
    const lons = [], lats = [];
    ctx.strokeStyle = ink(CONFIG.GRID);
    ctx.beginPath();
    for (let lon = -180; lon <= 20; lon += 10) { const x = Math.round(view.x(lon)) + 0.5; if (x < 0 || x > width) continue; lons.push([lon, x]); ctx.moveTo(x, 0); ctx.lineTo(x, height); }
    for (let lat = -50; lat <= 70; lat += 10) { const y = Math.round(view.y(lat)) + 0.5; if (y < 0 || y > height) continue; lats.push([lat, y]); ctx.moveTo(0, y); ctx.lineTo(width, y); }
    ctx.stroke();
    ctx.fillStyle = ink(CONFIG.LAND);
    ctx.beginPath();
    for (const ring of this.land) this.trace(ctx, ring, view);
    ctx.fill();
    ctx.strokeStyle = ink(CONFIG.COAST);
    ctx.lineWidth = 0.7;
    ctx.stroke();
    if (!full) return;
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
  fadeWindow(ctx, view) {
    const { west, east, south, north } = this.data.box;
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

  // The chart for every view a pinch can reach, at the widest zoom and at
  // most half the pixel budget. While a view moves, this is scaled into place.
  buildWide() {
    const [width, height] = this.size, { area } = this, deg = this.basin.deg;
    const halfLon = width / 2 / (deg * KX) + 2, halfLat = height / 2 / deg + 2;
    const west = area.west - halfLon, east = area.east + halfLon, south = area.south - halfLat, north = area.north + halfLat;
    const cssW = (east - west) * KX * deg, cssH = (north - south) * deg;
    const r = Math.min(this.ratio, Math.sqrt(CONFIG.MAX_PIXELS / 2 / (cssW * cssH)));
    const canvas = sizedCanvas(cssW * r, cssH * r);
    const view = viewFrom(cssW, cssH, { lon: (west + east) / 2, lat: (south + north) / 2, deg });
    this.paintChart(canvas.getContext("2d"), view, r, false);
    this.wide = { canvas, view };
  }

  drawWide(ctx) {
    if (!this.wide) this.buildWide();
    const { canvas, view: wv } = this.wide, { view } = this, k = this.ratio, scale = view.degPx / wv.degPx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(canvas, k * view.x(wv.lon(0)), k * view.y(wv.lat(0)), k * wv.width * scale, k * wv.height * scale);
    ctx.globalCompositeOperation = "destination-in";
    ctx.drawImage(this.keepChart, 0, 0);
    ctx.globalCompositeOperation = "source-over";
  }

  // Map units to this canvas, for the cable paths.
  toMap(ctx, view) {
    const k = this.ratio;
    ctx.setTransform(k * view.degPx, 0, 0, -k * view.degPx, k * view.x0, k * view.y0);
  }

  // Every cable at rest, each step of distance from the rest view a little fainter.
  strokeCables(ctx, view) {
    this.toMap(ctx, view);
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.lineWidth = CONFIG.CABLE_WIDTH / view.degPx;
    CONFIG.FAR.forEach((strength, step) => {
      ctx.strokeStyle = rgba(this.theme.ink, CONFIG.CABLE * strength);
      for (const cable of this.cables) ctx.stroke(cable.parts[step]);
    });
    ctx.setTransform(this.ratio, 0, 0, this.ratio, 0, 0);
  }

  // One cable's strokes, as far from Florida as `reach` (map units), in pixels. For the intro.
  strokeCable(ctx, cable, reach) {
    const { x, y, net } = cable, d = net.dist;
    ctx.beginPath();
    for (const piece of net.pieces) {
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
      ctx.strokeStyle = rgba(colour, strong ? 1 : 0.68);
      ctx.lineWidth = strong ? 1 : 0.85;
      ctx.beginPath(); ctx.arc(spot.x, spot.y, 1.9 * size, 0, 7); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  marks(ctx) {
    for (const spot of this.spots) this.mark(ctx, spot, 1, this.theme.ink);
    // NAP of the Americas, downtown: a smaller dot, no label.
    if (this.nap?.on) {
      ctx.fillStyle = rgba(this.theme.ink, CONFIG.NAP);
      ctx.beginPath(); ctx.arc(this.nap.x, this.nap.y, 1.25, 0, 7); ctx.fill();
    }
  }

  // All the cables at rest, with their marks, kept as one picture for this view.
  paintCables() {
    const [width, height] = this.size, k = this.ratio, ctx = this.cableCache.getContext("2d");
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.clearRect(0, 0, width, height);
    this.strokeCables(ctx, this.view);
    this.marks(ctx);
  }

  // Each sea's name goes at the first of its spots that is on stage and
  // clear of the words and the photo.
  placeSeaNames() {
    const { view, ctx, stage } = this;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.font = `400 10px ${FONT}`;
    spacing(ctx, 5);
    const old = new Map((this.seaNames || []).map((n) => [n.text, n.alpha]));
    this.seaNames = [];
    for (const [text, places] of SEA_NAMES) {
      const w = ctx.measureText(text).width;
      for (const [lon, lat] of places) {
        const [x, y] = view.project(lon, lat);
        const box = { left: x - w / 2, right: x + w / 2, top: y - 10, bottom: y + 4 };
        if (box.left < stage.left + 10 || box.right > stage.right - 10 || box.top < stage.top + 16 || box.bottom > stage.bottom) continue;
        if (this.avoid.some((b) => overlap(box, b, 12))) continue;
        this.seaNames.push({ text, lon, lat, w, box, alpha: old.get(text) ?? 1 });
        break;
      }
    }
    spacing(ctx, 0);
    ctx.restore();
  }

  /* ---------------------------------------------------------------- light */

  // One light per cable, already part way along or waiting its turn, so they
  // never move together.
  seed() {
    this.pulses = this.cables.map((cable) => ({ cable: cable.index, route: null, wait: Math.random() * CONFIG.PULSE_REST[1] }));
    for (const p of this.pulses) if (Math.random() < 0.7) this.launch(p, true);
  }

  ready(cable) { return !this.intro || this.intro.t >= cable.delay + cable.duration; }

  // A new run for a light: one of its cable's routes, favouring the ones with
  // more of themselves on screen, outward or home.
  launch(p, scatter = false) {
    const cable = this.cables[p.cable], deg = this.view.degPx;
    const pool = this.ready(cable) ? cable.routes.filter((r) => r.vis * deg >= CONFIG.PULSE_MIN) : [];
    if (!pool.length) { p.route = null; p.wait = lerp(...CONFIG.PULSE_REST, Math.random()); return; }
    let sum = 0;
    for (const r of pool) sum += r.vis;
    let at = Math.random() * sum, route = pool[0];
    for (const r of pool) { at -= r.vis; if (at <= 0) { route = r; break; } }
    const pace = Math.random();
    p.route = route;
    p.dir = Math.random() < CONFIG.OUTWARD ? 1 : -1;
    p.speed = lerp(...CONFIG.PULSE_SPEED, pace) / this.home.deg;
    p.tail = lerp(...CONFIG.PULSE_TAIL, pace);
    p.s = scatter ? Math.random() * route.vis : p.dir > 0 ? 0 : route.vis;
  }

  ripple(spot, strength) {
    if (!spot || !spot.on || this.clock - spot.rippled < CONFIG.RIPPLE.rest) return;
    spot.rippled = this.clock;
    this.ripples.push({ spot, born: this.clock, strength });
  }

  endIntro() {
    this.intro = null;
    this.canvas.classList.remove("is-intro");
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

    if (this.glide) {
      const g = this.glide;
      g.t += dt;
      const e = easeInOut(g.t / g.seconds);
      if (g.t >= g.seconds) this.glide = null;
      this.place(this.glide ? { z: lerp(g.from.z, g.to.z, e), lon: lerp(g.from.lon, g.to.lon, e), lat: lerp(g.from.lat, g.to.lat, e) } : g.to);
    }
    this.seaAlpha = this.isSettled() ? Math.min(1, this.seaAlpha + dt / CONFIG.SEA.fade) : 0;

    // The light fades out on the old cable before it comes up on the new one.
    if (this.shown !== this.lit && this.light <= 0) this.shown = this.lit;
    const target = this.shown === this.lit && this.lit >= 0 ? 1 : 0;
    const rate = dt / (target > this.light ? CONFIG.LIGHT_IN : this.lit >= 0 ? CONFIG.LIGHT_OUT * 0.4 : CONFIG.LIGHT_OUT);
    this.light = target > this.light ? Math.min(1, this.light + rate) : Math.max(0, this.light - rate);
    const glow = smooth(this.light);

    const [rest0, rest1] = CONFIG.PULSE_REST;
    for (const p of this.pulses) {
      if (!p.route) { p.wait -= dt; if (p.wait <= 0) this.launch(p); continue; }
      const quick = p.cable === this.shown ? 1 + (CONFIG.LIT_SPEED - 1) * glow : 1;
      p.s += p.dir * p.speed * quick * dt;
      const end = Math.min(p.route.vis, p.route.total);
      if (p.dir > 0 && p.s >= end) { if (end >= p.route.total) this.ripple(p.route.spot, p.cable === this.shown ? 1 : 0.7); }
      else if (p.dir < 0 && p.s <= 0) this.ripple(p.route.from, 0.5);
      else continue;
      p.route = null;
      p.wait = lerp(rest0, rest1, Math.random());
    }
    this.ripples = this.ripples.filter((r) => this.clock - r.born < CONFIG.RIPPLE.life);

    // A sea's name steps aside while a label sits on it.
    const label = this.light > 0 && this.shown >= 0 ? this.labelFor(this.cables[this.shown]) : null;
    for (const name of this.seaNames) {
      const box = this.nameBox(name);
      const hidden = label && overlap(box, label, 10);
      name.alpha = clamp(name.alpha + (hidden ? -1 : 1) * dt / 0.3);
    }
  }

  nameBox(name) {
    const x = this.view.x(name.lon), y = this.view.y(name.lat);
    return { left: x - name.w / 2, right: x + name.w / 2, top: y - 10, bottom: y + 4 };
  }

  /* ---------------------------------------------------------------- input */

  listen() {
    const { hero, canvas } = this;
    const local = (e) => { const b = hero.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    let queued = null;

    hero.addEventListener("pointerenter", (e) => { if (e.pointerType !== "touch") { this.inside = true; this.interact(); } });
    hero.addEventListener("pointerleave", (e) => {
      if (e.pointerType === "touch") return;
      this.inside = false;
      this.pointer = null;
      if (this.by === "pointer") this.setLit(-1);
      if (!this.drag) this.interact(CONFIG.IDLE.leave);
    }, { passive: true });

    hero.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "touch") {
        const [x, y] = local(e);
        this.touches.set(e.pointerId, { x, y, x0: x, y0: y, moved: false });
        this.interact(CONFIG.IDLE.touch);
        return;
      }
      // A drag starts on the hero itself: the words, links and photo keep theirs.
      if (e.button !== 0 || e.target !== hero) return;
      const [x, y] = local(e);
      this.drag = { id: e.pointerId, x, y, x0: x, y0: y, moved: false };
    });

    hero.addEventListener("pointermove", (e) => {
      const [x, y] = local(e);
      if (e.pointerType === "touch") { this.touchMove(e.pointerId, x, y); return; }
      const drag = this.drag;
      if (drag && drag.id === e.pointerId) {
        if (!drag.moved && Math.hypot(x - drag.x0, y - drag.y0) < 4) return;
        if (!drag.moved) { drag.moved = true; hero.setPointerCapture?.(e.pointerId); hero.classList.add("is-dragging"); this.setLit(-1); }
        this.panBy(x - drag.x, y - drag.y);
        drag.x = x; drag.y = y;
        this.interact();
        return;
      }
      queued = [x, y];
      if (this.looking) return;
      this.looking = requestAnimationFrame(() => { this.looking = 0; this.point(queued[0], queued[1], false); });
    }, { passive: true });

    const up = (e) => {
      if (e.pointerType === "touch") {
        const t = this.touches.get(e.pointerId);
        const single = this.touches.size === 1;
        this.touches.delete(e.pointerId);
        // A tap that isn't on a link lights the nearest cable. Tapping the same
        // spot again moves through cables that are equally near; elsewhere, clears.
        if (t && single && !t.moved && !this.pinched && e.type === "pointerup" && !e.target.closest("a")) this.point(t.x, t.y, true);
        if (!this.touches.size) { this.pinched = false; this.afterZoom(); this.interact(CONFIG.IDLE.touch); }
        this.pinch = null;
        return;
      }
      if (this.drag && this.drag.id === e.pointerId) {
        hero.classList.remove("is-dragging");
        this.drag = null;
        this.interact(this.inside ? CONFIG.IDLE.still : CONFIG.IDLE.leave);
      }
    };
    hero.addEventListener("pointerup", up, { passive: true });
    hero.addEventListener("pointercancel", up, { passive: true });

    // A pinch on a trackpad arrives as the wheel with ctrl held, as does ctrl
    // and a mouse wheel. Plain scrolling is never touched.
    hero.addEventListener("wheel", (e) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      const [x, y] = local(e);
      const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1);
      this.zoomAt(x, y, Math.exp(-clamp(delta, -60, 60) * CONFIG.WHEEL));
      this.interact(this.inside ? CONFIG.IDLE.still : CONFIG.IDLE.leave);
      clearTimeout(this.wheelEnd);
      this.wheelEnd = setTimeout(() => this.afterZoom(), 250);
    }, { passive: false });
    // Safari on a Mac sends its own gesture events for a pinch instead.
    let scale = 1;
    hero.addEventListener("gesturestart", (e) => { if (this.touches.size) return; e.preventDefault(); scale = 1; });
    hero.addEventListener("gesturechange", (e) => {
      if (this.touches.size) return;
      e.preventDefault();
      const [x, y] = e.clientX === undefined ? [this.size[0] / 2, this.size[1] / 2] : local(e);
      this.zoomAt(x, y, e.scale / scale);
      scale = e.scale;
      this.interact();
    });
    hero.addEventListener("gestureend", (e) => { if (!this.touches.size) { e.preventDefault(); this.afterZoom(); } });

    hero.addEventListener("dblclick", (e) => {
      if (e.target !== hero) return;
      this.interact();
      this.glideTo(this.at.z < 0.5 ? WIDE_AT : HOME_AT, CONFIG.GLIDE);
    });

    // The keyboard: one stop on the map, after the tabs. Arrows step through
    // the cables, minus and plus zoom out and back.
    canvas.addEventListener("keydown", (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const keys = {
        ArrowRight: () => this.step(1), ArrowDown: () => this.step(1),
        ArrowLeft: () => this.step(-1), ArrowUp: () => this.step(-1),
        "-": () => this.glideTo(WIDE_AT, CONFIG.GLIDE), _: () => this.glideTo(WIDE_AT, CONFIG.GLIDE),
        "+": () => this.glideTo(HOME_AT, CONFIG.GLIDE), "=": () => this.glideTo(HOME_AT, CONFIG.GLIDE), 0: () => this.glideTo(HOME_AT, CONFIG.GLIDE),
        Escape: () => { this.setLit(-1); this.glideTo(HOME_AT, CONFIG.GLIDE); },
      };
      if (!keys[e.key]) return;
      e.preventDefault();
      this.interact();
      keys[e.key]();
    });
    canvas.addEventListener("focus", () => { this.focused = true; this.interact(); if (this.lit < 0 || this.by !== "key") this.step(0); });
    canvas.addEventListener("blur", () => {
      this.focused = false;
      if (this.by === "key") this.setLit(-1);
      this.say.textContent = "";
      this.interact(CONFIG.IDLE.leave);
    });
  }

  touchMove(id, x, y) {
    const t = this.touches.get(id);
    if (!t) return;
    const px = t.x, py = t.y;
    t.x = x; t.y = y;
    if (Math.hypot(x - t.x0, y - t.y0) > 8) t.moved = true;
    this.interact(CONFIG.IDLE.touch);
    if (this.touches.size >= 2) {
      // Two fingers: zoom about their midpoint and follow it.
      const [a, b] = [...this.touches.values()];
      const mid = [(a.x + b.x) / 2, (a.y + b.y) / 2], gap = Math.hypot(a.x - b.x, a.y - b.y);
      const last = this.pinch;
      this.pinch = { mid, gap };
      this.pinched = true;
      if (!last) return;
      this.zoomAt(mid[0], mid[1], gap / (last.gap || gap));
      if (!this.reduced) this.panBy(mid[0] - last.mid[0], mid[1] - last.mid[1]);
      return;
    }
    // One finger moving sideways, which the page does not take for a scroll: pan.
    if (t.moved && Math.abs(x - t.x0) > Math.abs(y - t.y0)) this.panBy(x - px, y - py);
  }

  // A zoom gesture has ended. Pinched back in nearly to rest: finish the job.
  afterZoom() {
    if (this.at && !this.atHome() && this.at.z < 0.06) this.glideTo(HOME_AT, CONFIG.GLIDE * 0.6);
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

  point(x, y, tap) {
    if (!this.view || this.intro || this.drag?.moved || !this.isSettled()) return;
    this.pointer = [x, y];
    // Over the photo or the words, the cables underneath are out of sight: leave them be.
    const found = this.avoid.some((b) => inside(x, y, b, 4)) ? [] : this.near(x, y, tap ? CONFIG.REACH_TOUCH : CONFIG.REACH);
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
    this.setLit(pick.index, "pointer");
    if (!this.frame) this.redraw();
  }

  // The keyboard's next cable, in a sweep around Florida.
  step(delta) {
    if (this.intro) this.endIntro();
    const order = this.order, at = order.findIndex((c) => c.index === this.lit);
    const next = order[at < 0 ? 0 : (at + delta + order.length) % order.length];
    this.setLit(next.index, "key");
    this.say.textContent = next.line;
  }

  setLit(index, by = this.by) {
    this.by = by;
    if (index === this.lit) { this.redraw(); return; }
    this.lit = index;
    if (!this.frame) {
      // Nothing is animating (reduced motion, or paused): switch at once.
      this.shown = index;
      this.light = index >= 0 ? 1 : 0;
      const label = index >= 0 ? this.labelFor(this.cables[index]) : null;
      for (const name of this.seaNames || []) name.alpha = label && overlap(this.nameBox(name), label, 10) ? 0 : 1;
      this.redraw();
    }
  }

  /* --------------------------------------------------------------- labels */

  // Places a keyboard-picked cable's label could hang from: its far end if
  // that is on stage, then points back along the way there, then any point
  // of the cable on stage. Nearest the far end first.
  keyAnchors(cable) {
    const { avoid } = this, [width, height] = this.size;
    const clear = (x, y) => x > 20 && x < width - 20 && y > 20 && y < height * (1 - CONFIG.EDGE_FADE.bottom) && !avoid.some((b) => inside(x, y, b, 10));
    const out = [];
    const farIndex = cable.landings.indexOf(cable.far), spot = cable.spots[farIndex];
    if (spot && clear(spot.x, spot.y)) out.push([spot.x, spot.y]);
    const route = cable.routes.find((r) => r.landing === farIndex) || cable.routes[0];
    if (route) {
      for (let i = route.nodes.length - 1; i >= 0 && out.length < 24; i -= 6) {
        const n = route.nodes[i];
        if (clear(cable.x[n], cable.y[n])) out.push([cable.x[n], cable.y[n]]);
      }
    }
    for (let i = 0; i < cable.net.count && out.length < 32; i += 9) if (clear(cable.x[i], cable.y[i])) out.push([cable.x[i], cable.y[i]]);
    if (!out.length && cable.home?.on) out.push([cable.home.x, cable.home.y]);
    return out;
  }

  // The label's box: beside the pointer (or the keyboard's anchor), in the
  // first corner around it that fits on stage and clear of the words.
  labelFor(cable) {
    const anchors = this.by === "pointer" && this.pointer ? [this.pointer] : this.keyAnchors(cable);
    if (!anchors.length) return null;
    const size = CONFIG.LABEL_SIZE, { avoid, ctx } = this;
    if (!cable.labelWidth || cable.labelFont !== FONT) {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      const comma = cable.line.indexOf(",");
      ctx.font = `500 ${size}px ${FONT}`;
      cable.nameWidth = ctx.measureText(cable.line.slice(0, comma)).width;
      ctx.font = `400 ${size}px ${FONT}`;
      cable.labelWidth = cable.nameWidth + ctx.measureText(cable.line.slice(comma)).width;
      cable.labelFont = FONT;
      ctx.restore();
    }
    const w = cable.labelWidth, h = size + 6, near = this.by === "pointer" ? 16 : 12;
    const [width, height] = this.size, { photo, name } = this.boxes;
    // Corners around each anchor first, then above and below it, farther out
    // each round. Behind the photo the label would be hidden; over the words
    // it would cover them (the name most of all); off the hero it would be cut.
    const blocked = (box) => {
      let cost = 0;
      for (const b of avoid) if (overlap(box, b, 6)) cost += b === photo || b === name ? 1000 : 300;
      return cost;
    };
    let pick = null, best = Infinity;
    anchors.forEach(([ax, ay], rank) => {
      for (const gap of [near, near + 18, near + 40]) {
      const spots = [[ax + gap, ay - gap - h], [ax + gap, ay + gap], [ax - gap - w, ay - gap - h], [ax - gap - w, ay + gap], [ax - w / 2, ay - gap - h], [ax - w / 2, ay + gap]];
      spots.forEach(([left, top], order) => {
        const box = { left, right: left + w, top, bottom: top + h };
        let cost = gap + order * 2 + rank * 4;
        if (box.left < 10 || box.right > width - 10 || box.top < 6 || box.bottom > height - 6) cost += 600;
        cost += blocked(box);
        if (cost < best) { best = cost; pick = box; }
      });
      }
    });
    if (best >= 300) {
      // Nothing near the cable is clear: the clear spot on the hero nearest
      // to it, or failing that, at least on the hero.
      const [ax, ay] = anchors[0], bottom = height * (1 - CONFIG.EDGE_FADE.bottom) - 6;
      let near = Infinity, clear = null;
      for (let top = 6; top + h <= bottom; top += 8) {
        for (let left = 10; left + w <= width - 10; left += 12) {
          const box = { left, right: left + w, top, bottom: top + h };
          if (blocked(box)) continue;
          const far = Math.hypot(left + w / 2 - ax, top + h / 2 - ay);
          if (far < near) { near = far; clear = box; }
        }
      }
      if (clear) return clear;
      const left = clamp(pick.left, 10, Math.max(10, width - 10 - w)), top = clamp(pick.top, 6, height - 6 - h);
      pick = { left, right: left + w, top, bottom: top + h };
    }
    return pick;
  }

  drawLabel(ctx, cable, level) {
    const box = this.labelFor(cable);
    if (!box || level <= 0) return;
    const { theme } = this, size = CONFIG.LABEL_SIZE, words = smooth((level - 0.1) / 0.9);
    // A soft patch of the page's own colour, so the words stay clean over the chart.
    softBox(ctx, this.ratio, box, 7, 4, 9, theme.back[3] * smooth(level), theme.back);
    const comma = cable.line.indexOf(","), base = box.top + size + 1;
    ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    spacing(ctx, 0.2);
    ctx.font = `500 ${size}px ${FONT}`;
    ctx.fillStyle = rgba(theme.label, 0.98 * words);
    ctx.fillText(cable.line.slice(0, comma), box.left, base);
    ctx.font = `400 ${size}px ${FONT}`;
    ctx.fillStyle = rgba(theme.label, 0.84 * words);
    ctx.fillText(cable.line.slice(comma), box.left + cable.nameWidth, base);
    spacing(ctx, 0);
  }

  // Only while the map has the keyboard: how to use it, top right.
  drawHint(ctx) {
    const { theme } = this, [width] = this.size;
    ctx.font = `400 10px ${FONT}`;
    spacing(ctx, 0.3);
    const w = ctx.measureText(HINT).width, right = width - 14, base = 18;
    softBox(ctx, this.ratio, { left: right - w, right, top: base - 10, bottom: base + 3 }, 7, 4, 9, theme.back[3], theme.back);
    ctx.textAlign = "right";
    ctx.fillStyle = rgba(theme.label, 0.86);
    ctx.fillText(HINT, right, base);
    ctx.textAlign = "left";
    spacing(ctx, 0);
  }

  /* -------------------------------------------------------------- drawing */

  // The glow at the head of a pulse, drawn once and stamped.
  sprite(lit) {
    const key = lit ? "lit" : "rest";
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

  // The point `s` (map units) along a route, in pixels, with the index of the point before it.
  along(route, cable, s) {
    const { at, nodes } = route, { x, y } = cable;
    let lo = 0, hi = at.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (at[mid] <= s) lo = mid; else hi = mid; }
    const t = clamp((s - at[lo]) / (at[hi] - at[lo] || 1)), a = nodes[lo], b = nodes[hi];
    return [lerp(x[a], x[b], t), lerp(y[a], y[b], t), lo];
  }

  // A pulse: a tail that fades out behind a small glowing head.
  drawPulse(ctx, p, glow) {
    const { route } = p, { theme, view } = this, cable = this.cables[p.cable], deg = view.degPx;
    const end = Math.min(route.vis, route.total);
    const edge = smooth(Math.min(p.s, end - p.s) * deg / CONFIG.PULSE_FADE);
    if (edge <= 0.01) return;
    const mine = p.cable === this.shown, lit = mine ? glow : 0;
    const [hx, hy, hi] = this.along(route, cable, p.s);
    // Far from Florida the light is as faint as the cable it rides. While
    // another cable is lit, the rest of the light steps back.
    const far = CONFIG.FAR[cable.farStep[route.nodes[hi]]];
    const alpha = edge * CONFIG.PULSE_ALPHA * (mine ? lerp(far, 1.3, glow) : far * lerp(1, 0.7, glow));
    const back = clamp(p.s - p.dir * p.tail * (1 + 0.5 * lit) / deg, 0, route.total);
    const [tx, ty, ti] = this.along(route, cable, back);
    const g = ctx.createLinearGradient(tx, ty, hx, hy);
    g.addColorStop(0, rgba(theme.amber, 0));
    g.addColorStop(1, rgba(theme.amber, alpha));
    ctx.strokeStyle = g;
    ctx.lineWidth = lerp(1.25, 1.7, lit);
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    if (p.dir > 0) for (let i = ti + 1; i <= hi; i++) ctx.lineTo(cable.x[route.nodes[i]], cable.y[route.nodes[i]]);
    else for (let i = ti; i > hi; i--) ctx.lineTo(cable.x[route.nodes[i]], cable.y[route.nodes[i]]);
    ctx.lineTo(hx, hy);
    ctx.stroke();
    const stamp = (sprite, a) => {
      if (a <= 0.01) return;
      ctx.globalAlpha = Math.min(1, a);
      ctx.drawImage(sprite.canvas, hx - sprite.r, hy - sprite.r, sprite.r * 2, sprite.r * 2);
    };
    stamp(this.sprite(false), alpha * (1 - lit));
    stamp(this.sprite(true), alpha * lit);
    ctx.globalAlpha = 1;
  }

  draw() {
    const { ctx, view, theme, intro } = this;
    if (!view) return;
    const [width, height] = this.size, k = this.ratio, glow = smooth(this.light), still = this.isSettled();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    // The chart: sharp when still, the wide picture scaled while moving.
    if (still) ctx.drawImage(this.chartCache, 0, 0);
    else this.drawWide(ctx);
    if (still && this.seaAlpha > 0 && !this.reduced) {
      ctx.globalAlpha = this.seaAlpha;
      ctx.drawImage(this.sea, 0, 0, this.canvas.width, this.canvas.height);
      ctx.globalAlpha = 1;
    }

    // Everything that moves goes on a layer of its own, which is then taken
    // down behind the words before it joins the chart.
    const d = this.layer.getContext("2d");
    d.setTransform(1, 0, 0, 1, 0, 0);
    d.globalCompositeOperation = "source-over";
    d.globalAlpha = 1;
    d.clearRect(0, 0, this.layer.width, this.layer.height);
    d.setTransform(k, 0, 0, k, 0, 0);
    d.lineJoin = "round"; d.lineCap = "round";

    d.font = `400 10px ${FONT}`;
    spacing(d, 5);
    d.textAlign = "center"; d.textBaseline = "alphabetic";
    for (const name of this.seaNames) {
      if (name.alpha <= 0) continue;
      d.fillStyle = rgba(theme.ink, CONFIG.SEA_NAME * smooth(name.alpha));
      d.fillText(name.text, view.x(name.lon), view.y(name.lat));
    }
    spacing(d, 0);

    if (intro) {
      // The cables draw themselves; each mark fades in as its cable arrives.
      d.strokeStyle = rgba(theme.ink, CONFIG.CABLE);
      d.lineWidth = CONFIG.CABLE_WIDTH;
      for (const cable of this.cables) {
        const reach = this.introReach(cable);
        if (reach >= 0) this.strokeCable(d, cable, reach);
      }
      for (const spot of this.spots) if (spot.shownAt >= 0) this.mark(d, spot, smooth((intro.t - spot.shownAt) / CONFIG.INTRO.ring), theme.ink);
    } else {
      d.globalAlpha = lerp(1, CONFIG.OTHERS_WHILE_LIT, glow);
      if (still) { d.setTransform(1, 0, 0, 1, 0, 0); d.drawImage(this.cableCache, 0, 0); d.setTransform(k, 0, 0, k, 0, 0); }
      else { this.strokeCables(d, view); this.marks(d); }
      d.globalAlpha = 1;
    }

    const { life, size } = CONFIG.RIPPLE;
    for (const r of this.ripples) {
      const t = (this.clock - r.born) / life;
      d.strokeStyle = rgba(theme.amber, 0.5 * r.strength * (1 - t) ** 2);
      d.lineWidth = lerp(1.1, 0.5, t);
      d.beginPath(); d.arc(r.spot.x, r.spot.y, lerp(size[0], size[1], easeOut(t)), 0, 7); d.stroke();
    }

    const cable = this.shown >= 0 && glow > 0 ? this.cables[this.shown] : null;
    if (cable) {
      // Lit: brighter and heavier, a wide soft stroke under a thin bright one.
      this.toMap(d, view);
      d.strokeStyle = rgba(theme.amber, 0.16 * glow);
      d.lineWidth = 5.5 / view.degPx;
      d.stroke(cable.all);
      d.strokeStyle = rgba(theme.amber, 0.92 * glow);
      d.lineWidth = 1.5 / view.degPx;
      d.stroke(cable.all);
      d.setTransform(k, 0, 0, k, 0, 0);
      for (const spot of cable.marks) this.mark(d, spot, glow, theme.amber, 1.15, true);
    }
    for (const p of this.pulses) if (p.route) this.drawPulse(d, p, glow);

    d.setTransform(1, 0, 0, 1, 0, 0);
    d.globalCompositeOperation = "destination-in";
    d.drawImage(this.keepLive, 0, 0);
    d.globalCompositeOperation = "source-over";
    ctx.drawImage(this.layer, 0, 0);

    ctx.setTransform(k, 0, 0, k, 0, 0);
    if (cable) this.drawLabel(ctx, cable, this.light);
    if (this.focused) this.drawHint(ctx);
    this.draws++;
  }

  /* -------------------------------------------------------------- the sea */

  sizeSea() {
    const { SEA } = CONFIG, [width, height] = this.size;
    const w = Math.max(1, Math.round(width * SEA.scale)), h = Math.max(1, Math.round(height * SEA.scale));
    this.sea ||= document.createElement("canvas");
    this.sea.width = w; this.sea.height = h;
    const ctx = this.seaCtx = this.sea.getContext("2d");
    // Where the shimmer may show: the water, as far as the chart shows it.
    const mask = this.seaMask = sizedCanvas(w, h), m = mask.getContext("2d");
    const { view } = this, { west, east, south, north } = this.data.box;
    m.setTransform(SEA.scale, 0, 0, SEA.scale, 0, 0);
    m.fillStyle = "#000";
    m.fillRect(view.x(west), view.y(north), view.x(east) - view.x(west), view.y(south) - view.y(north));
    this.fadeWindow(m, view);
    m.globalCompositeOperation = "destination-out";
    m.fillStyle = "#000";
    m.beginPath();
    for (const ring of this.land) this.trace(m, ring, view);
    m.fill();
    m.setTransform(1, 0, 0, 1, 0, 0);
    m.globalCompositeOperation = "destination-in";
    m.drawImage(this.keepChart, 0, 0, w, h);
    if (this.tiles && this.tilesFor === this.theme) return;
    // Two tiles of soft blobs. Where they overlap as they drift past each
    // other, the water lifts a touch.
    const [r, g, b] = this.theme.shimmer;
    this.tilesFor = this.theme;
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
    if (!ctx || this.reduced) return;
    const { width: w, height: h } = this.sea;
    this.seaClock += dt;
    this.seaWait -= dt;
    if (!force && this.seaWait > 0) return;
    this.seaWait = 1 / (this.small ? SEA.fps_small : SEA.fps);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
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

  remove() { this.canvas.remove(); this.say?.remove(); }
}

/* ------------------------------------------------------------------- MOUNT */

async function mount() {
  const hero = document.querySelector('.hero[data-hero="landing-station"]');
  // Once only, and on one canvas: any extra is left over from somewhere else.
  if (!hero || hero.dataset.station) return;
  hero.dataset.station = "on";
  const [canvas, ...extra] = hero.querySelectorAll("canvas.landing-station");
  for (const c of extra) c.remove();
  if (!canvas) return;
  try {
    const response = await fetch(new URL("./landing-station-data.json?v=3", import.meta.url));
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
