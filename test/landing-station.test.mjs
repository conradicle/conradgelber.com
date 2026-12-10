import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { makeView, viewFrom, restCamera, basinCamera, roamArea, placeMap, buildNetwork, unpack, farEnd, cableLine, CONFIG } from "../js/landing-station.js";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const data = JSON.parse(read("js/landing-station-data.json"));
const byId = (id) => data.cables.find((c) => c.id === id);
const networks = new Map(data.cables.map((c) => [c.id, buildNetwork(c)]));
const KX = Math.cos(CONFIG.PARALLEL * Math.PI / 180);

// The hero as the page lays it out at a few widths: the portrait's box and the hero's height.
const LAYOUTS = {
  393: { photo: { left: 20, top: 64, right: 180, bottom: 224 }, height: 710 },
  768: { photo: { left: 510, top: 94, right: 730, bottom: 314 }, height: 503 },
  1280: { photo: { left: 824, top: 132, right: 1044, bottom: 352 }, height: 585 },
  1440: { photo: { left: 904, top: 132, right: 1124, bottom: 352 }, height: 585 },
  1920: { photo: { left: 1144, top: 132, right: 1364, bottom: 352 }, height: 585 },
};
function viewAt(width) {
  const { photo, height } = LAYOUTS[width];
  const place = placeMap(width, height, photo, width < CONFIG.SMALL_WIDTH);
  return { place, photo, view: makeView(width, height, place.miami, place.degPx) };
}

