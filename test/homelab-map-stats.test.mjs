// The homelab map's readings: only listed numbers can be stored, history adds up across a restart,
// sample numbers never pass for real ones, and each panel says "Check" or "Stale" when it should.
import test from "node:test";
import assert from "node:assert/strict";
import { fakeD1 } from "./helpers/chancellery.mjs";
import { SHAPE, increase, loadStats, saveSnapshot, validSnapshot } from "../functions/_lib/map-stats.js";
import { sampleStats } from "../functions/_lib/map-sample.js";
import { onRequestGet } from "../functions/hub/api/homelab-map/stats.js";
import { LIMITS, READ_AT, age, ago, cable, lasting, panel, size, speed } from "../hub/tools/homelab-map/stats.js";
import { BOXES, CABLES } from "../hub/tools/homelab-map/model.js";

const NOW = Date.UTC(2027, 0, 10, 12), MIN = 60_000, HOUR = 60 * MIN, DAY = 24 * HOUR;
const db = () => fakeD1("../../db/migrations/");
const BOX = ["firewall", "nas", "minipc", "ups", "switch"];
// The sample boxes as a sender would send them: no `at`.
const bare = () => Object.fromEntries(Object.entries(sampleStats(NOW).boxes).map(([k, { at, ...v }]) => [k, v]));
// Every box read just now, with some fields changed.
const fresh = (changes = {}) => { const d = sampleStats(NOW); for (const [k, b] of Object.entries(d.boxes)) Object.assign(b, { at: NOW - 5000 }, changes[k]); d.sample = false; return d; };

test("only listed numbers and true or false can be stored", () => {
  assert.ok(validSnapshot(bare()));
  assert.ok(validSnapshot({ ups: { onBattery: true } }), "fields can be missing");
  const leaves = (s) => Object.values(s).flatMap((v) => (typeof v === "function" ? [v] : leaves(v)));
  for (const rule of leaves(SHAPE)) for (const bad of ["192.0.2.1", "", null, [], {}, NaN, Infinity]) assert.equal(rule(bad), false);
  for (const bad of [null, [], {}, "x", { router: {} }, { ups: { name: "x" } }, { ups: { onBattery: 1 } }, { nas: { usedB: -1 } }, { nas: { usedB: "5" } }, { firewall: { wan: { up: true, address: 1 } } }, { firewall: { wan: 5 } }, { minipc: [] }, { firewall: { lossPct: 101 } }, { toString: {} }])
    assert.equal(validSnapshot(bad), false, JSON.stringify(bad));
  assert.equal(validSnapshot(JSON.parse('{"__proto__":{"a":1},"ups":{}}')), false);
});

test("a bad snapshot stores nothing", async () => {
  const d = db();
  assert.equal(await saveSnapshot(d, { ups: { loadPct: 10 }, extra: {} }, NOW), false);
  assert.equal(await loadStats(d, NOW), null);
});

test("each box keeps its own age, so one that stops answering goes stale alone", async () => {
  const d = db(), { firewall, ...rest } = bare();
  await saveSnapshot(d, bare(), NOW - 10 * MIN);
  await saveSnapshot(d, rest, NOW - MIN);
  const s = await loadStats(d, NOW);
  assert.equal(s.sample, false);
  assert.equal(s.boxes.firewall.at, NOW - 10 * MIN);
  assert.equal(s.boxes.ups.at, NOW - MIN);
  assert.equal(panel("firewall", s, NOW).state, "stale");
  assert.equal(panel("ups", s, NOW).state, "ok");
});

test("blocked counts: a day of history, five-minute rows, restarts and gaps", async () => {
  const d = db();
  for (let t = NOW - 30 * HOUR, n = 0; t <= NOW; t += 5 * MIN, n += 10) await saveSnapshot(d, { firewall: { blockedInternet: n, blockedHome: n / 10 } }, t);
  const s = await loadStats(d, NOW), kept = d.raw.prepare("SELECT COUNT(*) n FROM map_counters").get().n;
  assert.ok(kept <= 25 * 12 + 1, `${kept} rows`);
  assert.deepEqual(s.blocked.hour, { internet: 120, home: 12, ms: HOUR });
  assert.deepEqual(s.blocked.day, { internet: 2880, home: 288, ms: DAY });
  await saveSnapshot(d, { firewall: { blockedInternet: 7 } }, NOW + 5 * MIN);
  assert.equal((await loadStats(d, NOW + 5 * MIN)).blocked.hour.internet, 110 + 7, "a restart counts from zero");
  assert.deepEqual(increase([], NOW, HOUR), { internet: null, home: null, ms: 0 });
  assert.deepEqual(increase([{ at: NOW, internet: 5, home: null }], NOW, HOUR), { internet: null, home: null, ms: 0 });
});

