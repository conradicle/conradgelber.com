import test from 'node:test';
import assert from 'node:assert/strict';
import { Online } from '../wire/online.js';

const TIMES = { renewMs: 270_000, hiddenMs: 60_000, idleMs: 600_000, tapMs: 1_200_000 };
const flush = async () => { for (let i = 0; i < 5; i++) await new Promise(setImmediate); };

/** A page, a token store and a room server that keeps one seat per token. */
function setup(t, { relay = TIMES, token = null, code = 'K7Q2', create = false, key = null, auto = true } = {}) {
  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval', 'Date'] });
  const w = { sockets: [], moves: [], seated: new Set(), empty: 0, seq: 1, statuses: [], states: [], fatal: [], fetched: [], tokens: new Map(token ? [[code, token]] : []), auto, answer: {} };
  // The clock runs on by itself, as in Word Hunt.
  w.view = (other = true) => ({ seq: w.seq++, seats: [{ connected: true }, { connected: other }], clock: [{ ms: 80_000, left: 80_000 - Date.now() }], match: { last: w.last ?? null } });
  class FakeSocket extends EventTarget {
    constructor(url) {
      super();
      Object.assign(this, { url, readyState: 0, sent: [], resumed: false });
      w.sockets.push(this);
      if (w.auto) queueMicrotask(() => this.open());
    }
    emit(type, props = {}) { this.dispatchEvent(Object.assign(new Event(type), props)); }
    say(f) { if (this.readyState === 1) this.emit('message', { data: JSON.stringify(f) }); }
    open() {
      if (this.readyState !== 0) return;
      this.readyState = 1;
      this.emit('open');
      if (relay) this.say({ t: 'relay', d: relay });
    }
    /** The other end goes away, or this end closes. */
    drop(code = 1006, reason = '') {
      if (this.readyState === 3) return;
      this.readyState = 3;
      if (w.seated.delete(this) && w.seated.size === 0) w.empty++;
      this.emit('close', { code, reason });
    }
    close(code = 1000) { this.closedByPage = code; this.readyState = 2; queueMicrotask(() => this.drop(code)); }
    send(raw) {
      const f = JSON.parse(raw);
      this.sent.push(f);
      if (f.t === 'game:move') w.moves.push(f.d.move);
      if (w.answer[f.t] === null) return;
      queueMicrotask(() => this.reply(f));
    }
    reply(f) {
      const body = w.answer[f.t] ?? (f.t === 'room:create' ? { ok: true, code: 'K7Q2', token: 'new-token' } : f.t === 'session:resume' ? { ok: true, code: 'K7Q2', token: f.d.token ?? 'by-key' } : { ok: true });
      if (body.ok && body.token) w.seated.add(this);
      this.say({ t: 'ack', a: f.a, d: body });
      if (body.ok) this.say({ t: 'state', d: w.view() });
    }
  }
  const page = new EventTarget();
  page.hidden = false;
  const transport = new Online({
    game: 'stack', code: create ? null : code, create, key,
    myName: () => 'Ana',
    tokens: { own: (c) => w.tokens.get(c) ?? null, shared: () => null, save: (c, v) => (v ? w.tokens.set(c, v) : w.tokens.delete(c)) },
    onState: (s) => w.states.push(s), onStatus: (s) => w.statuses.push(s), onFatal: (m) => w.fatal.push(m),
    page, WebSocket: FakeSocket, location: { protocol: 'https:', host: 'play.test' },
    fetch: async (url) => { w.fetched.push(url); return { ok: true }; },
  });
  t.after(() => transport.close());
  const status = () => w.statuses.at(-1);
  const pass = async (ms) => { t.mock.timers.tick(ms); await flush(); };
  const hide = (hidden) => { page.hidden = hidden; page.dispatchEvent(new Event('visibilitychange')); return flush(); };
  const tap = () => { page.dispatchEvent(new Event('pointerdown')); return flush(); };
  return { w, transport, status, pass, hide, tap };
}

