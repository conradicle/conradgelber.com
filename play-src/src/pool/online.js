import { WS_PATH, ENGINE_VERSION, cleanCode } from './engine/protocol.js';

/**
 * The online side of the page: a plain WebSocket to the room's Durable
 * Object at /pool/ws, same-origin, so the site's connect-src 'self' covers
 * it. The link works like Cambio's (packages/client/src/link.ts): frames
 * are { t, d, a }, `a` asks for an acknowledgement, a dropped socket
 * reconnects with backoff and resumes the seat, and close code 4429 means
 * the server turned us away with a reason to show.
 *
 * On play.conradgelber.com the socket goes through a relay that cannot hold
 * one open for more than five minutes and is charged while any is open. The
 * relay says so in its first frame ({ t: 'relay' }), and then, as in
 * wire/online.js, this also renews (takes the seat on the next socket before
 * closing the last one) and pauses (closes the socket while the tab is hidden
 * or nobody is playing). Without that frame neither happens.
 *
 * The seat token lives in sessionStorage, so a refresh resumes the game in
 * the same tab; a copy in localStorage lets a reopened tab offer to rejoin.
 */

const ACK_TIMEOUT_MS = 10_000;
const REFUSED = 4429;
/** The relay needs a player ID cookie first: /api/player gives one. */
const NO_ID = 4401;
const RENEW_RETRY_MS = 5_000;
/** A renewal with no seat after this long is given up. The relay ends the last socket 20 s after a renewal starts. */
const RENEW_GIVE_UP_MS = 10_000;
/** After a renewal, how long the last socket may wait for answers it is owed. */
const LAST_ANSWERS_MS = 4_000;
/** Frames that mean someone is playing. The rest also arrive when nobody is. */
const PLAY = new Set(['game:shot', 'game:result', 'game:aim']);
const SESSION_KEY = 'pool-session';

function storeSession(s) {
  for (const store of [sessionStorage, localStorage]) {
    try {
      if (s) store.setItem(SESSION_KEY, JSON.stringify({ ...s, at: Date.now() }));
      else store.removeItem(SESSION_KEY);
    } catch {
      /* storage blocked: the game still works, it just cannot resume */
    }
  }
}
function readSession(store) {
  try {
    const s = JSON.parse(store.getItem(SESSION_KEY) || 'null');
    return s && typeof s.token === 'string' && typeof s.code === 'string' ? s : null;
  } catch {
    return null;
  }
}

export class Online {
  constructor(h, { page = document, WebSocket = globalThis.WebSocket, location = globalThis.location, fetch = (url) => globalThis.fetch(url) } = {}) {
    Object.assign(this, { h, page, WebSocket, location, fetch });
    this.ws = null; // the socket in use
    this.next = null; // its replacement, while renewing
    this.relay = null;
    this.paused = false;
    this.askedForId = false;
    this.timers = {};
    this.query = '';
    this.wanted = false;
    this.retry = 0;
    this.retryTimer = null;
    this.seq = 0;
    this.acks = new Map();
    this.session = null;
    page.addEventListener('visibilitychange', () => this.visible());
    for (const type of ['pointerdown', 'keydown']) page.addEventListener(type, () => this.tapped(), { passive: true });
  }

  // ─── Rooms ──────────────────────────────────────────────────────────────

  async create({ name, game, guide }) {
    await this.open('?create=1');
    const r = await this.request('room:create', { name, game, guide, v: ENGINE_VERSION });
    this.adopt(r.session);
    return r.session.code;
  }

  async join({ name, code }) {
    const clean = cleanCode(code);
    if (!clean) throw new Error('That is not a room code. Codes are six letters.');
    await this.open(`?room=${clean}`);
    const r = await this.request('room:join', { name, v: ENGINE_VERSION });
    this.adopt(r.session);
  }

