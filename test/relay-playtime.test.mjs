import './helpers/workers-runtime.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { namespace, storage } from './helpers/workers-runtime.mjs';

const { default: worker, Limiter } = await import('../wire-worker/src/index.js');

const MIN = 60_000;
const NOON = Date.UTC(2026, 11, 15, 17); // noon in Miami
const P = (c) => c.repeat(22);

function setup(t, at = NOON) {
  t.mock.timers.enable({ apis: ['Date'], now: at });
  const stores = [];
  const env = { LIMITER: namespace(() => { const s = storage(); stores.push(s); return new Limiter({ storage: s }); }), RELAY_SECRET: 'relay', DRILL_SECRET: 'drill' };
  const ask = async (player = P('a'), ip = '203.0.113.9', { secret = 'relay', body } = {}) => {
    const res = await worker.fetch(new Request('https://conradgelber.com/play/ws/usage/player', { method: 'POST', headers: secret === null ? {} : { 'x-relay-secret': secret }, body: body ?? JSON.stringify({ player, ip }) }), env, { waitUntil() {} });
    return { status: res.status, ...(res.headers.get('content-type')?.includes('json') ? await res.json() : {}) };
  };
  let now = at;
  return { env, stores, ask, go: (ms) => t.mock.timers.setTime((now += ms)) };
}
/** Connected without a break: a new socket every 4.5 minutes, as the page renews. */
async function play(m, minutes, player, ip) {
  for (let i = 0; i < minutes / 4.5; i++) {
    const said = await m.ask(player, ip);
    if (!said.allowed) return i * 4.5;
    m.go(4.5 * MIN);
  }
  return null;
}

test('a player has two hours a day', async (t) => {
  const m = setup(t);
  const cut = await play(m, 300);
  assert.ok(cut >= 115 && cut <= 125, `cut off after ${cut} minutes`);
  const said = await m.ask();
  assert.equal(said.allowed, false);
  assert.equal(said.why, 'player');
  assert.equal((await m.ask(P('b'))).allowed, true, 'another player on the same address still plays');
});

test('reloading the page does not use up the day', async (t) => {
  const m = setup(t);
  for (let i = 0; i < 100; i++) assert.equal((await m.ask()).allowed, true);
  m.go(5 * MIN);
  assert.equal((await m.ask()).leftMin, 110);
});

test('time away is not counted', async (t) => {
  const m = setup(t);
  await m.ask();
  m.go(3 * 60 * MIN);
  assert.equal((await m.ask()).leftMin, 110);
});

test('the day starts again at midnight in Miami', async (t) => {
  const m = setup(t, Date.UTC(2026, 11, 16, 1)); // 8 pm: already the next day in UTC
  assert.notEqual(await play(m, 180), null);
  m.go(60 * MIN); // before midnight
  assert.equal((await m.ask()).allowed, false);
  m.go(120 * MIN);
  assert.equal((await m.ask()).allowed, true);
});

test('new IDs from one address still stop after four hours, and other addresses carry on', async (t) => {
  const m = setup(t, Date.UTC(2026, 11, 15, 12));
  let i = 0;
  let said;
  for (; i < 100; i++) {
    said = await m.ask(String(i).padStart(22, 'x'));
    if (!said.allowed) break;
    m.go(4.5 * MIN);
  }
  assert.ok(i * 4.5 >= 235 && i * 4.5 <= 245, `stopped after ${i * 4.5} minutes`);
  assert.equal(said.why, 'address');
  assert.equal((await m.ask(P('z'), '198.51.100.7')).allowed, true);
});

test('a class on one address at once counts as one stretch of time', async (t) => {
  const m = setup(t);
  for (let round = 0; round < 6; round++) {
    for (let i = 0; i < 30; i++) assert.equal((await m.ask(String(i).padStart(22, 'x'))).allowed, true);
    m.go(4.5 * MIN);
  }
});

test('a refused try costs nothing, for the player or the address', async (t) => {
  const m = setup(t);
  await play(m, 300);
  for (let i = 0; i < 50; i++) { await m.ask(); m.go(MIN); }
  let left = 0;
  while ((await m.ask(P('b'))).allowed) { left += 4.5; m.go(4.5 * MIN); if (left > 200) break; }
  assert.ok(left >= 110, `the address had ${left} minutes left`);
});

test('only the relay may ask, and a damaged count is never a yes', async (t) => {
  const m = setup(t);
  for (const secret of [null, '', 'wrong', 'drill']) assert.equal((await m.ask(P('a'), '203.0.113.9', { secret })).status, 403);
  for (const body of ['{', '{}', '[]', JSON.stringify({ player: 'short', ip: '203.0.113.9' }), JSON.stringify({ player: P('a'), ip: 'x y' })]) assert.equal((await m.ask(0, 0, { body })).status, 400);
  await m.ask();
  for (const s of m.stores) s.data.set('time', { day: '2026-12-15', spent: 'lots', until: 0 });
  const said = await m.ask();
  assert.equal(said.status, 503);
  assert.notEqual(said.allowed, true);
});

test('the record deletes itself, and holds no ID or address', async (t) => {
  const m = setup(t);
  await m.ask();
  assert.equal(m.stores.length, 2);
  for (const s of m.stores) {
    assert.ok(s.alarm > NOON);
    assert.doesNotMatch(JSON.stringify([...s.data]), /aaaa|203\.0/);
  }
  for (const name of m.env.LIMITER.all.keys()) assert.match(name, /^[0-9a-f]{64}$/);
});
