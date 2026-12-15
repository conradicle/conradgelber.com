import test from 'node:test';
import assert from 'node:assert/strict';

const stores = [new Map(), new Map()];
[globalThis.sessionStorage, globalThis.localStorage] = stores.map((m) => ({ getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) }));
const { Online } = await import('../src/pool/online.js');

const TIMES = { renewMs: 270_000, hiddenMs: 120_000, idleMs: 600_000, tapMs: 1_200_000 };
const flush = async () => { for (let i = 0; i < 6; i++) await new Promise(setImmediate); };

/** A page and a room server with one seat. */
function setup(t, { relay = TIMES, refuseFirst = 0 } = {}) {
  stores.forEach((m) => m.clear());
  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval', 'Date'] });
  const w = { sockets: [], seated: new Set(), empty: 0, calls: [], fetched: [], answer: {}, refuse: refuseFirst, up: true };
  class FakeSocket {
    static OPEN = 1;
    constructor(url) {
      Object.assign(this, { url, readyState: 0, sent: [] });
      w.sockets.push(this);
      queueMicrotask(() => (w.up ? this.open() : this.drop(1006)));
    }
    say(f) { if (this.readyState === 1) this.onmessage?.({ data: JSON.stringify(f) }); }
    open() {
      this.readyState = 1;
      this.onopen?.();
      if (w.refuse > 0) { w.refuse--; setImmediate(() => this.drop(4401, 'No player ID')); } else if (relay) this.say({ t: 'relay', d: relay });
    }
    drop(code = 1006, reason = '') {
      if (this.readyState === 3) return;
      this.readyState = 3;
      if (w.seated.delete(this) && w.seated.size === 0) w.empty++;
      this.onclose?.({ code, reason });
    }
    close(code = 1000) { this.readyState = 2; queueMicrotask(() => this.drop(code)); }
    send(raw) {
      const f = JSON.parse(raw);
      this.sent.push(f);
      if (w.answer[f.t] === null || f.a === undefined) return;
      if (w.sockets.indexOf(this) < refuseFirst) return; // turned away: it never hears us
      queueMicrotask(() => this.reply(f));
    }
    reply(f) {
      const seat = ['room:create', 'room:join', 'session:resume'].includes(f.t);
      const d = w.answer[f.t] ?? (seat ? { ok: true, session: { token: 'tok', code: 'KSJGZZ' } } : { ok: true });
      if (seat && d.ok && this.readyState === 1) w.seated.add(this);
      this.say({ t: 'ack', a: f.a, d });
      if (seat && d.ok) this.say({ t: 'game:state', d: { from: w.sockets.indexOf(this) } });
    }
  }
  const page = Object.assign(new EventTarget(), { hidden: false });
  const note = (name) => (d) => w.calls.push([name, d]);
  const online = new Online(
    { onRoom: note('room'), onState: note('state'), onShot: note('shot'), onResult: note('result'), onAim: note('aim'), onError: note('error'), onEnded: note('ended'), onPaused: note('paused') },
    { page, WebSocket: FakeSocket, location: { protocol: 'https:', host: 'play.test', hostname: 'play.test' }, fetch: async (url) => void w.fetched.push(url) },
  );
  t.after(() => online.close());
  const pass = async (ms) => { t.mock.timers.tick(ms); await flush(); };
  const hide = (hidden) => { page.hidden = hidden; page.dispatchEvent(new Event('visibilitychange')); return flush(); };
  const tap = () => { page.dispatchEvent(new Event('pointerdown')); return flush(); };
  const of = (name) => w.calls.filter(([n]) => n === name).map(([, d]) => d);
  return { w, online, pass, hide, tap, of };
}
const host = { name: 'Ana', game: '8', guide: 'full' };

test('renewing: the next socket takes the seat before the first one leaves', async (t) => {
  const { w, online, pass, of } = setup(t);
  assert.equal(await online.create(host), 'KSJGZZ');
  for (let i = 1; i <= 4; i++) {
    w.sockets.at(-1).say({ t: 'game:aim', d: {} }); // someone is playing
    await pass(270_000);
    await pass(5_000);
    assert.equal(w.sockets.length, i + 1);
    assert.equal(w.sockets.at(-1).url, 'wss://play.test/pool/ws?room=KSJGZZ');
    assert.equal(w.sockets.at(-2).readyState, 3);
  }
  assert.equal(w.empty, 0, 'the seat was never empty');
  assert.deepEqual([of('error'), of('ended'), of('paused')], [[], [], []]);
});

test('only the socket in use reaches the table, and each answer still arrives', async (t) => {
  const { w, online, pass, of } = setup(t);
  await online.create(host);
  w.answer['game:shot'] = null;
  await pass(269_000);
  const shot = online.shoot(0, {});
  await pass(1_000);
  assert.equal(w.sockets[0].readyState, 1, 'the first socket waits for its answer');
  w.calls.length = 0;
  w.sockets[0].say({ t: 'game:aim', d: 'old' });
  w.sockets[1].say({ t: 'game:aim', d: 'new' });
  assert.deepEqual(of('aim'), ['new']);
  delete w.answer['game:shot'];
  w.sockets[0].reply(w.sockets[0].sent.find((f) => f.t === 'game:shot'));
  assert.equal((await shot).ok, true);
  await pass(1_000);
  assert.equal(w.sockets[0].readyState, 3);
});

