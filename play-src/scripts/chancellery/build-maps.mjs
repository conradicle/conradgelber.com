// Draws Chancellery's maps ahead of time: one small JSON file per war in
// ../chancellery/maps/, holding SVG paths for the countries of the period,
// a graticule, and the war's pins already projected. The browser only has to
// put them on the page; no map library is shipped.
//
//   node scripts/borderline/fetch-sources.mjs   (once: downloads the sources)
//   node scripts/chancellery/build-maps.mjs
//
// Sources, the same pinned files Borderline uses (see borderline/config.mjs):
//   CShapes-Europe (Schvitz et al. 2022) for 1870 and 1914;
//   historical-basemaps (Ourednik) world_1800 for the Napoleonic map, whose
//   borders are approximate.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import mapshaper from 'mapshaper';
import { geoConicConformal, geoPath, geoGraticule, geoArea } from 'd3-geo';
import { RAW_DIR, SITE } from '../borderline/config.mjs';
import { WARS_DIR, warFiles } from './build-wars.mjs';

const OUT_DIR = path.join(SITE, 'chancellery/maps');
const WIDTH = 720;

const read = (file) => {
  const p = path.join(RAW_DIR, file);
  if (!existsSync(p)) throw new Error('missing ' + p + '\nrun: node scripts/borderline/fetch-sources.mjs');
  return JSON.parse(readFileSync(p, 'utf8'));
};

const NGC = ['Germany', 'Anhalt', 'Bremen', 'Lippe-Detmold', 'Mecklenburg-Schwerin', 'Mecklenburg-Strelitz', 'Oldenburg', 'Reuss',
  'Saxe-Altenburg', 'Saxe-Coburg-Gotha', 'Saxe-Meiningen', 'Saxe-Weimar', 'Saxony', 'Schaumburg Lippe', 'Waldeck', 'Wolfenbuttel'];
const TINY = ['Andorra', 'Monaco', 'San Marino', 'Liechtenstein', 'Malta', 'Iceland', 'Tunisia'];
const GERMAN_1800 = ['Bavaria', 'Baden', 'Württemberg', 'Saxony', 'Hanover', 'Thuringia', 'Swabia', 'Mecklenburg-Schwerin', 'Mecklenburg-Strelitz',
  'Oldenburg', 'Brunswick', 'Anhalt', 'Lippe-Detmold', 'Schaumburg-Lippe', 'Waldeck', 'Hohenzollern', 'Hamburg', 'Bremen', 'Lübeck', 'Cuxhaven', 'Luxembourg'];
const ITALIAN_1800 = ['Kingdom of Sardinia', 'Lombardy', 'Venetia', 'Parma', 'Papal States', 'Tuscany', 'Modena', 'Lucca', 'Massa', 'Pontremoli', 'Fivizzano', 'Kingdom of the Two Sicilies'];

