import './helpers/workers-runtime.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { namespace, storage } from './helpers/workers-runtime.mjs';

const { default: worker, Limiter } = await import('../wire-worker/src/index.js');
const { readRelay } = await import('../wire-worker/src/relay.js');

const SECRET = 'test-relay-secret';
const player = (n) => String(n).padStart(22, 'p');
const relayHeaders = (n, ip = '203.0.113.7', secret = SECRET) => ({ 'x-relay-secret': secret, 'x-relay-player': player(n), 'x-relay-ip': ip });

/** An env with one real room, K7Q2, and the real limiter. `seen` holds requests that reached a room. */
function makeEnv(extra = {}) {
  const seen = [];
  const ROOMS = namespace((code) => ({
    async fetch(request) {
      const { pathname } = new URL(request.url);
      if (pathname === '/exists') return new Response(null, { status: code === 'K7Q2' ? 200 : 404 });
      if (pathname === '/claim') return new Response(null, { status: 200 });
      seen.push(request);
      return new Response(null, { status: 101, webSocket: { room: code } });
    },
  }));
  return { ROOMS, LIMITER: namespace(() => new Limiter({ storage: storage() })), RELAY_SECRET: SECRET, seen, ...extra };
}

const pending = [];
const ctx = { waitUntil: (p) => pending.push(p) };
const open = (env, query, headers = {}) =>
  worker.fetch(new Request(`https://conradgelber.com/play/ws?${query}`, { headers: { Upgrade: 'websocket', ...headers } }), env, ctx);
const direct = { Origin: 'https://conradgelber.com', 'CF-Connecting-IP': '203.0.113.7' };

/** 'in' when the socket reached a room, 'limited' when it was turned away, else the status. */
async function outcome(res) {
  if (res.status !== 101) return res.status;
  if (res.webSocket.room) return 'in';
  await Promise.all(pending.splice(0));
  return res.webSocket.closed.code === 4429 ? 'limited' : `closed ${res.webSocket.closed.code}`;
}
const tryIt = async (...a) => outcome(await open(...a));

const read = (headers, env = { RELAY_SECRET: SECRET }) => readRelay(new Request('https://conradgelber.com/play/ws', { headers }), env);

test('a request with no relay secret is not from the relay', async () => {
  assert.equal(await read({}), null);
  assert.equal(await read({ 'x-relay-player': player(1), 'x-relay-ip': '203.0.113.7' }), null);
});

test('the right secret gives the player and address', async () => {
  assert.deepEqual(await read(relayHeaders(1)), { player: player(1), ip: '203.0.113.7' });
});

test('a wrong or empty secret, or a malformed player or address, is refused', async () => {
  assert.equal(await read(relayHeaders(1, '203.0.113.7', 'wrong')), 'bad');
  assert.equal(await read(relayHeaders(1, '203.0.113.7', '')), 'bad');
  assert.equal(await read({ ...relayHeaders(1), 'x-relay-player': 'short' }), 'bad');
  assert.equal(await read({ 'x-relay-secret': SECRET, 'x-relay-ip': '203.0.113.7' }), 'bad');
  assert.equal(await read({ 'x-relay-secret': SECRET, 'x-relay-player': player(1) }), 'bad');
  assert.equal(await read(relayHeaders(1, 'x'.repeat(65))), 'bad');
});

test('a Worker with no secret set refuses every relay request', async () => {
  for (const env of [{}, { RELAY_SECRET: '' }]) {
    assert.equal(await read(relayHeaders(1), env), 'bad');
    assert.equal(await read(relayHeaders(1, '203.0.113.7', ''), env), 'bad');
    assert.equal(await read(relayHeaders(1, '203.0.113.7', 'undefined'), env), 'bad');
  }
});

test('the previous secret still works while it is being changed', async () => {
  const env = { RELAY_SECRET: 'new-one', RELAY_SECRET_PREVIOUS: SECRET };
  assert.notEqual(await read(relayHeaders(1), env), 'bad');
  assert.notEqual(await read(relayHeaders(1, '203.0.113.7', 'new-one'), env), 'bad');
});

test('nobody can claim to be play.conradgelber.com without the secret', async () => {
  const env = makeEnv();
  const play = { Origin: 'https://play.conradgelber.com', 'CF-Connecting-IP': '198.51.100.1' };
  assert.equal(await tryIt(env, 'room=K7Q2', play), 403);
  assert.equal(await tryIt(env, 'room=K7Q2', { ...play, 'x-relay-player': player(1), 'x-relay-ip': '203.0.113.7' }), 403);
  // Even from the main site's own origin, a wrong secret is refused.
  assert.equal(await tryIt(env, 'room=K7Q2', { ...direct, ...relayHeaders(1, '203.0.113.7', 'wrong') }), 403);
  assert.equal(env.seen.length, 0);
});

