// The homelab map page: steps move the way the keys promise, names are private data and are
// checked before they are kept, and the page's files are generic and fit the hub's policy.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { BOXES, CABLES, POWER, START, applyNames, back, chooseCable, choosePart, cleanName, cleanNames, describeCables, goTo, lengthText } from "../hub/tools/homelab-map/model.js";
import { ARCS, POINTS, arc, dashRow, facing, lengthOf, resample, solid, stub, toScene } from "../play-src/src/homelab-map/cables.js";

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
  assert.deepEqual(goTo(START, 3), { step: 3, box: "nas", part: null, cable: null });
  assert.deepEqual(goTo(START, 3, "nothing"), { step: 3, box: "nas", part: null, cable: null });
  assert.equal(goTo(START, 9), START);
  let s = choosePart(goTo(START, 3, "firewall"), "memory");
  assert.deepEqual(s, { step: 3, box: "firewall", part: "memory", cable: null });
  assert.equal(goTo(s, 3).part, "memory");
  assert.equal(goTo(s, 3, "minipc").part, null);
  s = back(s); assert.deepEqual(s, { step: 3, box: "firewall", part: null, cable: null });
  s = back(s); assert.deepEqual(s, { step: 2, box: "firewall", part: null, cable: null });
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

// ---- cables

const measured = new Map(JSON.parse(read("hub/tools/homelab-map/model/cables.json")).cables.map((c) => [c.id, c]));
const drawn = CABLES.filter((c) => c.drawn);

test("every cable is told apart by number, colour and pattern, never by colour alone", () => {
  for (const key of ["n", "color", "dash"]) assert.equal(new Set(drawn.map((c) => String(c[key]))).size, drawn.length, key);
  assert.deepEqual(CABLES.map((c) => c.n), [1, 2, 3, 4, 5, 6, 7, 8]);
  // red-green safe: nothing that is mainly red or mainly green
  for (const c of drawn) {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.color.slice(i, i + 2), 16));
    assert.ok(!(g > r + 30 && g > b + 30), `${c.id} is not green`);
    assert.ok(!(r > 180 && g < 110 && b < 110), `${c.id} is not red`);
  }
  for (const c of [...drawn.map((c) => c.id), ...POWER]) { assert.ok(measured.has(c), c); assert.ok(ARCS[c], c); }
  assert.equal(measured.size, drawn.length + POWER.length);
});

test("cable ends match the parts their plugs are on in the model", () => {
  const boxOf = (anchor) => BOXES.find((b) => [...b.case, ...b.parts.flatMap((p) => p.nodes)].some((n) => (node.get(n).children || []).some((i) => gltf.nodes[i].name === anchor)))?.id ?? null;
  for (const c of drawn) assert.deepEqual([boxOf(`anchor_${c.id}_a`), boxOf(`anchor_${c.id}_b`)], c.ends, c.id);
});

// The space each box takes up with the boxes apart, from the corners of its meshes.
function boundsOf(name, lift) {
  const lo = [9, 9, 9], hi = [-9, -9, -9], full = { 5120: 127, 5121: 255, 5122: 32767, 5123: 65535 };
  const turn = ([x, y, z, w], [a, b, c]) => { const u = 2 * (y * c - z * b), v = 2 * (z * a - x * c), t = 2 * (x * b - y * a); return [a + w * u + y * t - z * v, b + w * v + z * u - x * t, c + w * t + x * v - y * u]; };
  const walk = (n, up) => {
    assert.ok(!n.matrix, n.name);
    const at = (p) => up(turn(n.rotation || [0, 0, 0, 1], p.map((v, k) => v * (n.scale || [1, 1, 1])[k])).map((v, k) => v + (n.translation || [0, 0, 0])[k]));
    for (const r of n.mesh == null ? [] : gltf.meshes[n.mesh].primitives) {
      const a = gltf.accessors[r.attributes.POSITION], d = a.normalized ? full[a.componentType] : 1;
      for (let c = 0; c < 8; c++) at([0, 1, 2].map((k) => (c >> k & 1 ? a.max : a.min)[k] / d)).forEach((v, k) => { lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); });
    }
    for (const i of n.children || []) walk(gltf.nodes[i], at);
  };
  walk(node.get(name), (p) => p.map((v, k) => v + lift[k]));
  return { lo, hi };
}

test("with the boxes apart, arcs start and end in their ports and none tangle or pass through a box", () => {
  const lift = Object.fromEntries(BOXES.map((b) => [b.id, b.lift]));
  const solids = BOXES.map((b) => ({ id: b.id, ...boundsOf(b.id, b.lift) }));
  const arcs = drawn.map((c) => {
    const path = measured.get(c.id).path_m.map(toScene), at = (p, box) => (box ? p.map((v, i) => v + lift[box][i]) : p);
    const ports = { a: at(path[0], c.ends[0]), b: at(path.at(-1), c.ends[1]) }, p = arc(c.id, ports, facing(path));
    assert.ok(lengthOf([p.at(-1), ports.b]) < 1e-9, c.id);
    if (c.ends[0]) assert.ok(lengthOf([p[0], ports.a]) < 1e-9, c.id);
    const out = p.filter((_, i) => lengthOf(p.slice(0, i + 1)) > 0.03 && lengthOf(p.slice(i)) > 0.03);
    for (const b of solids) assert.ok(!out.some((q) => q.every((v, k) => v > b.lo[k] && v < b.hi[k])), `${c.id} passes through ${b.id}`);
    // side by side ports are only 15 mm apart, so look past the first 6 cm at each end
    const from = p.findIndex((_, i) => lengthOf(p.slice(0, i + 1)) > 0.06), to = p.findLastIndex((_, i) => lengthOf(p.slice(i)) > 0.06);
    return p.slice(from, to + 1);
  });
  for (let i = 0; i < arcs.length; i++) for (let j = i + 1; j < arcs.length; j++) {
    const gap = Math.min(...arcs[i].flatMap((p) => arcs[j].map((q) => lengthOf([p, q]))));
    assert.ok(gap > 0.04, `${drawn[i].id} and ${drawn[j].id} come within ${(gap * 1000).toFixed(0)} mm`);
  }
});

