import './helpers/workers-runtime.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { namespace, storage } from './helpers/workers-runtime.mjs';

const { default: worker, RelayMeter } = await import('../wire-worker/src/index.js');
const { DAY_GBH, MONTH_GBH } = await import('../wire-worker/src/meter.js');

const NOON = Date.UTC(2026, 11, 15, 12);
const DAY = 86_400_000;

function setup(t, { saved = {}, at = NOON } = {}) {
  t.mock.timers.enable({ apis: ['Date'], now: at });
  const store = storage(saved);
  const env = { METER: namespace(() => new RelayMeter({ storage: store })), RELAY_SECRET: 'relay', DRILL_SECRET: 'drill' };
  const call = async (path, { method = 'POST', headers = {}, body } = {}) => {
    const res = await worker.fetch(new Request(`https://conradgelber.com/play/ws/usage${path}`, { method, headers, body: typeof body === 'string' ? body : body && JSON.stringify(body) }), env, { waitUntil() {} });
    return { status: res.status, ...(res.headers.get('content-type')?.includes('json') ? await res.json() : {}) };
  };
  return {
    env,
    store,
    use: (instance, minutes, secret = 'relay') => call('', { headers: { 'x-relay-secret': secret }, body: { instance, minutes } }),
    drill: (body, secret = 'drill') => call('/drill', { headers: { 'x-drill-secret': secret }, body }),
    count: () => call('/drill', { method: 'GET', headers: { 'x-drill-secret': 'drill' } }),
    call,
    go: (ms) => t.mock.timers.setTime(ms),
  };
}

test('the caps are 10 GB-hours a day and 240 a month', () => {
  assert.equal(DAY_GBH, 10);
  assert.equal(MONTH_GBH, 240);
});

test('an hour on one 2 GB instance is 2 GB-hours, and two instances cost double', async (t) => {
  const m = setup(t);
  assert.deepEqual(await m.use('a', 60), { status: 200, allowed: true, dayGbh: 2, monthGbh: 2, capDayGbh: 10, capMonthGbh: 240, instances: 1 });
  const two = await m.use('b', 60);
  assert.equal(two.dayGbh, 4);
  assert.equal(two.instances, 2);
  m.go(NOON + 61 * 60_000);
  assert.equal((await m.count()).instances, 0);
});

test('the day cap turns the relay off until the next UTC day', async (t) => {
  const m = setup(t);
  for (let i = 0; i < 5; i++) assert.equal((await m.use('a', 60)).allowed, true);
  const over = await m.use('a', 1);
  assert.equal(over.allowed, false);
  assert.equal(over.dayGbh, 10);
  m.go(Date.UTC(2026, 11, 15, 23, 59, 59));
  assert.equal((await m.use('a', 1)).allowed, false);
  m.go(Date.UTC(2026, 11, 16));
  const next = await m.use('a', 60);
  assert.equal(next.allowed, true);
  assert.equal(next.dayGbh, 2);
  assert.equal(next.monthGbh, 12);
});

test('a request that would pass the cap is refused whole', async (t) => {
  const m = setup(t);
  for (let i = 0; i < 4; i++) await m.use('a', 60);
  await m.use('a', 59);
  assert.equal((await m.use('a', 2)).allowed, false);
  assert.equal((await m.use('a', 1)).allowed, true);
});

test('the month cap turns the relay off until the next month', async (t) => {
  const m = setup(t, { at: Date.UTC(2026, 11, 1, 12) });
  for (let day = 0; day < 24; day++) {
    m.go(Date.UTC(2026, 11, 1, 12) + day * DAY);
    for (let i = 0; i < 5; i++) assert.equal((await m.use('a', 60)).allowed, true, `day ${day}`);
  }
  m.go(Date.UTC(2026, 11, 25, 12));
  const over = await m.use('a', 1);
  assert.equal(over.allowed, false);
  assert.equal(over.monthGbh, 240);
  assert.equal(over.dayGbh, 0);
  m.go(Date.UTC(2027, 0, 1));
  assert.equal((await m.use('a', 1)).allowed, true);
});

test('refused requests do not use anything up', async (t) => {
  const m = setup(t);
  for (let i = 0; i < 5; i++) await m.use('a', 60);
  for (let i = 0; i < 50; i++) await m.use('a', 60);
  assert.equal((await m.count()).monthGbh, 10);
});