  /** After a refresh: take the seat back if this tab had one. */
  async resumeIfAny() {
    const s = readSession(sessionStorage);
    if (!s) return;
    try {
      await this.open(`?room=${encodeURIComponent(s.code)}`);
      const r = await this.request('session:resume', { token: s.token, v: ENGINE_VERSION });
      this.adopt(r.session);
    } catch (e) {
      storeSession(null);
      this.close();
      this.h.onError(e.message);
    }
  }

  adopt(session) {
    this.session = session;
    this.query = `?room=${encodeURIComponent(session.code)}`;
    storeSession(session);
  }

  leave() {
    if (this.ws && this.ws.readyState === this.WebSocket.OPEN) this.emit('room:leave', {}, () => {});
    storeSession(null);
    this.session = null;
    this.close();
  }

  shoot(seq, input) {
    this.tapped(); // a shot can come without a touch or key, as from a screen reader
    return this.request('game:shot', { seq, input });
  }

  aim(a) {
    this.emit('game:aim', a);
  }

  /** This browser's fingerprint of the table after shot `seq`, for the server to compare. */
  check(seq, hash) {
    this.emit('game:check', { seq, hash });
  }

  async rematch() {
    try {
      await this.request('game:rematch', {});
    } catch (e) {
      this.h.onError(e.message);
    }
  }

  // ─── Link ───────────────────────────────────────────────────────────────

  request(type, d) {
    return new Promise((resolve, reject) => {
      this.emit(type, d, (r) => (r && r.ok ? resolve(r) : reject(new Error(r?.error || 'The game server did not answer.'))));
    });
  }

  emit(type, d, ack) {
    this.active();
    this.sendOn(this.ws, type, d, ack);
  }

  sendOn(ws, type, d, ack) {
    const open = ws?.readyState === this.WebSocket.OPEN;
    // A socket on its way down still takes a question: its close handler
    // answers it, or asks again if it was turned away for want of a player ID.
    if (!ws || (!open && !ack)) {
      ack?.({ ok: false, error: 'Not connected to the game server.' });
      return;
    }
    const frame = { t: type, d };
    if (ack) {
      const a = ++this.seq;
      frame.a = a;
      const timer = setTimeout(() => {
        this.acks.delete(a);
        ack({ ok: false, error: 'The game server did not answer.' });
      }, ACK_TIMEOUT_MS);
      this.acks.set(a, { fn: ack, timer, ws, frame });
    }
    if (open) ws.send(JSON.stringify(frame));
  }

  open(query) {
    this.close();
    this.query = query;
    this.wanted = true;
    this.askedForId = false;
    return this.connect(true);
  }

  close() {
    this.wanted = false;
    this.paused = false;
    this.relay = null;
    if (this.retryTimer) clearTimeout(this.retryTimer);
    this.retryTimer = null;
    this.drop(Object.keys(this.timers));
    this.failAcks('Disconnected.');
  }

  /** Close both sockets without treating it as a lost connection. */
  drop(timers) {
    for (const name of timers) this.stop(name);
    const sockets = [this.ws, this.next];
    this.ws = null;
    this.next = null;
    for (const ws of sockets) ws?.close(1000);
  }

  after(name, ms, run) {
    clearTimeout(this.timers[name]);
    this.timers[name] = setTimeout(run, ms);
  }

  stop(name) {
    clearTimeout(this.timers[name]);
    delete this.timers[name];
  }

  socket() {
    const { protocol, host } = this.location;
    const ws = new this.WebSocket(`${protocol === 'https:' ? 'wss' : 'ws'}://${host}${WS_PATH}${this.query}`);
    ws.onmessage = (e) => {
      let f;
      try {
        f = JSON.parse(String(e.data));
      } catch {
        return;
      }
      if (f.t === 'ack') {
        const pending = this.acks.get(f.a);
        if (pending) {
          clearTimeout(pending.timer);
          this.acks.delete(f.a);
          pending.fn(f.d);
        }
      } else if (f.t === 'relay') {
        if (ws === this.ws || ws === this.next) this.viaRelay(f.d);
      } else if (ws === this.ws) {
        if (PLAY.has(f.t)) this.active();
        this.dispatch(f.t, f.d);
      } else if (ws === this.next && f.t === 'session:ended') this.dispatch(f.t, f.d);
    };
    return ws;
  }