test("the data says where it came from and when", () => {
  assert.match(data._comment, /TeleGeography/);
  assert.match(data._comment, /submarinecablemap\.com/);
  assert.match(data._comment, /Natural Earth/);
  assert.match(data.pulled, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(data._comment.includes(data.pulled));
});

test("only cables in service are drawn, and the rest are listed as dropped", () => {
  for (const cable of data.cables) assert.ok(!cable.planned, cable.id);
  assert.ok(Array.isArray(data.dropped));
  for (const note of data.dropped) assert.match(note, /\((planned|retired)/);
  const total = data.cables.reduce((n, c) => n + c.paths.reduce((m, p) => m + p.length / 2, 0), 0);
  assert.ok(total < 3000, `${total} cable points`);
});

test("one dot marks the NAP of the Americas in downtown Miami", () => {
  assert.ok(Math.abs(data.nap.lon - -80.19) < 0.05 && Math.abs(data.nap.lat - 25.78) < 0.05);
});

test("packed lines unpack to degrees", () => {
  assert.deepEqual([...unpack([-8020, 2580, 10, -5, -30, 0])], [-80.2, 25.8, -80.1, 25.75, -80.4, 25.75]);
});

test("every cable lands in Florida and has a usable route", () => {
  assert.ok(data.cables.length >= 15);
  const { west, east, south, north } = data.box;
  for (const cable of data.cables) {
    assert.ok(cable.landings.some((l) => l.florida), cable.id);
    assert.ok(cable.landings.length >= 2, cable.id);
    assert.ok(cable.paths.length && cable.paths.every((p) => p.length >= 4 && p.length % 2 === 0), cable.id);
    for (const packed of cable.paths) {
      const p = unpack(packed);
      for (let i = 0; i < p.length; i += 2) assert.ok(Math.abs(p[i]) <= 180 && Math.abs(p[i + 1]) <= 90, cable.id);
    }
  }
  assert.ok(data.land.length > 100 && data.land.every((ring) => ring.length >= 6 && ring.length % 2 === 0));
  for (const ring of data.land) {
    const p = unpack(ring);
    for (let i = 0; i < p.length; i += 2) assert.ok(p[i] >= west - 0.01 && p[i] <= east + 0.01 && p[i + 1] >= south - 0.01 && p[i + 1] <= north + 0.01);
  }
});

test("the sea's depths run from the shelf to the abyss", () => {
  assert.deepEqual(data.depths.map((d) => d.m), [200, 1000, 2000, 3000, 4000, 5000, 6000]);
  assert.equal(CONFIG.DEPTH_CUT.length, data.depths.length);
  for (const level of data.depths) assert.ok(level.rings.length > 5 && level.rings.every((ring) => ring.length >= 6 && ring.length % 2 === 0), String(level.m));
});

test("labels name the far end, in plain text", () => {
  assert.equal(farEnd(byId("south-america-1-sam-1")).name, "Las Toninas");
  assert.equal(farEnd(byId("monet")).place, "Santos, Brazil");
  assert.equal(farEnd(byId("gtmo-1")).place, "Guantanamo Bay, Cuba");
  for (const cable of data.cables) {
    assert.ok(!/[—–‘’“”]/.test(cable.name), cable.name);
    for (const l of cable.landings) assert.ok(!/[—–‘’“”]/.test(l.place), l.place);
    // One plain line: name, year, Florida end(s) and the far end.
    const line = cableLine(cable);
    assert.match(line, /^[^,]+, \d{4}, .+ FL to .+$/, line);
    assert.ok(!/[—–]/.test(line), line);
  }
  assert.equal(cableLine(byId("south-america-1-sam-1")), "SAm-1, 2001, Boca Raton FL to Las Toninas, Argentina");
});

test("the rest view keeps Miami pinned, and zooming out frames the whole basin", () => {
  for (const width of [393, 1280, 1920]) {
    const { place } = viewAt(width), { height } = LAYOUTS[width];
    const home = restCamera(width, height, place.miami, place.degPx);
    const [x, y] = viewFrom(width, height, home).project(CONFIG.MIAMI.lon, CONFIG.MIAMI.lat);
    assert.ok(Math.abs(x - place.miami[0]) < 0.01 && Math.abs(y - place.miami[1]) < 0.01, String(width));
    const basin = basinCamera(width, height, home);
    assert.ok(basin.deg < home.deg, String(width));
    assert.ok(basin.lon > CONFIG.BASIN.west && basin.lon < CONFIG.BASIN.east && basin.lat > CONFIG.BASIN.south && basin.lat < CONFIG.BASIN.north);
    const area = roamArea(home, basin);
    assert.ok(area.west < home.lon && area.east > home.lon && area.south < home.lat && area.north > home.lat);
  }
});

test("Miami lands where it is pinned", () => {
  const view = makeView(1440, 600, [846, 370], 16.7);
  const [x, y] = view.project(CONFIG.MIAMI.lon, CONFIG.MIAMI.lat);
  assert.ok(Math.abs(x - 846) < 0.01 && Math.abs(y - 370) < 0.01);
  // North is up and east is right.
  const [xe, yn] = view.project(CONFIG.MIAMI.lon + 5, CONFIG.MIAMI.lat + 5);
  assert.ok(xe > x && yn < y);
});

test("the map sits beside the portrait when there is room, and below it when there is not", () => {
  for (const width of [1280, 1440, 1920]) {
    const { place, photo } = viewAt(width);
    assert.ok(place.beside, String(width));
    assert.ok(place.miami[0] > photo.right && place.miami[0] < width, String(width));
    assert.ok(place.degPx >= CONFIG.BESIDE.min && place.degPx <= CONFIG.BESIDE.max, String(width));
  }
  const tablet = viewAt(768);
  assert.ok(!tablet.place.beside && tablet.place.miami[0] < tablet.photo.left && tablet.place.miami[1] > tablet.photo.bottom);
  const phone = viewAt(393);
  assert.equal(phone.place.degPx, CONFIG.DEG_PX_SMALL);
  assert.ok(phone.place.miami[0] > phone.photo.right);
});

test("on a desktop or a phone, no cable passes behind the portrait", () => {
  for (const width of [393, 1280, 1440, 1920]) {
    const { view, photo } = viewAt(width);
    const cx = (photo.left + photo.right) / 2, cy = (photo.top + photo.bottom) / 2, radius = (photo.right - photo.left) / 2;
    for (const cable of data.cables) {
      const net = networks.get(cable.id);
      let hidden = 0;
      for (const piece of net.pieces) for (let i = 1; i < piece.length; i++) {
        const [x0, y0] = view.project(net.lon[piece[i - 1]], net.lat[piece[i - 1]]), [x1, y1] = view.project(net.lon[piece[i]], net.lat[piece[i]]);
        if (Math.hypot((x0 + x1) / 2 - cx, (y0 + y1) / 2 - cy) < radius) hidden += Math.hypot(x1 - x0, y1 - y0);
      }
      assert.ok(hidden < 2, `${cable.id} at ${width}: ${hidden.toFixed(0)}px behind the photo`);
    }
  }
});

test("every cable's strokes run away from Florida", () => {
  for (const cable of data.cables) {
    const net = networks.get(cable.id);
    assert.ok(net.count > 10 && net.pieces.length > 0, cable.id);
    assert.ok([...net.dist].every((d) => Number.isFinite(d)), `${cable.id} has a point the intro never reaches`);
    assert.ok([...net.dist].some((d) => d === 0), `${cable.id} starts in Florida`);
    for (const piece of net.pieces) {
      for (let i = 1; i < piece.length; i++) assert.ok(net.dist[piece[i]] >= net.dist[piece[i - 1]] - 1e-4, cable.id);
    }
  }
});

test("light only rides cables in service, from Florida outward", () => {
  let lit = 0;
  for (const cable of data.cables) {
    const net = networks.get(cable.id);
    for (const route of net.routes) {
      const { nodes } = route;
      assert.ok(!cable.landings[route.landing].florida, cable.id);
      assert.equal(net.dist[nodes[0]], 0, `${cable.id} starts in Florida`);
      // Each step is to a neighbouring point, farther from Florida.
      for (let i = 1; i < nodes.length; i++) {
        const a = nodes[i - 1], b = nodes[i];
        assert.ok(Math.hypot((net.lon[a] - net.lon[b]) * KX, net.lat[a] - net.lat[b]) < 0.4, cable.id);
        assert.ok(net.dist[b] > net.dist[a], cable.id);
      }
    }
    if (net.routes.length) lit++;
  }
  assert.ok(lit >= 14);
});

test("the script and its data stay small", () => {
  const bytes = gzipSync(read("js/landing-station.js")).length + gzipSync(read("js/landing-station-data.json")).length;
  assert.ok(bytes < 60 * 1024, `${bytes} bytes gzipped`);
});

test("the homepage mounts Landing Station and nothing of the jellyfish", () => {
  const html = read("index.html");
  assert.match(html, /data-hero="landing-station"/);
  // Exactly one canvas, which keyboard users can reach.
  assert.equal(html.match(/<canvas class="landing-station"/g).length, 1);
  assert.match(html, /<canvas class="landing-station" tabindex="0" role="application"[^>]*aria-label="[^"]+"/);
  assert.match(html, /src="\/js\/landing-station\.js\?v=\d+"/);
  assert.match(html, /og-image-chart\.jpg/);
  assert.ok(!/jellyfish/i.test(html));
  assert.ok(!/jellyfish/i.test(read("style.css")));
});