const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Each base: the view (west, south, east, north), where its features come
// from, and how a source feature maps to a region { id, name } (or null).
const BASES = {
  'europe-1870': {
    view: [-6.5, 42.2, 22.5, 56.6],
    features: () => cshapes(1870),
    region(name) {
      if (NGC.includes(name)) return { id: 'ngc', name: 'North German Confederation' };
      if (name.startsWith('Hesse-Darmstadt')) return { id: 'hesse', name: 'Hesse' };
      if (TINY.includes(name)) return null;
      return { id: slug(name), name };
    },
    overlays: () => [alsaceLorraine()],
    labels: { ngc: [17.2, 53.5], france: [2.2, 45.6], 'austria-hungary': [18.4, 46.3], 'united-kingdom': [-2.6, 54.2], russia: [21.2, 52.3], italy: [10.9, 44.4], sweden: [14.2, 56.2], denmark: [9.2, 56.1], bavaria: [11.6, 48.9], spain: [-3.5, 42.7], netherlands: [5.6, 52.4], switzerland: [8.1, 46.8] },
    hide: ['luxembourg', 'baden', 'wurttemberg', 'hesse', 'papal-states', 'ottoman-empire'],
  },
  'europe-1914': {
    view: [-10.5, 42, 33.5, 61],
    features: () => cshapes(1914),
    region(name) {
      if (TINY.includes(name)) return null;
      const nice = { 'Germany (Prussia)': 'Germany', 'Russia (Soviet Union)': 'Russia', 'Italy/Sardinia': 'Italy', 'Turkey (Ottoman Empire)': 'Ottoman Empire', Rumania: 'Romania' }[name] || name;
      return { id: slug(nice), name: nice };
    },
    overlays: () => [alsaceLorraine()],
    labels: { germany: [10.5, 51.6], france: [2.4, 46.9], 'austria-hungary': [17.5, 47.2], 'united-kingdom': [-2.9, 54.4], russia: [28.5, 55.6], italy: [12, 43.6], 'ottoman-empire': [29, 42.6], spain: [-3.8, 42.8], sweden: [15.5, 59.6], norway: [8.6, 60], serbia: [20.9, 43.7], romania: [25.3, 45], bulgaria: [25.3, 42.7], greece: [22.2, 39.4] },
    hide: ['luxembourg', 'albania', 'montenegro', 'alsace-lorraine', 'denmark', 'netherlands', 'belgium', 'switzerland', 'portugal'],
  },
  'europe-1800': {
    view: [-11, 35, 42, 61.5],
    features: () => read('hb_world_1800.geojson').features.filter((f) => f.geometry).map((f) => ({ ...f, properties: { Name: f.properties.NAME || '' } })),
    region(name, feature) {
      if (name === 'France' || name === 'Austrian Netherlands') return { id: 'france', name: 'France' };
      if (name === 'United Kingdom' || name === 'Kingdom of Ireland') return { id: 'united-kingdom', name: 'Great Britain' };
      if (GERMAN_1800.includes(name) || name === 'Holstein') return { id: 'german-states', name: 'German states' };
      if (ITALIAN_1800.includes(name)) return { id: 'italian-states', name: 'Italian states' };
      const nice = { 'Austrian Empire': 'Austria', 'Russian Empire': 'Russia', 'Batavian Republic': 'Holland', 'Helvetic Republic': 'Switzerland', 'Denmark-Norway': 'Denmark and Norway' }[name];
      if (nice) return { id: slug(nice), name: nice };
      if (['Spain', 'Portugal', 'Prussia', 'Sweden', 'Ottoman Empire'].includes(name)) return { id: slug(name), name };
      // Unnamed scraps of the Holy Roman Empire go with the German states.
      if (name === '') {
        const [x, y] = centroidLonLat(feature);
        if (x > 5.5 && x < 15 && y > 47 && y < 54.5) return { id: 'german-states', name: 'German states' };
      }
      return null;
    },
    overlays: () => [],
    labels: { france: [2.4, 46.9], 'united-kingdom': [-2.9, 54.4], russia: [32, 54.5], austria: [17.5, 47.3], prussia: [16.2, 52.9], spain: [-3.8, 40.2], 'ottoman-empire': [27, 41.2], 'german-states': [10, 50.4], 'italian-states': [12.3, 43], sweden: [15.5, 60.2], 'denmark-and-norway': [9, 60.6] },
    hide: ['holland', 'switzerland', 'portugal'],
  },
};

function cshapes(year) {
  return read('CShapes-Europe.geojson').features.filter((f) => f.properties.From <= year && f.properties.To >= year);
}

function centroidLonLat(feature) {
  let n = 0, sx = 0, sy = 0;
  (function walk(c) { if (typeof c[0] === 'number') { sx += c[0]; sy += c[1]; n++; } else c.forEach(walk); })(feature.geometry.coordinates);
  return [sx / n, sy / n];
}

const collection = (features) => ({ type: 'FeatureCollection', features });

async function shape(commands, inputs) {
  const out = await mapshaper.applyCommands(commands, Object.fromEntries(Object.entries(inputs).map(([k, v]) => [k, JSON.stringify(v)])));
  return JSON.parse(out['out.json']);
}

// The land France lost in 1871: France before the war, cut to Germany after.
let alsaceCache;
async function alsaceLorraine() {
  if (!alsaceCache) {
    const all = read('CShapes-Europe.geojson').features;
    const france = all.find((f) => f.properties.Name === 'France' && f.properties.From <= 1870 && f.properties.To >= 1870);
    const germany = all.find((f) => f.properties.Name === 'Germany' && f.properties.From <= 1872 && f.properties.To >= 1872);
    const cut = await shape('-i fr.json -clip de.json -filter-slivers min-area=200km2 -dissolve -o out.json format=geojson', { 'fr.json': collection([france]), 'de.json': collection([germany]) });
    // With no attributes left, mapshaper writes a bare GeometryCollection.
    const geometry = cut.type === 'GeometryCollection' ? cut.geometries[0] : cut.features[0]?.geometry;
    if (!geometry) throw new Error('Alsace-Lorraine came out empty');
    alsaceCache = { type: 'Feature', geometry, properties: { id: 'alsace-lorraine', name: 'Alsace-Lorraine', overlay: true } };
  }
  return alsaceCache;
}

