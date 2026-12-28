// The homelab map page: steps move the way the keys promise, names are private data and are
// checked before they are kept, and the page's files are generic and fit the hub's policy.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { BOXES, START, applyNames, back, choosePart, cleanName, cleanNames, goTo } from "../hub/tools/homelab-map/model.js";

const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const gltf = JSON.parse(read("hub/tools/homelab-map/model/homelab.gltf"));
const node = new Map(gltf.nodes.map((n) => [n.name, n]));

test("every part on the page is a real part of the model, and none is left out", () => {
  for (const box of BOXES) {
    const children = node.get(box.id).children.map((i) => gltf.nodes[i]);
    const movable = children.filter((n) => n.extras?.explode).map((n) => n.name).sort();
    assert.deepEqual(box.parts.flatMap((p) => p.nodes).sort(), movable, box.id);
    for (const c of box.case) assert.ok(children.some((n) => n.name === c), `${box.id} has ${c}`);
    assert.equal(new Set(box.parts.map((p) => p.id)).size, box.parts.length);
  }
});

test("steps: 3 always has a box, and Esc walks back one step at a time", () => {
  assert.deepEqual(goTo(START, 3), { step: 3, box: "nas", part: null });
  assert.deepEqual(goTo(START, 3, "nothing"), { step: 3, box: "nas", part: null });
  assert.equal(goTo(START, 9), START);
  let s = choosePart(goTo(START, 3, "firewall"), "memory");
  assert.deepEqual(s, { step: 3, box: "firewall", part: "memory" });
  assert.equal(goTo(s, 3).part, "memory");
  assert.equal(goTo(s, 3, "minipc").part, null);
  s = back(s); assert.deepEqual(s, { step: 3, box: "firewall", part: null });
  s = back(s); assert.deepEqual(s, { step: 2, box: "firewall", part: null });
  assert.equal(goTo(s, 3).box, "firewall");
  s = back(s); assert.deepEqual(s, START);
  assert.equal(back(s), s);
});

test("a part is chosen, let go by choosing it again, and must exist", () => {
  const open = goTo(START, 3, "nas");
  assert.equal(choosePart(choosePart(open, "gpu"), "gpu").part, null);
  assert.equal(choosePart(open, "lid").part, null);
  assert.equal(choosePart(START, "gpu"), START);
});

test("names fall back to plain words, and the plain word is not said twice", () => {
  for (const b of applyNames(null)) { assert.equal(b.name, b.role); assert.equal(b.plain, ""); for (const p of b.parts) assert.equal(p.name, p.label); }
  const [nas] = applyNames({ boxes: { nas: { name: "Example case", parts: { gpu: "Example card", psu: "Example 1 W power supply" } } } });
  assert.deepEqual([nas.name, nas.plain], ["Example case", "Storage"]);
  const part = (id) => nas.parts.find((p) => p.id === id);
  assert.deepEqual([part("gpu").name, part("gpu").plain], ["Example card", "Graphics card"]);
  assert.equal(part("psu").plain, "");
});

test("addresses, hardware ids and hostnames are never kept as names", () => {
  for (const bad of ["Box at 192.0.2.10", "00:00:5e:00:53:01", "2001:db8:0:0:1::1", "nas.example.com", "box.local", "x".repeat(91), 5, null]) assert.equal(cleanName(bad), "", String(bad));
  for (const good of ["Example N6 case", "4x 2.5G, model A-1/B2", "32 GB (2x 16 GB)"]) assert.equal(cleanName(good), good);
  assert.equal(cleanName("  two\n lines "), "two lines");
  assert.equal(cleanNames({ boxes: { other: { name: "x" }, nas: { parts: { nope: "x" } } } }), null);
  assert.equal(cleanNames("text"), null);
  assert.deepEqual(cleanNames({ secret: 1, boxes: { ups: { name: "Example", serial: "1" } } }), { boxes: { ups: { name: "Example", parts: {} } } });
});

test("the page fits the hub's policy and is registered", () => {
  const html = read("hub/tools/homelab-map/index.html");
  assert.doesNotMatch(html, /\sstyle=|\son[a-z]+=|<style|<script(?![^>]*\ssrc=)|https?:\/\//);
  for (const [, id] of read("hub/tools/homelab-map/map.js").matchAll(/\$\("#([\w-]+)"\)/g)) assert.ok(html.includes(`id="${id}"`), `#${id} is on the page`);
  assert.equal(JSON.parse(read("hub/tools.json")).tools.filter((t) => t.route === "/hub/tools/homelab-map/").length, 1);
  assert.match(read("play-src/package.json"), /"build:homelab"/);
});