  /** asked: questions from a socket that was turned away for want of a player ID, to ask again. */
  connect(first, asked = []) {
    return new Promise((resolve, reject) => {
      const ws = (this.ws = this.socket());
      let opened = false;
      ws.onopen = () => {
        opened = true;
        this.retry = 0;
        resolve();
        for (const q of asked) {
          q.ws = ws;
          ws.send(JSON.stringify(q.frame));
        }
        if (!first && !asked.length && this.session) {
          // Back after a drop: take the seat again.
          new Promise((done) => this.sendOn(ws, 'session:resume', { token: this.session.token, v: ENGINE_VERSION }, done)).then((r) => {
            if (r.ok || r.lost) return;
            storeSession(null);
            this.session = null;
            this.close();
            this.h.onEnded(r.error);
          });
        }
      };
      ws.onclose = (e) => {
        if (this.ws !== ws) return this.failAcks('Disconnected.', ws);
        this.ws = null;
        this.stop('renew');
        if (e.code === NO_ID && !this.askedForId) return void this.getId(first, ws);
        if (e.code === REFUSED || e.code === NO_ID) {
          const why = e.code === REFUSED ? e.reason : 'Online play needs cookies. Allow them for this site, then try again.';
          const asking = [...this.acks.values()].some((q) => q.ws === ws && q.frame.t !== 'session:resume');
          this.wanted = false;
          this.failAcks(why);
          if (!opened && first) reject(new Error(why));
          else if (this.session || !asking) this.h.onEnded(why);
          return;
        }
        this.failAcks('Disconnected.');
        if (!opened && first) {
          this.wanted = false;
          reject(new Error(this.location.hostname.endsWith('.pages.dev') ? 'Online play only works on conradgelber.com, where the game server lives.' : 'Could not reach the game server.'));
          return;
        }
        if (this.wanted && !this.next) this.scheduleReconnect();
      };
    });
  }

  async getId(first, ws) {
    this.askedForId = true;
    await this.fetch('/api/player').catch(() => {});
    if (!this.wanted || this.paused) return;
    this.connect(first, [...this.acks.values()].filter((q) => q.ws === ws)).catch(() => {});
  }

  // ─── Through the relay ──────────────────────────────────────────────────

  viaRelay(times) {
    const first = !this.relay;
    this.relay = times;
    if (first) this.awake();
    this.askedForId = false;
    this.after('renew', times.renewMs, () => this.renew());
    if (!this.timers.idle) this.active();
    if (this.page.hidden) this.visible();
  }

  renew() {
    if (!this.wanted || this.paused || this.next || !this.session) return;
    const ws = (this.next = this.socket());
    const failed = () => {
      if (ws !== this.next) return this.failAcks('Disconnected.', ws);
      this.next = null;
      this.stop('stuck');
      // Still playing on the last socket; if that went too, start over.
      if (this.ws?.readyState === this.WebSocket.OPEN) this.after('renew', RENEW_RETRY_MS, () => this.renew());
      else if (this.wanted) this.scheduleReconnect();
    };
    this.after('stuck', RENEW_GIVE_UP_MS, () => {
      failed(); // the socket's own close can be a long time coming
      ws.close(1000);
    });
    ws.onclose = failed;
    ws.onopen = () => {
      // Taken in the same turn the answer arrives, so the frames that follow it are not missed.
      this.sendOn(ws, 'session:resume', { token: this.session?.token, v: ENGINE_VERSION }, (r) => {
        if (ws !== this.next) return;
        if (!r.ok) return ws.close(1000);
        this.stop('stuck');
        const last = this.ws;
        this.ws = ws;
        this.next = null;
        ws.onclose = this.lost(ws);
        if (last) this.retire(last);
      });
    };
  }

