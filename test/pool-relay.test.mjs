import './helpers/workers-runtime.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { namespace, storage } from './helpers/workers-runtime.mjs';

const { default: worker, Limiter } = await import('../pool-worker/src/index.js');

const SECRET = 'test-relay-secret';
const ROOM = 'KSJGZZ';
const player = (n) => String(n).padStart(22, 'p');
const relayHeaders = (n, ip = '203.0.113.7', secret = SECRET) => ({ 'x-relay-secret': secret, 'x-relay-player': player(n), 'x-relay-ip': ip });
const direct = { Origin: 'https://conradgelber.com', 'CF-Connecting-IP': '203.0.113.7' };

/** An env with one real room and the real limiter. `seen` holds requests that reached a room. */
function makeEnv(extra = {}) {
  const seen = [];
  const ROOMS = namespace((code) => ({
    async fetch(request) {
      const { pathname } = new URL(request.url);
      if (pathname === '/exists') return new Response(null, { status: code === ROOM ? 200 : 404 });
      if (pathname === '/claim') return new Response(null, { status: 200 });
      seen.push(request);
      return new Response(null, { status: 101, webSocket: { room: code } });
    },
  }));
  return { ROOMS, LIMITER: namespace(() => new Limiter({ storage: storage() })), RELAY_SECRET: SECRET, seen, ...extra };
}

const pending = [];
async function tryIt(env, query, headers = {}) {
  const res = await worker.fetch(new Request(`https://conradgelber.com/pool/ws?${query}`, { headers: { Upgrade: 'websocket', ...headers } }), env, { waitUntil: (p) => pending.push(p) });
  if (res.status !== 101) return res.status;
  if (res.webSocket.room) return 'in';
  await Promise.all(pending.splice(0));
  return res.webSocket.closed.code === 4429 ? 'limited' : `closed ${res.webSocket.closed.code}`;
}
const times = async (n, run) => { for (let i = 0; i < n; i++) await run(i); };

test('a relayed player reaches the room, and the relay headers stop at the Worker', async () => {
  const env = makeEnv();
  assert.equal(await tryIt(env, `room=${ROOM}`, relayHeaders(1)), 'in');
  assert.equal(await tryIt(env, 'create=1', relayHeaders(1)), 'in');
  assert.equal(await tryIt(env, `room=${ROOM}`, { ...direct, 'x-relay-player': player(9) }), 'in');
  for (const request of env.seen) assert.deepEqual([...request.headers.keys()].filter((k) => k.startsWith('x-relay-')), []);
});

test('without the right secret, play.conradgelber.com gets nowhere', async () => {
  const play = { Origin: 'https://play.conradgelber.com', 'CF-Connecting-IP': '198.51.100.1' };
  const env = makeEnv();
  assert.equal(await tryIt(env, `room=${ROOM}`, play), 403);
  assert.equal(await tryIt(env, `room=${ROOM}`, { ...play, 'x-relay-player': player(1), 'x-relay-ip': '203.0.113.7' }), 403);
  assert.equal(await tryIt(env, `room=${ROOM}`, { ...direct, ...relayHeaders(1, '203.0.113.7', 'wrong') }), 403);
  assert.equal(await tryIt(makeEnv({ RELAY_SECRET: undefined }), `room=${ROOM}`, relayHeaders(1)), 403);
  assert.equal(env.seen.length, 0);
});

test('the main site keeps its limits: 10 wrong codes and 5 new rooms a minute', async () => {
  const env = makeEnv();
  assert.equal(await tryIt(env, `room=${ROOM}`, { Origin: 'https://example.com' }), 403);
  await times(5, async () => assert.equal(await tryIt(env, 'create=1', direct), 'in'));
  assert.equal(await tryIt(env, 'create=1', direct), 'limited');
  await times(10, () => tryIt(env, 'room=ZZZZZZ', direct));
  assert.equal(await tryIt(env, `room=${ROOM}`, direct), 'limited');
});

test('through the relay each player has those limits, and the address has 200 of each', async () => {
  const env = makeEnv();
  await times(10, () => tryIt(env, 'room=ZZZZZZ', relayHeaders(1)));
  await times(5, () => tryIt(env, 'create=1', relayHeaders(1)));
  assert.equal(await tryIt(env, `room=${ROOM}`, relayHeaders(1)), 'limited');
  assert.equal(await tryIt(env, 'create=1', relayHeaders(1)), 'limited');
  assert.equal(await tryIt(env, `room=${ROOM}`, relayHeaders(2)), 'in');
  await times(190, (i) => tryIt(env, 'room=ZZZZZZ', relayHeaders(1000 + i)));
  await times(195, async (i) => assert.equal(await tryIt(env, 'create=1', relayHeaders(2000 + i)), 'in'));
  assert.equal(await tryIt(env, `room=${ROOM}`, relayHeaders(3)), 'limited');
  assert.equal(await tryIt(env, 'create=1', relayHeaders(3)), 'limited');
  assert.equal(await tryIt(env, `room=${ROOM}`, relayHeaders(3, '198.51.100.9')), 'in');
  // Player 2 was in the room before that, so a renewal still gets back to it.
  assert.equal(await tryIt(env, `room=${ROOM}`, relayHeaders(2)), 'in');
});