test('the main site works as before', async () => {
  const env = makeEnv();
  assert.equal(await tryIt(env, 'room=K7Q2', direct), 'in');
  assert.equal(await tryIt(env, 'create=1', direct), 'in');
  assert.equal(await tryIt(env, 'room=K7Q2', { Origin: 'https://example.com' }), 403);
  assert.equal(await tryIt(env, 'room=K7Q2'), 403);
  for (let i = 0; i < 10; i++) await open(env, 'room=ACDE', direct);
  assert.equal(await tryIt(env, 'room=K7Q2', direct), 'limited');
  for (let i = 0; i < 9; i++) assert.equal(await tryIt(env, 'create=1', direct), 'in');
  assert.equal(await tryIt(env, 'create=1', direct), 'limited');
});

test('a relayed player reaches the room, and the relay headers stop at the Worker', async () => {
  const env = makeEnv();
  assert.equal(await tryIt(env, 'room=K7Q2', relayHeaders(1)), 'in');
  assert.deepEqual([...env.seen[0].headers.keys()].filter((k) => k.startsWith('x-relay-')), []);
  // A direct visitor's made-up ones stop there too.
  assert.equal(await tryIt(env, 'room=K7Q2', { ...direct, 'x-relay-player': player(9) }), 'in');
  assert.equal(env.seen[1].headers.get('x-relay-player'), null);
});

test("one player's wrong codes do not lock out another on the same address", async () => {
  const env = makeEnv();
  for (let i = 0; i < 10; i++) await open(env, 'room=ACDE', relayHeaders(1));
  assert.equal(await tryIt(env, 'room=K7Q2', relayHeaders(1)), 'limited');
  assert.equal(await tryIt(env, 'room=K7Q2', relayHeaders(2)), 'in');
});

test('a new player ID each time does not get around the limits', async () => {
  const env = makeEnv();
  for (let i = 0; i < 200; i++) assert.equal(await tryIt(env, 'room=ACDE', relayHeaders(1000 + i)), 'in', `guess ${i}`);
  assert.equal(await tryIt(env, 'room=K7Q2', relayHeaders(99)), 'limited');
  assert.equal(await tryIt(env, 'room=K7Q2', relayHeaders(99, '198.51.100.9')), 'in');
  for (let i = 0; i < 200; i++) assert.equal(await tryIt(env, 'create=1', relayHeaders(2000 + i)), 'in', `room ${i}`);
  assert.equal(await tryIt(env, 'create=1', relayHeaders(999)), 'limited');
});

test('wrong codes from someone else at school do not stop a player returning to their room', async () => {
  for (const first of ['room=K7Q2', 'create=1']) {
    const env = makeEnv();
    assert.equal(await tryIt(env, first, relayHeaders(1)), 'in');
    const room = first === 'create=1' ? `room=${new URL(env.seen[0].url).searchParams.get('room')}` : first;
    if (first === 'create=1') env.ROOMS.all.set(room.slice(5), { fetch: async () => new Response(null, { status: 200 }) });
    for (let i = 0; i < 200; i++) await open(env, 'room=ACDE', relayHeaders(1000 + i));
    assert.notEqual(await tryIt(env, room, relayHeaders(1)), 'limited', first);
    // That is for the room they were in, and nobody else.
    assert.equal(await tryIt(env, 'room=WXYT', relayHeaders(1)), 'limited');
    assert.equal(await tryIt(env, room, relayHeaders(2)), 'limited');
  }
});

test('a wrong code is never remembered as a room a player was in', async () => {
  const env = makeEnv();
  for (let i = 0; i < 10; i++) await open(env, 'room=ACDE', relayHeaders(1));
  assert.equal(await tryIt(env, 'room=ACDE', relayHeaders(1)), 'limited');
});

test('which rooms a player was in is forgotten after an hour', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: 1_000_000 });
  const store = storage();
  const limiter = new Limiter({ storage: store });
  const ask = async (method) => (await limiter.fetch(new Request('https://limit/room?code=K7Q2', { method }))).status;
  assert.equal(await ask('GET'), 404);
  await ask('POST');
  assert.equal(await ask('GET'), 200);
  assert.equal(store.alarm, 1_000_000 + 3_600_000);
  t.mock.timers.setTime(1_000_000 + 3_600_001);
  assert.equal(await ask('GET'), 404);
  await limiter.alarm();
  assert.equal(store.data.size, 0);
});
