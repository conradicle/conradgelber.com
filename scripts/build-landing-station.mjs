// Bakes the data behind the homepage's Landing Station hero into
// js/landing-station-data.json, so the page fetches nothing from elsewhere.
//
// Inputs, downloaded by hand into one folder (pass it as the only argument):
//   cable-geo.json          https://www.submarinecablemap.com/api/v3/cable/cable-geo.json
//   landing-point-geo.json  https://www.submarinecablemap.com/api/v3/landing-point/landing-point-geo.json
//   lp/<id>.json            https://www.submarinecablemap.com/api/v3/landing-point/<id>.json
//                           for every Florida landing point in landing-point-geo.json
//   cab/<id>.json           https://www.submarinecablemap.com/api/v3/cable/<id>.json
//                           for every cable those landing points list
//   ne_50m_land.geojson     Natural Earth 1:50m land (public domain), from
//                           https://github.com/nvkelso/natural-earth-vector
//   bathy_<L>.geojson       Natural Earth 1:10m bathymetry (public domain), same
//                           repository, geojson/ne_10m_bathymetry_<L>.geojson, saved
//                           as bathy_K_200, bathy_J_1000, bathy_I_2000, bathy_H_3000,
//                           bathy_G_4000, bathy_F_5000 and bathy_E_6000
//
//   node scripts/build-landing-station.mjs /path/to/downloads 2026-12-09

import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [dir, pulled] = process.argv.slice(2);
if (!dir || !/^\d{4}-\d{2}-\d{2}$/.test(pulled || "")) {
  console.error("usage: node scripts/build-landing-station.mjs <downloads folder> <YYYY-MM-DD pulled>");
  process.exit(1);
}
const read = (name) => JSON.parse(readFileSync(join(dir, name), "utf8"));

// Land and sea outside this window are cut away; the chart fades out before its
// edge. It holds every view the page can zoom or pan to. Cables are kept whole.
const BOX = { west: -170, east: 5, south: -36, north: 54 };
const round = (n) => Math.round(n * 100) / 100;

// Every line and ring is stored as whole hundredths of a degree, each point as
// its step from the one before: [lon, lat, dLon, dLat, ...]. It is a third of
// the size of plain decimals; unpack() in js/landing-station.js reverses it.
function pack(points) {
  const out = [];
  let px = 0, py = 0;
  for (const [lon, lat] of points) {
    const x = Math.round(lon * 100), y = Math.round(lat * 100);
    if (out.length && x === px && y === py) continue;
    out.push(x - px, y - py);
    px = x; py = y;
  }
  return out;
}

/* ----------------------------------------------------------- simplifying */

function sqSegDist(p, a, b) {
  let x = a[0], y = a[1], dx = b[0] - x, dy = b[1] - y;
  if (dx || dy) {
    const t = ((p[0] - x) * dx + (p[1] - y) * dy) / (dx * dx + dy * dy);
    if (t > 1) { x = b[0]; y = b[1]; } else if (t > 0) { x += dx * t; y += dy * t; }
  }
  dx = p[0] - x; dy = p[1] - y;
  return dx * dx + dy * dy;
}
function simplify(points, tolerance) {
  if (points.length <= 2) return points;
  const sq = tolerance * tolerance, keep = new Uint8Array(points.length);
  keep[0] = keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [first, last] = stack.pop();
    let max = 0, index = 0;
    for (let i = first + 1; i < last; i++) {
      const d = sqSegDist(points[i], points[first], points[last]);
      if (d > max) { max = d; index = i; }
    }
    if (max > sq) { keep[index] = 1; stack.push([first, index], [index, last]); }
  }
  return points.filter((_, i) => keep[i]);
}

/* ------------------------------------------------------------------ land */

// Sutherland-Hodgman against each side of the box, which is enough for filled
// rings: a ring cut by the box gains straight edges along it, off screen.
function clipRing(ring) {
  const sides = [
    [(p) => p[0] >= BOX.west, (a, b) => cross(a, b, 0, BOX.west)],
    [(p) => p[0] <= BOX.east, (a, b) => cross(a, b, 0, BOX.east)],
    [(p) => p[1] >= BOX.south, (a, b) => cross(a, b, 1, BOX.south)],
    [(p) => p[1] <= BOX.north, (a, b) => cross(a, b, 1, BOX.north)],
  ];
  let out = ring;
  for (const [inside, meet] of sides) {
    const input = out; out = [];
    for (let i = 0; i < input.length; i++) {
      const cur = input[i], prev = input[(i + input.length - 1) % input.length];
      if (inside(cur)) { if (!inside(prev)) out.push(meet(prev, cur)); out.push(cur); }
      else if (inside(prev)) out.push(meet(prev, cur));
    }
    if (!out.length) break;
  }
  return out;
}
function cross(a, b, axis, value) {
  const t = (value - a[axis]) / (b[axis] - a[axis]);
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}
function area(ring) {
  let s = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) s += (ring[j][0] - ring[i][0]) * (ring[j][1] + ring[i][1]);
  return Math.abs(s / 2);
}

// Rings of a GeoJSON file, cut to the box and thinned. With `holes`, a
// polygon's inner rings are kept too, when they are big enough to see.
function rings(file, tolerance, minArea, holes = false) {
  const out = [];
  for (const feature of read(file).features) {
    const g = feature.geometry;
    if (!g) continue;
    const polygons = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
    for (const polygon of polygons) {
      for (let k = 0; k < (holes ? polygon.length : 1); k++) {
        const ring = clipRing(polygon[k]);
        if (ring.length < 3) { if (!k) break; continue; }
        const thin = simplify(ring, tolerance);
        if (thin.length < 3 || area(thin) < (k ? minArea * 2 : minArea)) { if (!k) break; continue; }
        const packed = pack(thin);
        if (packed.length >= 6) out.push(packed);
      }
    }
  }
  return out;
}

