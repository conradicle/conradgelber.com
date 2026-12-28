// The one address outside the sign-in that takes homelab readings: one secret, one shape, small
// bodies, not too often, and nothing useful in the answer.
import test from "node:test";
import assert from "node:assert/strict";
import { fakeD1 } from "./helpers/chancellery.mjs";
import { onRequest } from "../functions/readings.js";
import { loadStats } from "../functions/_lib/map-stats.js";
import { isBlockedPath, isGatedPath } from "../functions/_lib/paths.js";

const KEY = "only-for-this-test-".padEnd(48, "x");
const world = (extra = {}) => ({ DB: fakeD1("../../db/migrations/"), MAP_STATS_KEY: KEY, ASSETS: { fetch: async () => new Response("the site's own 404", { status: 404 }) }, ...extra });
const send = (env, body = { ups: { loadPct: 12 } }, { key = KEY, method = "POST", headers = {} } = {}) => onRequest({ env, request: new Request("https://conradgelber.com/readings", {
  method, headers: { ...(key === null ? {} : { Authorization: `Bearer ${key}` }), ...headers }, ...(method === "GET" || method === "HEAD" ? {} : { body: typeof body === "string" ? body : JSON.stringify(body) }),
}) });
const age = (env, ms) => env.DB.raw.prepare("UPDATE map_stats SET at = at - ?").run(ms);
// A database that fails the test if it is touched.
const untouched = { prepare() { throw new Error("the database was touched"); }, batch() { throw new Error("the database was touched"); } };

test("a good reading is stored and the answer is empty", async () => {
  const env = world(), res = await send(env, { firewall: { online: true, tempC: 51 } });
  assert.equal(res.status, 204); assert.equal(await res.text(), ""); assert.match(res.headers.get("Cache-Control"), /no-store/);
  const s = await loadStats(env.DB);
  assert.equal(s.sample, false); assert.equal(s.boxes.firewall.tempC, 51);
});

test("without the secret it looks like a page that doesn't exist, and the database is never touched", async () => {
  const refused = [
    [world({ DB: untouched }), { key: null }], [world({ DB: untouched }), { key: "" }], [world({ DB: untouched }), { key: KEY + "x" }], [world({ DB: untouched }), { key: KEY.slice(1) }],
    [world({ DB: untouched }), { key: null, headers: { Authorization: KEY } }], [world({ DB: untouched }), { key: null, headers: { Authorization: `Basic ${KEY}` } }],
    [world({ DB: untouched, MAP_STATS_KEY: undefined }), {}], [world({ DB: untouched, MAP_STATS_KEY: "" }), { key: "" }], [world({ DB: untouched, MAP_STATS_KEY: undefined }), { key: "undefined" }],
    [world({ DB: untouched, MAP_STATS_KEY: "short" }), { key: "short" }],
    ...["GET", "HEAD", "PUT", "DELETE", "OPTIONS"].map((method) => [world({ DB: untouched }), { method }]),
  ];
  for (const [env, how] of refused) {
    const res = await send(env, undefined, how);
    assert.equal(res.status, 404, JSON.stringify(how)); assert.equal(await res.text(), "the site's own 404");
  }
});

test("only the listed shape is stored", async () => {
  for (const bad of ["", "nope", "[]", "{}", "null", { ups: { name: "x" } }, { firewall: { tempC: "51" } }, { ups: { loadPct: 1 }, router: {} }]) {
    const env = world(), res = await send(env, bad);
    assert.equal(res.status, 400, JSON.stringify(bad)); assert.equal(await res.text(), "");
    assert.equal(await loadStats(env.DB), null);
  }
});

test("a big body is refused, whatever its stated length", async () => {
  const big = JSON.stringify({ ups: { loadPct: 12 } }).padEnd(5000);
  const env = world({ DB: untouched });
  assert.equal((await send(env, big)).status, 413);
  let pulled = 0;
  const endless = new ReadableStream({ pull(c) { pulled += 1; c.enqueue(new Uint8Array(1024).fill(32)); } });
  const res = await onRequest({ env, request: new Request("https://conradgelber.com/readings", { method: "POST", duplex: "half", headers: { Authorization: `Bearer ${KEY}` }, body: endless }) });
  assert.equal(res.status, 413); assert.ok(pulled < 12, `stopped reading after ${pulled} KB`);
});

test("too soon after the last one is refused, and a minute later is fine", async () => {
  const env = world();
  assert.equal((await send(env, { ups: { loadPct: 1 } })).status, 204);
  assert.equal((await send(env, { ups: { loadPct: 2 } })).status, 429);
  assert.equal((await loadStats(env.DB)).boxes.ups.loadPct, 1);
  age(env, 50_000);
  assert.equal((await send(env, { ups: { loadPct: 3 } })).status, 204);
  assert.equal((await loadStats(env.DB)).boxes.ups.loadPct, 3);
});

test("a reading stamped in the future can't lock the address", async () => {
  const env = world(); await send(env); age(env, -3_600_000);
  assert.equal((await send(env)).status, 204);
});

test("a database error says nothing about itself", async () => {
  const res = await send(world({ DB: untouched }));
  assert.equal(res.status, 503); assert.equal(await res.text(), "");
});

test("the address is outside the sign-in and not blocked", () => {
  assert.equal(isGatedPath("/readings"), false); assert.equal(isBlockedPath("/readings"), false);
});