test("one reading a minute writes one row per five minutes", async () => {
  const d = db();
  for (let i = 0; i < 10; i++) await saveSnapshot(d, { firewall: { blockedInternet: i } }, Math.floor(NOW / 300_000) * 300_000 + i * MIN);
  assert.equal(d.raw.prepare("SELECT COUNT(*) n FROM map_counters").get().n, 2);
});

test("the reading address: sample until something real is stored, then never again", async () => {
  const DB = db(), get = async (env) => { const r = await onRequestGet({ env }); return [r.status, await r.json(), r.headers.get("Cache-Control")]; };
  let [status, body, cache] = await get({ DB });
  assert.equal(status, 200); assert.equal(body.sample, true); assert.match(cache, /no-store/);
  await saveSnapshot(DB, { ups: { loadPct: 12 } });
  [status, body] = await get({ DB });
  assert.equal(body.sample, false);
  assert.deepEqual(Object.keys(body.boxes), ["ups"], "sample boxes are never mixed with real ones");
  assert.equal(panel("nas", body, body.now).state, "none");
  [status, body] = await get({ DB: { prepare() { throw new Error("down"); } } });
  assert.equal(status, 503); assert.equal(body.boxes, undefined, "an error never shows sample numbers");
});

test("the sample shows every state and is always marked", () => {
  const s = sampleStats(NOW);
  assert.deepEqual(BOX.map((b) => panel(b, s, NOW).state), ["ok", "check", "stale", "ok", "ok"]);
  for (const b of BOX) assert.equal(panel(b, s, NOW).sample, true);
  for (const c of CABLES.filter((x) => x.drawn)) assert.equal(cable(c.id, s, NOW).sample, true);
});

test("each limit turns on Check, and only past the limit", () => {
  const cases = [
    ["firewall", { online: false }, { online: true }], ["firewall", { lossPct: 2.1 }, { lossPct: 2 }], ["firewall", { tempC: 76 }, { tempC: 75 }],
    ["nas", { poolOk: false }, { poolOk: true }], ["nas", { driveErrors: 1 }, { driveErrors: 0 }], ["nas", { usedB: 81, totalB: 100 }, { usedB: 80, totalB: 100 }],
    ["nas", { hottestC: 46 }, { hottestC: 45 }], ["nas", { copyAt: NOW - 2 * DAY - 1 }, { copyAt: NOW - 2 * DAY }],
    ["minipc", { down: 1 }, { down: 0 }], ["minipc", { backupAt: NOW - 3 * DAY }, { backupAt: NOW - DAY }],
    ["ups", { onBattery: true }, { onBattery: false }], ["ups", { runtimeS: 599 }, { runtimeS: 600 }],
  ];
  for (const [box, bad, good] of cases) {
    const calm = { nas: { hottestC: 30 } }, run = (c) => panel(box, fresh({ ...calm, [box]: { ...calm[box], ...c } }), NOW);
    assert.equal(run(bad).state, "check", JSON.stringify(bad)); assert.equal(run(bad).checks.length, 1, JSON.stringify(bad));
    assert.equal(run(good).state, "ok", JSON.stringify(good));
  }
});

test("switch: a dropped or slow link is a Check, an old reading is Stale, and it says who measured", () => {
  const link = { up: true, mbps: 2500, inBps: 1e6, outBps: 1e6, errors: 0 };
  assert.deepEqual(panel("switch", fresh(), NOW).big.slice(0, 2), ["3 of 3", "links up"]);
  assert.equal(panel("switch", fresh({ minipc: { link: { ...link, up: false } } }), NOW).state, "check");
  assert.match(panel("switch", fresh({ nas: { link: { ...link, mbps: 1000 } } }), NOW).checks[0], /normal/);
  const old = panel("switch", fresh({ nas: { at: NOW - HOUR, link: { ...link, up: false } } }), NOW);
  assert.equal(old.state, "ok"); assert.equal(old.rows[1].stale, true); assert.match(old.rows[1].more, /Stale since/); assert.equal(old.big[0], "2 of 2");
  for (const r of old.rows) assert.match(r.more, /Measured at/);
  assert.match(old.note, /no way to report on itself/);
  const { mbps, ...quiet } = link, d = fresh({ minipc: { link: quiet } }), p = panel("switch", d, NOW);
  assert.equal(p.rows[2].value, "Connected", "up, but its speed isn't reported"); assert.equal(p.state, "ok"); assert.equal(cable("minipc", d, NOW).rows[0].value, "Not reported");
});

