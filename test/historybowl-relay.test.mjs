import './helpers/workers-runtime.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { namespace } from './helpers/workers-runtime.mjs';

const { default: worker, Limiter } = await import('../historybowl-worker/src/index.js');

const SECRET = 'test-relay-secret';
const IP = '203.0.113.7';
const PLAY = { Origin: 'https://play.conradgelber.com', 'x-vercel-forwarded-for': IP, 'CF-Connecting-IP': '198.51.100.1' };
const relayed = { ...PLAY, 'x-relay-secret': SECRET };
const main = { Origin: 'https://conradgelber.com', 'CF-Connecting-IP': IP };

const makeEnv = (extra = {}) => ({
  LIMITER: namespace(() => new Limiter({}, {})),
  IAC: { get: async () => [{ id: 'a', complete: true }] },
  TEAM_PASSCODE: 'team-passcode',
  RELAY_SECRET: SECRET,
  ...extra,
});
/** An empty answer is marked wrong without asking QB Reader. */
const check = async (env, headers) => (await worker.fetch(new Request('https://conradgelber.com/historybowl/api/check', { method: 'POST', headers, body: JSON.stringify({ answerline: 'x', given: ' ' }) }), env)).status;
const packets = async (env, headers, passcode) => (await worker.fetch(new Request('https://conradgelber.com/historybowl/api/iac/check', { headers: { ...headers, 'X-Team-Passcode': passcode } }), env)).status;
const times = async (n, run) => { for (let i = 0; i < n; i++) await run(i); };

test('play.conradgelber.com is answered with the secret, and refused without it', async () => {
  assert.equal(await check(makeEnv(), relayed), 200);
  assert.equal(await check(makeEnv(), PLAY), 403);
  assert.equal(await check(makeEnv(), { ...PLAY, 'x-relay-secret': 'wrong' }), 403);
  assert.equal(await check(makeEnv({ RELAY_SECRET: undefined }), relayed), 403);
});

test('the secret does not let any other site in, or a request with no visitor address', async () => {
  assert.equal(await check(makeEnv(), { ...relayed, Origin: 'https://example.com' }), 403);
  const { 'x-vercel-forwarded-for': _, ...nobody } = relayed;
  assert.equal(await check(makeEnv(), nobody), 403);
  assert.equal(await check(makeEnv(), { ...relayed, 'x-vercel-forwarded-for': 'not an address' }), 403);
});

test('a class on one address gets 1,500 requests a minute there, and 120 here', async () => {
  const env = makeEnv();
  await times(1500, async () => assert.equal(await check(env, relayed), 200));
  assert.equal(await check(env, relayed), 429);
  assert.equal(await check(env, { ...relayed, 'x-vercel-forwarded-for': '203.0.113.8' }), 200, 'counted by visitor');
  const direct = makeEnv();
  await times(120, async () => assert.equal(await check(direct, { ...main, 'x-vercel-forwarded-for': '203.0.113.9' }), 200));
  assert.equal(await check(direct, { ...main, 'x-vercel-forwarded-for': '203.0.113.10' }), 429, 'a made-up address changes nothing');
});

test('the team passcode passes through, and 10 wrong ones still lock the address out', async () => {
  const env = makeEnv();
  assert.equal(await packets(env, relayed, 'team-passcode'), 200);
  await times(10, async () => assert.equal(await packets(env, relayed, 'guess'), 401));
  assert.equal(await packets(env, relayed, 'team-passcode'), 429);
  assert.equal(await packets(env, main, 'team-passcode'), 429, 'the two sites share the count');
});