test('both sockets closing at once during a renewal leaves one new socket, not two', async (t) => {
  const { w, online, pass } = setup(t);
  await online.create(host);
  w.answer['session:resume'] = null;
  await pass(270_000);
  delete w.answer['session:resume'];
  w.sockets[0].readyState = 2; // on its way down
  w.sockets[1].drop();
  w.sockets[0].drop();
  for (let i = 0; i < 10; i++) await pass(500);
  assert.equal(w.sockets.filter((s) => s.readyState === 1).length, 1);
  assert.equal(w.seated.size, 1);
});

test('a renewal that fails or gets stuck leaves the game on the first socket and tries again', async (t) => {
  const { w, online, pass, of } = setup(t);
  await online.create(host);
  w.up = false;
  await pass(270_000);
  assert.equal(w.sockets[0].readyState, 1);
  w.up = true;
  w.answer['session:resume'] = null;
  await pass(5_000);
  assert.equal(w.sockets.length, 3);
  await pass(10_000);
  assert.equal(w.sockets[2].readyState, 3);
  delete w.answer['session:resume'];
  await pass(5_000);
  await pass(5_000);
  assert.equal(w.sockets.filter((s) => s.readyState === 1).length, 1);
  assert.equal(w.sockets[0].readyState, 3);
  assert.equal(w.empty, 0);
  assert.deepEqual(of('ended'), []);
});

test('a hidden tab lets go after two minutes and returns when shown', async (t) => {
  const { w, online, pass, hide, of } = setup(t);
  await online.create(host);
  await hide(true);
  await pass(119_000);
  assert.equal(w.seated.size, 1);
  await pass(1_000);
  assert.equal(w.seated.size, 0);
  await pass(600_000);
  assert.equal(w.sockets.length, 1, 'nothing reconnects while hidden');
  await hide(false);
  assert.equal(w.seated.size, 1);
  assert.deepEqual(of('paused'), [true, false]);
  assert.deepEqual(w.sockets[1].sent[0].t, 'session:resume');
});

test('with nobody playing for ten minutes it pauses until a tap', async (t) => {
  const { w, online, pass, tap, of } = setup(t);
  await online.create(host);
  for (let i = 0; i < 10; i++) await pass(60_000);
  await pass(1_000);
  assert.equal(w.seated.size, 0, 'renewals do not count as play');
  assert.deepEqual(of('paused'), [true]);
  await tap();
  assert.equal(w.seated.size, 1);
  assert.deepEqual(of('paused'), [true, false]);
});

test('shots by the other player keep it open only until 20 minutes without a tap here', async (t) => {
  const { w, online, pass, tap, of } = setup(t);
  await online.create(host);
  const watch = async (minutes) => {
    for (let i = 0; i < minutes; i++) {
      w.sockets.filter((s) => s.readyState === 1).at(-1)?.say({ t: 'game:aim', d: {} });
      await pass(60_000);
    }
  };
  await watch(19);
  await tap();
  await watch(19);
  assert.deepEqual(of('paused'), [], 'a tap starts the 20 minutes again');
  await watch(1);
  assert.deepEqual(of('paused'), [true]);
  assert.equal(w.seated.size, 0);
  await tap();
  await watch(19);
  assert.deepEqual(of('paused'), [true, false]);
});

test('a first visit gets its player ID and the room is still created', async (t) => {
  const { w, online, of } = setup(t, { refuseFirst: 1 });
  assert.equal(await online.create(host), 'KSJGZZ');
  assert.deepEqual(w.fetched, ['/api/player']);
  assert.equal(w.sockets.length, 2);
  assert.equal(w.sockets[1].url, 'wss://play.test/pool/ws?create=1');
  assert.deepEqual(w.sockets[1].sent.map((f) => f.t), ['room:create']);
  assert.deepEqual(of('ended'), []);
});

test('with cookies blocked it says so instead of looping', async (t) => {
  const { w, online } = setup(t, { refuseFirst: 9 });
  await assert.rejects(online.create(host), /needs cookies/);
  assert.equal(w.sockets.length, 2);
});

test('on the main site, with no relay frame, none of this runs', async (t) => {
  const { w, online, pass, hide, of } = setup(t, { relay: null });
  await online.create(host);
  await hide(true);
  for (let i = 0; i < 30; i++) await pass(60_000);
  assert.equal(w.sockets.length, 1);
  assert.equal(w.seated.size, 1);
  assert.deepEqual(of('paused'), []);
});

test('when online play is shut off mid-game the player is told why', async (t) => {
  const { w, online, pass, of } = setup(t);
  await online.create(host);
  w.sockets[0].drop(4429, 'Online play is resting.');
  await pass(60_000);
  assert.deepEqual(of('ended'), ['Online play is resting.']);
  assert.equal(w.sockets.length, 1);
});

test('leaving stops everything', async (t) => {
  const { w, online, pass, tap } = setup(t);
  await online.create(host);
  online.leave();
  await tap();
  await pass(600_000);
  assert.equal(w.sockets.length, 1);
  assert.equal(w.sockets[0].readyState, 3);
});
