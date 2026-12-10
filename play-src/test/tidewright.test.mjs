import test from "node:test";
import assert from "node:assert/strict";
import { PALETTE, MOLTEN, OUTLINE, RENDER, LIGHTS } from "../src/tidewright/look.js";
import { anchor, workbench, room, hammer, ropeCoil, buoy, ingots, bucket, barrel, lantern, weld } from "../src/tidewright/parts.js";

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