test('a damaged count is never read as zero', async (t) => {
  const good = { day: '2026-12-15', dayMin: 30, month: '2026-12', monthMin: 30, paid: {} };
  for (const bad of ['', 0, null, [], {}, { ...good, dayMin: undefined }, { ...good, monthMin: NaN }, { ...good, dayMin: -5 }, { ...good, monthMin: '30' }, { ...good, month: 'x' }, { ...good, paid: null }]) {
    await t.test(JSON.stringify(bad), async (t) => {
      const m = setup(t, { saved: { use: bad } });
      const r = await m.use('a', 1);
      assert.equal(r.status, 503);
      assert.equal(r.allowed, undefined);
      assert.equal((await m.count()).status, 503);
      assert.deepEqual(m.store.data.get('use'), bad);
    });
  }
});

test('storage that cannot be read or written gives no permission', async (t) => {
  for (const op of ['get', 'put']) {
    await t.test(op, async (t) => {
      const m = setup(t);
      m.store[op] = async () => { throw new Error('storage down'); };
      const r = await m.use('a', 1);
      assert.equal(r.status, 503);
      assert.equal(r.allowed, undefined);
    });
  }
});

test('only the relay can report use', async (t) => {
  const m = setup(t);
  for (const secret of ['wrong', 'drill', '']) assert.equal((await m.use('a', 1, secret)).status, 403);
  assert.equal((await m.call('', { body: { instance: 'a', minutes: 1 } })).status, 403);
  assert.equal((await m.count()).dayGbh, 0);
});

test('a malformed report is refused and counts nothing', async (t) => {
  const m = setup(t);
  for (const minutes of [0, -1, 1.5, 61, '1', null]) assert.equal((await m.use('a', minutes)).status, 400, String(minutes));
  for (const instance of ['', 'x'.repeat(65), 5, undefined]) assert.equal((await m.use(instance, 1)).status, 400, String(instance));
  assert.equal((await m.call('', { headers: { 'x-relay-secret': 'relay' }, body: 'not json' })).status, 400);
  assert.equal((await m.call('', { method: 'GET', headers: { 'x-relay-secret': 'relay' } })).status, 405);
  assert.equal((await m.count()).dayGbh, 0);
});

test('a drill lowers the day cap, and restoring puts it back', async (t) => {
  const m = setup(t);
  assert.equal((await m.use('a', 1)).allowed, true);
  const low = await m.drill({ dayGbh: 0.01, seconds: 300 });
  assert.equal(low.capDayGbh, 0.01);
  const refused = await m.use('a', 1);
  assert.equal(refused.allowed, false);
  assert.equal(refused.capDayGbh, 0.01);
  const back = await m.drill({ restore: true });
  assert.equal(back.capDayGbh, 10);
  assert.equal(back.capMonthGbh, 240);
  assert.equal((await m.use('a', 1)).allowed, true);
});

test('a drill ends by itself, within 15 minutes at most', async (t) => {
  const m = setup(t);
  await m.drill({ dayGbh: 0, seconds: 900 });
  m.go(NOON + 899_000);
  assert.equal((await m.use('a', 1)).allowed, false);
  m.go(NOON + 901_000);
  assert.equal((await m.use('a', 1)).allowed, true);
  assert.equal((await m.drill({ dayGbh: 0, seconds: 901 })).status, 400);
});

test('a drill can never raise the cap', async (t) => {
  const m = setup(t);
  for (const dayGbh of [10, 11, 1e9, -1, NaN, null, '0']) assert.equal((await m.drill({ dayGbh, seconds: 60 })).status, 400, String(dayGbh));
  assert.equal((await m.count()).capDayGbh, 10);
  // Nor does a damaged drill record.
  for (const drill of [{ dayGbh: 500, until: NOON + 1000 }, { until: NOON + 1000 }, 'x']) {
    m.store.data.set('drill', drill);
    assert.equal((await m.use('a', 1)).status, 503, JSON.stringify(drill));
  }
});

test('the drill needs its own key', async (t) => {
  const m = setup(t);
  for (const key of ['relay', 'wrong', '']) assert.equal((await m.drill({ dayGbh: 0, seconds: 60 }, key)).status, 403, key);
  delete m.env.DRILL_SECRET;
  assert.equal((await m.drill({ dayGbh: 0, seconds: 60 }, 'undefined')).status, 403);
});