// Outer rings only: lakes are too small to see at this scale. Small islands
// (the Bahamas, the Antilles) stay; specks go.
const land = rings("ne_50m_land.geojson", 0.05, 0.006);

/* ---------------------------------------------------------------- depths */

// Each level is the sea floor deeper than `m` metres, as rings to fill with
// the even-odd rule (a ring inside another is a shallower patch). The deep
// levels are full of small abyssal hills, which would only read as noise.
const LEVELS = [
  ["K_200", 200, 0.2, 0.03], ["J_1000", 1000, 0.24, 0.05], ["I_2000", 2000, 0.32, 0.15], ["H_3000", 3000, 0.48, 0.6],
  ["G_4000", 4000, 0.56, 1.2], ["F_5000", 5000, 0.56, 1.2], ["E_6000", 6000, 0.4, 0.3],
];
const depths = LEVELS.map(([file, m, tolerance, minArea]) => ({ m, rings: rings(`bathy_${file}.geojson`, tolerance, minArea, true) }));

/* ---------------------------------------------------------------- cables */

const points = new Map(read("landing-point-geo.json").features.map((f) => [f.properties.id, f.geometry.coordinates]));
const florida = readdirSync(join(dir, "lp")).filter((f) => f.endsWith(".json")).map((f) => read(join("lp", f)));
const cableIds = [...new Set(florida.flatMap((p) => p.cables.map((c) => c.id)))].sort();
const shapes = new Map();
for (const f of read("cable-geo.json").features) {
  if (!cableIds.includes(f.properties.id)) continue;
  shapes.set(f.properties.id, [...(shapes.get(f.properties.id) || []), ...f.geometry.coordinates]);
}

const city = (name) => name.split(",")[0].trim().replace(/\u2019/g, "'");
// "City, Country" for the label, with short forms where the full one is long.
const SHORT = {
  "Virgin Islands (U.S.)": "USVI", "Virgin Islands (U.K.)": "BVI", "Turks and Caicos Islands": "Turks and Caicos",
  "Antigua and Barbuda": "Antigua", "Bonaire, Sint Eustatius and Saba": "Bonaire", "Dominican Republic": "Dominican Rep.",
};
function place(name) {
  const parts = name.split(",").map((s) => s.trim().replace(/\u2019/g, "'"));
  if (parts.at(-1) === "United States") return `${parts[0]}, ${parts[1]}`;
  const country = detailCountry(name);
  return `${parts[0]}, ${SHORT[country] || country}`;
}
const detailCountry = (name) => {
  for (const full of Object.keys(SHORT)) if (name.endsWith(full)) return full;
  return name.split(",").at(-1).trim();
};
const isFlorida = (name) => /, FL, United States$/.test(name);

// The name a label uses: TeleGeography's short form where its full name is long.
const SHORT_NAME = {
  "america-movil-submarine-cable-system-1-amx-1": "AMX-1",
  "bahamas-internet-cable-system-bics": "BICS",
  "carnival-submarine-network-1-csn-1": "CSN-1",
  "colombia-florida-express-cfx-1": "CFX-1",
  "mid-atlantic-crossing-mac": "Mid-Atlantic Crossing",
  "pacific-caribbean-cable-system-pccs": "PCCS",
  "south-america-1-sam-1": "SAm-1",
};

// Only cables in service: TeleGeography's planned systems are left out, and
// retired ones are no longer in its data at all.
const dropped = [];
const cables = cableIds.flatMap((id) => {
  const detail = read(join("cab", `${id}.json`));
  if (detail.is_planned) { dropped.push(`${detail.name} (planned, ${detail.rfs})`); return []; }
  const landings = detail.landing_points.map((p) => {
    const [lon, lat] = points.get(p.id);
    return { name: city(p.name), place: place(p.name), florida: isFlorida(p.name), lon: round(lon), lat: round(lat) };
  });
  const paths = shapes.get(id)
    .map((line) => pack(line))
    .filter((line) => line.length >= 4);
  const year = parseInt(String(detail.rfs).match(/\d{4}/)?.[0] || "0", 10);
  return [{ id, name: detail.name, short: SHORT_NAME[id] || detail.name, year, landings, paths }];
});

const out = {
  _comment: `Submarine cables with a Florida landing point, from TeleGeography's public Submarine Cable Map data (submarinecablemap.com, api/v3 cable and landing point GeoJSON), pulled ${pulled}. Only cables in service; routes are as published. Land outlines are Natural Earth 1:50m land and sea depths are Natural Earth 1:10m bathymetry (both public domain). Lines and rings are packed as hundredths of a degree, each point as its step from the one before. Rebuilt by scripts/build-landing-station.mjs.`,
  source: "https://www.submarinecablemap.com",
  pulled,
  box: BOX,
  dropped,
  // NAP of the Americas, 50 NE 9th Street, Miami: where many of these cables meet.
  nap: { lon: -80.19, lat: 25.78 },
  cables,
  land,
  depths,
};
writeFileSync(new URL("../js/landing-station-data.json", import.meta.url), JSON.stringify(out) + "\n");
const bytes = JSON.stringify(out).length;
if (dropped.length) console.log(`left out: ${dropped.join("; ")}`);
console.log(`${cables.length} cables, ${cables.reduce((n, c) => n + c.paths.reduce((m, p) => m + p.length / 2, 0), 0)} cable points, ${land.length} land rings, ${depths.map((d) => `${d.m} m: ${d.rings.length}`).join(", ")}, ${(bytes / 1024).toFixed(1)} KB`);