test("stale never says Check, and nothing known says No data", () => {
  const s = panel("ups", fresh({ ups: { at: NOW - LIMITS.staleMs - 1, onBattery: true } }), NOW);
  assert.equal(s.state, "stale"); assert.deepEqual(s.checks, []); assert.match(s.age, /^Stale since /); assert.ok(s.rows.every((r) => !r.check));
  assert.equal(panel("ups", fresh({ ups: { at: NOW - LIMITS.staleMs } }), NOW).state, "ok");
  for (const b of BOX) for (const d of [null, { now: NOW, sample: false, boxes: {} }]) { const p = panel(b, d, NOW); assert.equal(p.state, "none"); assert.equal(p.big, null); }
  for (const b of BOX.slice(0, 4)) { const p = panel(b, { now: NOW, boxes: { [b]: { at: NOW } } }, NOW); assert.equal(p.big, null); assert.equal(p.state, "ok"); assert.ok(p.rows.every((r) => r.value === "No data"), b); }
  for (const c of CABLES.filter((x) => x.drawn)) assert.equal(cable(c.id, null, NOW).state, "none");
});

test("cable traffic runs from the first end to the second", () => {
  const link = { up: true, mbps: 2500, inBps: 1e6, outBps: 9e6, errors: 3 }, d = fresh({ firewall: { wan: link, lan: link }, nas: { link }, minipc: { link } });
  const flow = (id) => cable(id, d, NOW).rows.slice(1, 3).map((r) => r.value);
  assert.deepEqual(flow("lan"), ["9 Mbps", "1 Mbps"], "measured at its first end");
  for (const id of ["wan", "nas", "minipc"]) assert.deepEqual(flow(id), ["1 Mbps", "9 Mbps"], id);
  for (const [id, { box, end }] of Object.entries(READ_AT)) assert.equal(CABLES.find((c) => c.id === id).ends["ab".indexOf(end)], box, id);
});

test("a day that isn't full yet says so, and the split is shown", () => {
  const d = fresh(); d.blocked.day = { internet: 1200, home: 30, ms: 5 * HOUR };
  const r = panel("firewall", d, NOW).rows[0];
  assert.equal(r.label, "Last 5 h (still filling)"); assert.equal(r.value, "1,230"); assert.equal(r.more, "1,200 on the internet side, 30 on the home side");
  assert.match(panel("firewall", d, NOW).big[1], /packet/, "the counter is packets, not connections");
  assert.doesNotMatch(JSON.stringify(panel("firewall", d, NOW)), /attack|hacker|threat/i);
});

test("the first few minutes say it is still counting", async () => {
  const d = db(); await saveSnapshot(d, { firewall: { blockedInternet: 5, blockedHome: 1 } }, NOW);
  assert.equal(panel("firewall", await loadStats(d, NOW), NOW).big[0], "Counting");
  await saveSnapshot(d, { firewall: { blockedInternet: 9, blockedHome: 1 } }, NOW + 5 * MIN);
  assert.equal(panel("firewall", await loadStats(d, NOW + 5 * MIN), NOW + 5 * MIN).big[0], "4");
});

test("numbers read plainly", () => {
  assert.deepEqual([0, 1000, 4.25e6, 84e6, 9.996e8, 2.5e9].map(speed), ["0 Mbps", "Under 0.1 Mbps", "4.3 Mbps", "84 Mbps", "1 Gbps", "2.5 Gbps"]);
  assert.deepEqual([4e11, 1e12, 2.44e13].map(size), ["400 GB", "1 TB", "24.4 TB"]);
  assert.deepEqual([59, 2400, 7260, 86400, 90000].map(lasting), ["0 min", "40 min", "2 h 1 min", "1 d", "1 d 1 h"]);
  assert.deepEqual([-5, 40_000, 5 * MIN, 10 * HOUR, 9 * DAY].map(ago), ["0 s ago", "40 s ago", "5 min ago", "10 h ago", "9 days ago"]);
  assert.equal(age(undefined, NOW).text, "No data");
});

test("every box on the map has a panel", () => assert.deepEqual(BOXES.map((b) => b.id).sort(), [...BOX].sort()));