  /** The close handler of a socket that has taken over. */
  lost(ws) {
    return (e) => {
      if (this.ws !== ws) return this.failAcks('Disconnected.', ws);
      this.ws = null;
      this.stop('renew');
      if (e.code === REFUSED) {
        this.wanted = false;
        this.failAcks(e.reason);
        return this.h.onEnded(e.reason);
      }
      this.failAcks('Disconnected.');
      if (this.wanted && !this.next) this.scheduleReconnect();
    };
  }

  /** Close a replaced socket once it has had its answers. */
  retire(ws, since = Date.now()) {
    const owed = [...this.acks.values()].some((q) => q.ws === ws);
    if (owed && Date.now() - since < LAST_ANSWERS_MS) return void setTimeout(() => this.retire(ws, since), 250);
    ws.close(1000);
  }

  tapped() {
    this.awake();
    this.active();
  }

  /** This player is here: they tapped, or came back. However busy the game, it pauses a while after the last time. */
  awake() {
    if (this.relay?.tapMs && this.wanted) this.after('tap', this.relay.tapMs, () => this.pause());
  }

  /** Someone is playing: a tap, a key, a frame sent, or a shot arriving. */
  active() {
    if (!this.relay || !this.wanted) return;
    if (this.paused && !this.page.hidden) this.resume();
    this.after('idle', this.relay.idleMs, () => this.pause());
  }

  visible() {
    if (!this.relay || !this.wanted) return;
    if (!this.page.hidden) {
      this.stop('hidden');
      this.active();
    } else if (!this.timers.hidden) this.after('hidden', this.relay.hiddenMs, () => this.pause());
  }

  pause() {
    if (this.paused || !this.wanted) return;
    this.paused = true;
    clearTimeout(this.retryTimer);
    this.drop(['renew', 'stuck', 'idle', 'tap']);
    this.failAcks('Disconnected.');
    this.h.onPaused?.(true);
  }

  resume() {
    this.paused = false;
    this.awake();
    this.retry = 0;
    this.h.onPaused?.(false);
    this.connect(false).catch(() => {});
  }

  dispatch(type, d) {
    const h = this.h;
    if (type === 'room:state') h.onRoom(d);
    else if (type === 'game:state') h.onState(d);
    else if (type === 'game:shot') h.onShot(d);
    else if (type === 'game:result') h.onResult({ ...d, receivedAt: performance.now() });
    else if (type === 'game:aim') h.onAim(d);
    else if (type === 'toast') h.onError(d.message);
    else if (type === 'session:ended') {
      storeSession(null);
      this.session = null;
      this.wanted = false;
      const why = { left: 'You left the room.', kicked: 'You were removed from the room.', disconnected: 'You were away too long and lost your seat.', idle: 'The room closed after two hours without a shot.' };
      h.onEnded(why[d?.reason] || 'The room has closed.');
    }
  }

  scheduleReconnect() {
    clearTimeout(this.retryTimer);
    const delay = Math.min(5000, 400 * 2 ** this.retry++);
    this.retryTimer = setTimeout(() => {
      this.retryTimer = null;
      if (this.wanted && !this.paused) this.connect(false).catch(() => this.scheduleReconnect());
    }, delay);
  }

  /** Answer every waiting question with an error, or only those asked on one socket. */
  failAcks(error, only = null) {
    const pending = [...this.acks].filter(([, q]) => !only || q.ws === only);
    for (const [a] of pending) this.acks.delete(a);
    for (const [, { fn, timer }] of pending) {
      clearTimeout(timer);
      fn({ ok: false, lost: true, error });
    }
  }
}

/** A seat from a closed tab, recent enough to still be held for us (5 minutes). */
export function rejoinable() {
  const s = readSession(localStorage);
  return s && Date.now() - s.at < 5 * 60_000 ? s : null;
}

export function rejoin(online, s) {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(s));
  } catch {
    /* fall through: resumeIfAny finds nothing */
  }
  return online.resumeIfAny();
}