// d3 reads a ring's direction to tell a country from "everything except
// that country". Turn every polygon so it means the smaller of the two.
function rewind(geometry) {
  const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.type === 'MultiPolygon' ? geometry.coordinates : [];
  for (const rings of polygons) {
    if (geoArea({ type: 'Polygon', coordinates: rings }) > 2 * Math.PI) for (const ring of rings) ring.reverse();
  }
  return geometry;
}

async function buildBase(key) {
  const base = BASES[key];
  const [w, s, e, n] = base.view;
  const tagged = [];
  for (const f of base.features()) {
    const r = base.region(f.properties.Name, f);
    if (r) tagged.push({ type: 'Feature', properties: r, geometry: f.geometry });
  }
  const pad = 6;
  const land = await shape(
    `-i in.json -clip bbox=${w - pad},${s - pad},${e + pad},${n + pad} -dissolve id copy-fields=name -simplify visvalingam weighted interval=4500 keep-shapes -filter-islands min-area=900km2 -o out.json format=geojson`,
    { 'in.json': collection(tagged) });
  const features = land.features.filter((f) => f.geometry);
  for (const make of base.overlays()) features.push(await make);
  for (const f of features) rewind(f.geometry);

  // A conic projection fitted to the view, like a printed atlas plate.
  const frame = { type: 'Feature', geometry: { type: 'LineString', coordinates: [] } };
  for (let i = 0; i <= 40; i++) frame.geometry.coordinates.push([w + ((e - w) * i) / 40, s], [w + ((e - w) * i) / 40, n]);
  const projection = geoConicConformal().parallels([s + (n - s) / 4, n - (n - s) / 4]).rotate([-(w + e) / 2, 0]).fitWidth(WIDTH, frame);
  const height = Math.round(geoPath(projection).bounds(frame)[1][1]);
  projection.clipExtent([[0, 0], [WIDTH, height]]);
  const draw = geoPath(projection).digits(1);

  const regions = features.map((f) => {
    const id = f.properties.id;
    const at = base.labels[id] ? projection(base.labels[id]) : draw.centroid(f);
    const region = { id, name: f.properties.name, d: draw(f), x: Math.round(at[0]), y: Math.round(at[1]), label: !base.hide.includes(id) && at[0] > 30 && at[0] < WIDTH - 30 && at[1] > 14 && at[1] < height - 10 };
    if (f.properties.overlay) region.overlay = true; // drawn over another country, and only when a turn points at it
    return region;
  }).filter((r) => r.d);
  const graticule = draw(geoGraticule().step([10, 5]).extent([[w - 20, s - 10], [e + 20, n + 10]])());
  return { projection, width: WIDTH, height, regions, graticule };
}

mkdirSync(OUT_DIR, { recursive: true });
const built = {};
for (const file of warFiles()) {
  const war = JSON.parse(readFileSync(path.join(WARS_DIR, file), 'utf8'));
  if (!BASES[war.map.base]) throw new Error(`${file}: unknown map base ${war.map.base}`);
  const base = built[war.map.base] || (built[war.map.base] = await buildBase(war.map.base));
  const ids = new Set(base.regions.map((r) => r.id));
  const used = [war.map.player, ...Object.keys(war.map.tones || {}), ...war.turns.flatMap((t) => t.map?.focus || [])];
  for (const id of used) if (!ids.has(id)) throw new Error(`${file}: no region "${id}" on ${war.map.base}. Regions: ${[...ids].join(', ')}`);
  const pins = {};
  // A pin is [latitude, longitude, name] and may add which side its label
  // sits on: "e" (the default), "w", "n" or "s".
  for (const [id, [lat, lon, name, anchor]] of Object.entries(war.map.pins || {})) {
    const p = base.projection([lon, lat]);
    if (!p || p[0] < 4 || p[1] < 4 || p[0] > base.width - 4 || p[1] > base.height - 4) throw new Error(`${file}: pin "${id}" is off the map`);
    pins[id] = { name, x: Math.round(p[0] * 10) / 10, y: Math.round(p[1] * 10) / 10 };
    if (anchor) pins[id].anchor = anchor;
  }
  for (const t of war.turns) for (const id of t.map?.pins || []) if (!pins[id]) throw new Error(`${file}: turn "${t.title}" uses unknown pin "${id}"`);
  const out = { width: base.width, height: base.height, graticule: base.graticule, regions: base.regions, pins };
  const text = JSON.stringify(out);
  writeFileSync(path.join(OUT_DIR, war.id + '.json'), text + '\n');
  console.log(`${war.id}.json  ${base.regions.length} regions, ${Object.keys(pins).length} pins, ${(text.length / 1024).toFixed(1)} KB  (${base.regions.map((r) => r.id).join(' ')})`);
}