test('a new room: create, keep its token, go live', async (t) => {
  const { w, transport, status } = setup(t, { create: true });
  const r = await transport.ready;
  assert.equal(r.code, 'K7Q2');
  assert.equal(w.sockets[0].url, 'wss://play.test/play/ws?create=1');
  assert.deepEqual(w.sockets[0].sent[0].d, { game: 'stack', name: 'Ana' });
  assert.equal(w.tokens.get('K7Q2'), 'new-token');
  assert.equal(status(), 'live');
});

test('renewing: the next socket takes the seat before the first one leaves', async (t) => {
  const { w, transport, pass, status } = setup(t, { token: 'tok' });
  await transport.ready;
  await pass(269_000);
  assert.equal(w.sockets.length, 1);
  const shown = w.statuses.length;
  await pass(1_000);
  assert.equal(w.sockets.length, 2);
  assert.equal(w.sockets[1].url, 'wss://play.test/play/ws?room=K7Q2');
  assert.deepEqual(w.sockets[1].sent[0], { t: 'session:resume', a: 1, d: { game: 'stack', token: 'tok' } });
  await pass(5_000);
  assert.equal(w.sockets[0].readyState, 3);
  assert.equal(w.empty, 0, 'the seat was never empty');
  assert.equal(w.statuses.length, shown, 'the player sees nothing');
  assert.equal(status(), 'live');
  // And again, for as long as the game lasts.
  for (let i = 0; i < 5; i++) { await transport.send('game:move', { move: i }); await pass(270_000); await pass(5_000); }
  assert.equal(w.sockets.length, 7);
  assert.equal(w.empty, 0);
});

test('moves around a renewal are each sent once, and all are answered', async (t) => {
  const { w, transport, pass } = setup(t, { token: 'tok' });
  await transport.ready;
  await pass(269_999);
  w.answer['game:move'] = null; // the server is slow to answer
  const before = transport.send('game:move', { move: 1 });
  w.answer['session:resume'] = null;
  await pass(1); // the next socket is open but has no seat yet
  const during = transport.send('game:move', { move: 2 });
  delete w.answer['session:resume'];
  w.sockets[1].reply(w.sockets[1].sent[0]);
  await flush();
  const after = transport.send('game:move', { move: 3 });
  assert.deepEqual(w.moves, [1, 2, 3]);
  assert.deepEqual(w.sockets.map((s) => s.sent.filter((f) => f.t === 'game:move').map((f) => f.d.move)), [[1, 2], [3]]);
  assert.equal(w.sockets[0].readyState, 1, 'the first socket waits for its answers');
  delete w.answer['game:move'];
  for (const s of w.sockets) for (const f of s.sent.filter((x) => x.t === 'game:move')) s.reply(f);
  assert.deepEqual((await Promise.all([before, during, after])).map((r) => r.ok), [true, true, true]);
  await pass(5_000);
  assert.equal(w.sockets[0].readyState, 3);
});

test('only the current socket is shown on the board', async (t) => {
  const { w, transport, pass } = setup(t, { token: 'tok' });
  await transport.ready;
  await pass(270_000);
  w.states.length = 0;
  w.sockets[0].readyState = 1;
  w.sockets[0].say({ t: 'state', d: { from: 'old' } });
  w.sockets[1].say({ t: 'state', d: { from: 'new' } });
  assert.deepEqual(w.states, [{ from: 'new' }]);
});

test('a renewal that fails leaves the game on the first socket and tries again', async (t) => {
  const { w, transport, pass, status } = setup(t, { token: 'tok' });
  await transport.ready;
  w.auto = false;
  await pass(270_000);
  w.sockets[1].drop(1006);
  await flush();
  assert.equal(status(), 'live');
  assert.equal((await transport.send('game:move', { move: 1 })).ok, true);
  w.auto = true;
  await pass(5_000);
  assert.equal(w.sockets.length, 3);
  assert.equal(w.empty, 0);
  assert.equal((await transport.send('game:move', { move: 2 })).ok, true);
  assert.equal(w.sockets[2].sent.at(-1).d.move, 2);
});

