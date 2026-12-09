import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { makeView, buildScene, farEnd, CONFIG } from "../js/landing-station.js";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const data = JSON.parse(read("js/landing-station-data.json"));
const byId = (id) => data.cables.find((c) => c.id === id);

test("the data says where it came from and when", () => {
  assert.match(data._comment, /TeleGeography/);
  assert.match(data._comment, /submarinecablemap\.com/);
  assert.match(data.pulled, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(data._comment.includes(data.pulled));
});

test("every cable lands in Florida and has a usable route", () => {
  assert.ok(data.cables.length >= 15);
  for (const cable of data.cables) {
    assert.ok(cable.landings.some((l) => l.florida), cable.id);
    assert.ok(cable.landings.length >= 2, cable.id);
    assert.ok(cable.paths.length && cable.paths.every((p) => p.length >= 4 && p.length % 2 === 0), cable.id);
    for (const p of cable.paths) for (let i = 0; i < p.length; i += 2) {
      assert.ok(Math.abs(p[i]) <= 180 && Math.abs(p[i + 1]) <= 90, cable.id);
    }
  }
  assert.ok(data.land.length > 20 && data.land.every((ring) => ring.length >= 6 && ring.length % 2 === 0));
});

test("labels name the far end, in plain text", () => {
  assert.equal(farEnd(byId("south-america-1-sam-1")).name, "Las Toninas");
  assert.equal(farEnd(byId("sol")).name, "Santander");
  assert.equal(farEnd(byId("gtmo-1")).place, "Guantanamo Bay, Cuba");
  for (const cable of data.cables) for (const l of cable.landings) {
    assert.ok(!/[—–‘’“”]/.test(l.place), l.place);
  }
});

test("Miami lands where it is pinned", () => {
  const view = makeView(1440, 600, [846, 370], 16.7);
  const [c, r] = view.toCell(CONFIG.MIAMI.lon, CONFIG.MIAMI.lat);
  assert.ok(Math.abs(c * view.cw - 846) < 0.01 && Math.abs(r * view.ch - 370) < 0.01);
  // North is up and east is right.
  const [ce, rn] = view.toCell(CONFIG.MIAMI.lon + 5, CONFIG.MIAMI.lat + 5);
  assert.ok(ce > c && rn < r);
});

test("packets only ride cables in service, from Florida outward", () => {
  const view = makeView(1440, 600, [846, 370], 16.7);
  const scene = buildScene(data, view);
  for (const cable of scene.cables) {
    if (cable.planned) { assert.equal(cable.routes.length, 0, cable.id); continue; }
    for (const route of cable.routes) {
      const home = cable.landings.filter((l) => l.florida && l.cell >= 0).map((l) => l.cell);
      assert.ok(home.includes(route[1] * view.cols + route[0]), `${cable.id} starts in Florida`);
      // Each step moves to a neighbouring cell.
      for (let i = 2; i < route.length; i += 2) {
        assert.ok(Math.abs(route[i] - route[i - 2]) <= 1 && Math.abs(route[i + 1] - route[i - 1]) <= 1, cable.id);
      }
    }
  }
  assert.ok(scene.cables.filter((c) => c.routes.length).length >= 10);
});

test("the homepage mounts Landing Station and nothing of the jellyfish", () => {
  const html = read("index.html");
  assert.match(html, /data-hero="landing-station"/);
  assert.match(html, /<canvas class="landing-station" aria-hidden="true">/);
  assert.match(html, /src="\/js\/landing-station\.js\?v=\d+"/);
  assert.ok(!/jellyfish/i.test(html));
  assert.ok(!/jellyfish/i.test(read("style.css")));
});