test("cable shapes: even points, a stub that fades from its port, dashes that repeat", () => {
  const p = resample([[0, 0, 0], [1, 0, 0], [1, 1, 0]]);
  assert.equal(p.length, POINTS); assert.ok(Math.abs(lengthOf(p) - 2) < 0.03);
  for (const end of ["a", "b"]) {
    const s = stub(end, [1, 2, 3], [0, 0, -1], 0.1), k = solid.stub(end), port = end === "a" ? 0 : POINTS - 1;
    assert.deepEqual(s[port], [1, 2, 3]); assert.equal(k[port], 1); assert.equal(k[POINTS - 1 - port], 0);
  }
  assert.ok(dashRow([]).every((v) => v === 255));
  const row = dashRow([30, 10], 40); assert.equal(row.filter((v) => v === 255).length, 30);
});

test("choosing a cable: it is let go by Esc or a second click, and never shown on a box it doesn't touch", () => {
  const two = chooseCable(goTo(START, 2), "nas");
  assert.deepEqual(two, { step: 2, box: null, part: null, cable: "nas" });
  assert.equal(chooseCable(two, "nas").cable, null);
  assert.equal(goTo(two, 1).cable, "nas");
  assert.deepEqual(back(two), { step: 2, box: null, part: null, cable: null });
  assert.equal(goTo(two, 3, "nas").cable, null);
  const open = goTo(START, 3, "firewall");
  assert.equal(chooseCable(open, "wan").step, 3);
  assert.deepEqual(chooseCable(open, "nas"), { step: 2, box: "firewall", part: null, cable: "nas" });
  assert.equal(chooseCable(open, "kvm_usb").step, 3);
  assert.equal(chooseCable(choosePart(open, "lid"), "wan").part, null);
  assert.equal(chooseCable(open, "nothing").cable, null);
});

test("ports are private data: plain without them, checked like names", () => {
  const plain = describeCables(null, applyNames(null));
  assert.deepEqual(plain[0].sides.map((s) => [s.place, s.port]), [["Wall jack", ""], ["Firewall", ""]]);
  assert.equal(plain[3].route, "Switch to mini PC");
  assert.equal(plain[7].route, "Not plugged in");
  const names = cleanNames({ cables: { lan: { a: "Port A", b: "192.0.2.1" }, other: { a: "x" } } });
  assert.deepEqual(names, { boxes: {}, cables: { lan: { a: "Port A" } } });
  assert.deepEqual(describeCables(names, applyNames(names))[1].sides.map((s) => s.port), ["Port A", ""]);
  assert.equal(lengthText(757), "About 0.8 m"); assert.equal(lengthText(1221, true), "About 1.2 m in view"); assert.equal(lengthText(undefined), "No data");
});

test("the page fits the hub's policy and is registered", () => {
  const html = read("hub/tools/homelab-map/index.html");
  assert.doesNotMatch(html, /\sstyle=|\son[a-z]+=|<style|<script(?![^>]*\ssrc=)|https?:\/\//);
  for (const [, id] of read("hub/tools/homelab-map/map.js").matchAll(/\$\("#([\w-]+)"\)/g)) assert.ok(html.includes(`id="${id}"`), `#${id} is on the page`);
  assert.equal(JSON.parse(read("hub/tools.json")).tools.filter((t) => t.route === "/hub/tools/homelab-map/").length, 1);
  assert.match(read("play-src/package.json"), /"build:homelab"/);
});

test("the page works without 3D, without motion and without a mouse", () => {
  const html = read("hub/tools/homelab-map/index.html"), js = read("hub/tools/homelab-map/map.js"), css = read("hub/tools/homelab-map/map.css");
  // no WebGL, no script, no model, or a view that dies later: each one leaves the lists in charge
  assert.equal(js.match(/noScene\("/g).length, 4);
  assert.match(css, /\.no-3d #canvas[^{]*\{display:none\}/);
  assert.doesNotMatch(css, /\.no-3d[^{,]*(#boxes|#cables|\.detail)\s*\{[^}]*display:none/);
  assert.match(js, /setStill\(reduced\.matches\)/);
  assert.match(css, /prefers-reduced-motion:reduce\)\{\*\{transition:none!important\}\}/);
  // the view and the details can be reached, and the sheet says what it opens
  for (const id of ["canvas", "detail"]) assert.match(html, new RegExp(`id="${id}"[^>]*(tabindex|aria-label)`));
  assert.match(html, /id="sheet-toggle"[^>]*aria-expanded="false" aria-controls="detail"/);
  assert.match(js, /\["1", "2", "3"\]\.includes\(e\.key\)/); assert.match(js, /e\.key === "Escape"/);
});