test('a renewal that gets stuck is given up after ten seconds', async (t) => {
  for (const stuck of ['connecting', 'unanswered']) {
    await t.test(stuck, async (t) => {
      const { w, transport, pass, status } = setup(t, { token: 'tok' });
      await transport.ready;
      if (stuck === 'connecting') w.auto = false;
      else w.answer['session:resume'] = null;
      await pass(270_000);
      assert.equal(w.sockets.length, 2);
      w.sockets[1].close = function () { this.readyState = 2; }; // the network never reports back
      await pass(9_999);
      w.auto = true;
      delete w.answer['session:resume'];
      await pass(1);
      await pass(5_000);
      assert.equal(w.sockets.length, 3);
      w.sockets[0].drop(1012);
      await pass(1_000);
      assert.equal(status(), 'live');
      assert.equal(w.empty, 0);
      assert.equal(w.seated.has(w.sockets[2]), true);
    });
  }
});

test('if the last socket goes while a renewal is stuck, the player is back within seconds', async (t) => {
  const { w, transport, pass, status } = setup(t, { token: 'tok' });
  await transport.ready;
  w.auto = false;
  await pass(270_000);
  w.sockets[1].close = function () { this.readyState = 2; };
  w.sockets[0].drop(1006);
  await flush();
  assert.equal(status(), 'offline');
  w.auto = true;
  await pass(10_000);
  await pass(1_000);
  assert.equal(status(), 'live');
  assert.equal(w.sockets.length, 3);
});

test('a socket cut off mid-game comes back to its seat', async (t) => {
  const { w, transport, pass, status } = setup(t, { token: 'tok' });
  await transport.ready;
  w.sockets[0].drop(1012, 'Reconnect');
  assert.equal(status(), 'offline');
  await pass(1_000);
  assert.equal(status(), 'live');
  assert.equal(w.sockets[1].sent[0].d.token, 'tok');
  assert.deepEqual(w.fatal, []);
});

test('a connection lost while resuming keeps the seat token', async (t) => {
  const { w, transport, pass } = setup(t, { token: 'tok' });
  await transport.ready;
  w.answer['session:resume'] = null;
  w.sockets[0].drop();
  await pass(1_000);
  w.sockets[1].drop();
  await flush();
  assert.equal(w.tokens.get('K7Q2'), 'tok');
  delete w.answer['session:resume'];
  await pass(5_000);
  assert.equal(w.sockets.at(-1).sent[0].d.token, 'tok');
});

test('a token the server refuses is dropped', async (t) => {
  const { w, transport } = setup(t, { token: 'old', auto: false });
  w.answer['session:resume'] = { ok: false, error: 'gone' };
  w.sockets[0].open();
  await transport.ready;
  assert.equal(w.tokens.has('K7Q2'), false);
});

test('a hidden tab lets go after a minute and returns when shown', async (t) => {
  const { w, transport, pass, hide, status } = setup(t, { token: 'tok' });
  await transport.ready;
  await hide(true);
  await pass(59_000);
  await hide(false); // a quick look elsewhere changes nothing
  await pass(120_000);
  assert.equal(w.sockets.length, 1);
  await hide(true);
  await pass(60_000);
  assert.equal(w.sockets[0].readyState, 3);
  assert.equal(status(), 'paused');
  await pass(3_600_000);
  assert.equal(w.sockets.length, 1, 'nothing is opened while hidden');
  await hide(false);
  assert.equal(w.sockets.length, 2);
  assert.equal(status(), 'live');
});

test('a tab that stays hidden is not given more time by a repeat event or a renewal', async (t) => {
  const { w, transport, pass, hide, status } = setup(t, { token: 'tok' });
  await transport.ready;
  await pass(230_000);
  await hide(true);
  await pass(20_000);
  await hide(true);
  await pass(20_000); // renews here
  assert.equal(w.sockets.length, 2);
  await pass(20_000);
  assert.equal(status(), 'paused');
});

test('with nobody playing for ten minutes it pauses until a tap', async (t) => {
  const { w, transport, pass, tap, status } = setup(t, { token: 'tok' });
  await transport.ready;
  await pass(500_000);
  await tap();
  await pass(500_000);
  assert.equal(status(), 'live');
  w.last = 3; // the other player moved
  w.sockets.at(-1).say({ t: 'state', d: w.view() });
  await pass(599_000);
  assert.equal(status(), 'live');
  await pass(1_000);
  assert.equal(status(), 'paused');
  const opened = w.sockets.length;
  await pass(3_600_000);
  assert.equal(w.sockets.length, opened);
  await tap();
  assert.equal(status(), 'live');
});

