import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import { PALETTE, MOLTEN, OUTLINE, RENDER, LIGHTS, QUALITY, GLOW, moltenColor } from "../src/tidewright/look.js";
import { anchor, workbench, room, hammer, ropeCoil, buoy, ingots, bucket, barrel, lantern, weld, furnace, bellows, crucible, flame, oreLump } from "../src/tidewright/parts.js";
import { BLENDS, STATS, TIERS, SMELT, tierOf, newOrder, stepHeat, zoneOf, scorching, scoreSmelt } from "../src/tidewright/order.js";

const triangles = (geometry) => geometry.attributes.position.count / 3;

test("the palette is the agreed one", () => {
  assert.deepEqual(PALETTE, {
    navy: 0x12233f, teal: 0x1f7a8c, seafoam: 0xbfe3dc, sand: 0xf6e7c8, coral: 0xff6b4a, iron: 0x4a5568, steel: 0xc9d6e2,
  });
  assert.deepEqual(MOLTEN, { edge: 0xff5a1f, mid: 0xffb627, core: 0xfff3b0 });
  assert.equal(OUTLINE.color, PALETTE.navy);
});

test("pixel ratio is capped at 1.5 on phones and 2 on desktop, with one small shadow map", () => {
  assert.equal(RENDER.phoneDpr, 1.5);
  assert.equal(RENDER.desktopDpr, 2);
  assert.ok(LIGHTS.shadowSize <= 1024);
});

test("the anchor is one weldable, symmetric piece standing on its crown", () => {
  const geometry = anchor();
  assert.deepEqual(Object.keys(geometry.attributes).sort(), ["color", "normal", "position"]);
  assert.equal(geometry.index, null);
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox;
  assert.ok(Math.abs(min.x + max.x) < 1e-3, "left and right arms match");
  assert.ok(Math.abs(min.y) < 0.06, "crown sits at the origin");
  assert.ok(max.y > 2 && max.y < 2.4);
  for (const value of geometry.attributes.position.array) assert.ok(Number.isFinite(value));
});

test("the look-test scene stays far inside the 60k triangle budget", () => {
  const walls = room();
  const lamp = lantern({});
  const scene = weld([
    ...walls.lit, ...walls.flat, ...workbench(), ...hammer({}), ...ropeCoil({}), ...buoy({}), ...ingots({}),
    ...bucket({}), ...barrel({}), ...lamp.lit, ...lamp.flat,
  ]);
  assert.ok(scene, "every part welds into one mesh");
  const total = triangles(scene) + triangles(anchor()) * 2; // the anchor draws twice: body and outline hull
  assert.ok(total < 20000, `${total} triangles`);
});

test("the furnace station welds into the room and stays inside the triangle budget", () => {
  const walls = room();
  const hearth = furnace();
  const blower = bellows(1);
  const lamp = lantern({});
  const set = weld([
    ...walls.lit, ...workbench(), ...hammer({}), ...ropeCoil({}), ...buoy({}), ...ingots({}), ...bucket({}),
    ...barrel({}), ...lamp.lit, ...hearth.lit, ...blower.fixed,
  ]);
  assert.ok(set, "the static set is one mesh");
  const moving = triangles(blower.board) + triangles(blower.leather) + triangles(hearth.coals)
    + triangles(crucible()) * 2 + triangles(flame()) * 10 + triangles(oreLump()) * 6;
  // Bloom draws the set three times a frame: shadow, color and the glow mask.
  const frame = (triangles(set) + moving) * 3;
  assert.ok(frame < 30000, `${frame} triangles a frame`);
});

test("molten color runs dark, edge, mid, core as the temperature rises", () => {
  const color = new THREE.Color();
  const hex = (t) => moltenColor(t, color).getHex();
  assert.equal(hex(0.3), MOLTEN.edge);
  assert.equal(hex(0.65), MOLTEN.mid);
  assert.equal(hex(1), MOLTEN.core);
  assert.equal(hex(5), MOLTEN.core);
  const cold = moltenColor(0, color);
  assert.ok(cold.r < 0.1 && cold.g < 0.05);
});

test("bloom runs at half resolution, and quality colors run blue to orange", () => {
  assert.equal(GLOW.scale, 0.5);
  const channel = (hex, shift) => (hex >> shift) & 255;
  assert.ok(channel(QUALITY.low, 0) > channel(QUALITY.low, 16), "low quality is blue");
  assert.ok(channel(QUALITY.high, 16) > channel(QUALITY.high, 0), "high quality is orange");
});

test("ore blends trade Tough for Light, and tougher ore melts hotter", () => {
  assert.equal(BLENDS.length, 3);
  for (const blend of BLENDS) assert.equal(blend.tough + blend.light, 4);
  const byTough = [...BLENDS].sort((a, b) => a.tough - b.tough);
  for (let i = 1; i < byTough.length; i += 1) assert.ok(byTough[i].band.center > byTough[i - 1].band.center);
  for (const blend of BLENDS) {
    assert.ok(blend.band.center + blend.band.half + SMELT.scorchMargin < SMELT.max, "there is room to overshoot");
    assert.ok(blend.band.center - blend.band.half > SMELT.freeBelow);
  }
});

test("a new order has an empty five-stat passport and no temperature", () => {
  const order = newOrder(BLENDS[0]);
  assert.deepEqual(Object.keys(order.passport), STATS.map((stat) => stat.id));
  assert.deepEqual(Object.keys(order.passport), ["purity", "fill", "strength", "edge", "fit"]);
  assert.ok(Object.values(order.passport).every((value) => value === null));
  assert.equal(order.temperature, 0);
});

test("heat rises while pumping, falls when let go, and stays in range", () => {
  let heat = 0.1;
  for (let i = 0; i < 600; i += 1) heat = stepHeat(heat, true, 1 / 60);
  assert.equal(heat, SMELT.max);
  const top = heat;
  heat = stepHeat(heat, false, 0.5);
  assert.ok(heat < top);
  for (let i = 0; i < 6000; i += 1) heat = stepHeat(heat, false, 1 / 60);
  assert.equal(heat, 0);
});

test("the band is scored: best in the middle, worse at the edge, worse again with slips and scorching", () => {
  const { band } = BLENDS[1];
  assert.equal(zoneOf(band.center, band), "band");
  assert.equal(zoneOf(band.center - band.half - 0.01, band), "cool");
  assert.equal(zoneOf(band.center + band.half + 0.01, band), "hot");
  assert.equal(scorching(band.center + band.half + 0.01, band), false);
  assert.equal(scorching(band.center + band.half + SMELT.scorchMargin + 0.01, band), true);

  const middle = scoreSmelt({ heat: band.center, band });
  const edge = scoreSmelt({ heat: band.center + band.half, band });
  assert.equal(middle, 1);
  assert.ok(edge < middle && edge >= 0.4);
  assert.equal(tierOf(middle).id, "perfect");
  assert.equal(tierOf(edge).id, "fair");
  assert.ok(scoreSmelt({ heat: band.center, band, slips: 1 }) < middle);
  assert.ok(scoreSmelt({ heat: band.center, band, scorch: 1 }) < middle);
  assert.ok(scoreSmelt({ heat: band.center + band.half, band, slips: 9, scorch: 9 }) > 0);
});

test("every quality tier has its own icon, so color never carries the meaning alone", () => {
  assert.equal(new Set(TIERS.map((tier) => tier.icon)).size, TIERS.length);
  assert.equal(tierOf(0).id, "rough");
  assert.equal(tierOf(0.5).id, "fair");
  assert.equal(tierOf(0.7).id, "fine");
  assert.equal(tierOf(0.95).id, "perfect");
});
