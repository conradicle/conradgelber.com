import test from 'node:test';
import assert from 'node:assert/strict';
import { createMeter, LIMIT_REACHED, SWITCHED_OFF } from '../lib/meter.js';

const yes = (extra = {}) => Response.json({ allowed: true, dayGbh: 1, monthGbh: 1, ...extra });

/** A meter over a scripted server: each ask takes the next answer, and the last one repeats. */
function setup(t, answers, opts = {}) {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout', 'setInterval'], now: 1_000_000 });
  const asked = [];
  const stops = [];
  const fetch = async (url, init) => {
    asked.push({ url, ...init, body: JSON.parse(init.body) });
    const answer = answers.length > 1 ? answers.shift() : answers[0];
    return answer(init);
  };
  const meter = createMeter({ url: 'https://up.test/play/ws/usage', secret: 's', instance: 'one', fetch, onStop: (why) => stops.push(why), ...opts });
  const settle = async () => { for (let i = 0; i < 20; i++) await Promise.resolve(); await new Promise(setImmediate); };
  return { meter, asked, stops, settle, pass: async (ms) => { t.mock.timers.tick(ms); await settle(); } };
}

test('a minute is paid for before the first socket, and shared by the rest', async (t) => {
  const m = setup(t, [() => yes()]);
  assert.deepEqual(await Promise.all([m.meter.allow(), m.meter.allow()]), [{ ok: true }, { ok: true }]);
  assert.deepEqual(await m.meter.allow(), { ok: true });
  assert.equal(m.asked.length, 1);
  assert.deepEqual(m.asked[0].body, { instance: 'one', minutes: 1 });
  assert.equal(m.asked[0].headers['x-relay-secret'], 's');
});

test('while sockets are open each minute is paid for before it starts', async (t) => {
  const m = setup(t, [() => yes()]);
  await m.meter.allow();
  m.meter.opened();
  for (let i = 0; i < 10; i++) await m.pass(30_000);
  assert.ok(m.asked.length >= 6 && m.asked.length <= 7, `${m.asked.length} asks in 5 minutes`);
  assert.deepEqual(m.stops, []);
});

test('with no sockets open it stops asking', async (t) => {
  const m = setup(t, [() => yes()]);
  await m.meter.allow();
  m.meter.opened();
  m.meter.closed();
  for (let i = 0; i < 10; i++) await m.pass(30_000);
  assert.equal(m.asked.length, 1);
});

test('at the cap it stops everyone, and asks again a minute later', async (t) => {
  const m = setup(t, [() => yes(), () => Response.json({ allowed: false }), () => yes()]);
  await m.meter.allow();
  m.meter.opened();
  await m.pass(55_000);
  assert.deepEqual(m.stops, [LIMIT_REACHED]);
  m.meter.closed();
  assert.deepEqual(await m.meter.allow(), { ok: false, reason: LIMIT_REACHED });
  await m.pass(59_000);
  assert.equal((await m.meter.allow()).ok, false);
  assert.equal(m.asked.length, 2);
  await m.pass(2_000);
  assert.deepEqual(await m.meter.allow(), { ok: true });
});

const NO_CLEAR_YES = {
  'the network fails': async () => { throw new Error('down'); },
  'the count cannot be read': async () => Response.json({ error: 'x' }, { status: 503 }),
  'the secret is refused': async () => Response.json({ error: 'Forbidden' }, { status: 403 }),
  'an error page says allowed': async () => Response.json({ allowed: true }, { status: 500 }),
  'the answer is not JSON': async () => new Response('<html>challenge</html>'),
  'the answer is empty': async () => new Response(''),
  'allowed is missing': async () => Response.json({ dayGbh: 1 }),
  'allowed is only truthy': async () => Response.json({ allowed: 'true' }),
  'the answer is null': async () => Response.json(null),
};
for (const [name, answer] of Object.entries(NO_CLEAR_YES)) {
  test(`stays off when ${name}`, async (t) => {
    const m = setup(t, [answer]);
    assert.deepEqual(await m.meter.allow(), { ok: false, reason: SWITCHED_OFF });
    assert.equal(m.asked.length, 2, 'one retry');
  });
  test(`stops a running game when ${name}`, async (t) => {
    const m = setup(t, [() => yes(), answer]);
    await m.meter.allow();
    m.meter.opened();
    await m.pass(55_000);
    assert.deepEqual(m.stops, [SWITCHED_OFF]);
  });
}

test('stays off when the count never answers', async (t) => {
  const m = setup(t, [(init) => new Promise((_, reject) => init.signal.addEventListener('abort', () => reject(new Error('aborted'))))]);
  const answer = m.meter.allow();
  await m.settle();
  await m.pass(3_000);
  await m.pass(3_000);
  assert.deepEqual(await answer, { ok: false, reason: SWITCHED_OFF });
});

test('a count that hangs mid-game stops the game before the paid minute ends', async (t) => {
  const m = setup(t, [() => yes(), () => new Promise(() => {})]);
  await m.meter.allow();
  m.meter.opened();
  for (let i = 0; i < 59; i++) await m.pass(1_000);
  assert.deepEqual(m.stops, [SWITCHED_OFF]);
});

test('one failed ask is retried before giving up', async (t) => {
  const m = setup(t, [async () => { throw new Error('blip'); }, () => yes()]);
  assert.deepEqual(await m.meter.allow(), { ok: true });
});

test('stays off with no secret, without asking', async (t) => {
  const m = setup(t, [() => yes()], { secret: undefined });
  assert.deepEqual(await m.meter.allow(), { ok: false, reason: SWITCHED_OFF });
  assert.equal(m.asked.length, 0);
});