test('moves by others keep it open only until 20 minutes without a tap here', async (t) => {
  const { w, transport, pass, tap, status } = setup(t, { token: 'tok' });
  await transport.ready;
  let move = 100;
  const watch = async (minutes) => {
    for (let i = 0; i < minutes; i++) {
      w.last = move++;
      w.sockets.filter((s) => s.readyState === 1).at(-1)?.say({ t: 'state', d: w.view() });
      await pass(60_000);
    }
  };
  await watch(19);
  assert.equal(status(), 'live');
  await tap();
  await watch(19);
  assert.equal(status(), 'live', 'a tap starts the 20 minutes again');
  await watch(1);
  assert.equal(status(), 'paused');
  await tap();
  assert.equal(status(), 'live');
  await watch(19);
  assert.equal(status(), 'live');
  await watch(1);
  assert.equal(status(), 'paused');
});

test("a renewal does not count as play", async (t) => {
  const { transport, pass, status } = setup(t, { token: 'tok' });
  await transport.ready;
  for (let i = 0; i < 11; i++) await pass(60_000);
  assert.equal(status(), 'paused');
});

test("the other player's renewals do not count as play either", async (t) => {
  const { w, transport, pass, status } = setup(t, { token: 'tok' });
  await transport.ready;
  for (let i = 0; i < 11; i++) {
    for (const connected of [false, true]) w.sockets.at(-1).say({ t: 'state', d: w.view(connected) });
    await pass(60_000);
  }
  assert.equal(status(), 'paused');
});

test('on the main site, with no relay frame, none of this runs', async (t) => {
  const { w, transport, pass, hide, status } = setup(t, { token: 'tok', relay: null });
  await transport.ready;
  await hide(true);
  await pass(3 * 3_600_000);
  assert.equal(w.sockets.length, 1);
  assert.equal(status(), 'live');
  assert.deepEqual(w.fetched, []);
});

test('with no player ID yet it fetches one and connects again', async (t) => {
  const { w, transport, status } = setup(t, { create: true, auto: false });
  w.answer['room:create'] = null;
  w.sockets[0].open();
  await flush();
  w.auto = true;
  delete w.answer['room:create'];
  w.sockets[0].drop(4401, 'No player ID');
  const r = await transport.ready;
  assert.equal(r.code, 'K7Q2');
  assert.deepEqual(w.fetched, ['/api/player']);
  assert.equal(status(), 'live');
  assert.deepEqual(w.fatal, []);
});

test('with cookies blocked it says so instead of looping', async (t) => {
  const { w, pass } = setup(t, { token: 'tok', auto: false });
  for (let i = 0; i < 2; i++) {
    w.sockets[i].readyState = 1;
    w.sockets[i].drop(4401);
    await flush();
  }
  await pass(60_000);
  assert.equal(w.sockets.length, 2);
  assert.match(w.fatal[0], /cookies/);
  assert.equal(w.tokens.get('K7Q2'), 'tok');
});

test('when online play is shut off the player is told, and the seat token is kept', async (t) => {
  const { w, transport, pass } = setup(t, { token: 'tok' });
  await transport.ready;
  w.sockets[0].drop(4429, 'Online play has reached its limit for now.');
  await pass(60_000);
  assert.deepEqual(w.fatal, ['Online play has reached its limit for now.']);
  assert.equal(w.sockets.length, 1);
  assert.equal(w.tokens.get('K7Q2'), 'tok');
});

test('a renewal refused at the cap does not end the game early', async (t) => {
  const { w, transport, pass, status } = setup(t, { token: 'tok' });
  await transport.ready;
  w.auto = false;
  await pass(270_000);
  w.sockets[1].drop(4429, 'limit');
  await flush();
  assert.equal(status(), 'live');
  assert.deepEqual(w.fatal, []);
});

test('leaving stops everything', async (t) => {
  const { w, transport, pass, tap, hide } = setup(t, { token: 'tok' });
  await transport.ready;
  transport.close();
  await flush();
  await hide(true);
  await hide(false);
  await tap();
  await pass(3_600_000);
  assert.equal(w.sockets.length, 1);
  assert.deepEqual(w.fatal, []);
});
