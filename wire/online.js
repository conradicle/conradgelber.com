/**
 * A room on the Worker, for every game page in the Wire. Reconnects by itself
 * and resumes the seat by token.
 *
 * On play.conradgelber.com the socket goes through a relay that cannot hold
 * one open for more than five minutes and is charged while any is open. The
 * relay says so in its first frame ({ t: 'relay' }), and then this also
 *   renews   opens the next socket and takes the seat on it before closing
 *            the last one, so the room never sees the player leave
 *   pauses   closes the socket when the tab is hidden, nobody is playing, or
 *            this player has not tapped for a long while, and comes back when
 *            the tab is shown or tapped
 * Without that frame, as on conradgelber.com, neither happens.
 */
import { WS_PATH } from './protocol.js';

const RENEW_RETRY_MS = 5_000;
/** A renewal with no seat after this long is given up. The relay ends the last socket 20 s after a renewal starts. */
const RENEW_GIVE_UP_MS = 10_000;
/** After a renewal, how long the last socket may wait for answers it is owed. */
const LAST_ANSWERS_MS = 4_000;

/** What a view says about the game, without what changes by itself: who is connected, and a running clock. */
const QUIET = new Set(['seq', 'connected', 'clock']);
const newsOf = (view) => JSON.stringify(view, (k, v) => (QUIET.has(k) ? undefined : v));

export class Online {
  /** tokens: own(code) is this tab's seat, shared(code) one from a tab since closed, save(code, token or null). */
  constructor({ game, code, create, key, myName, tokens, onState, onStatus, onFatal, page = document, WebSocket = globalThis.WebSocket, location = globalThis.location, fetch = (url) => globalThis.fetch(url) }) {
    Object.assign(this, { game, code, create, key: key || null, myName, tokens, onState, onStatus, onFatal, page, WebSocket, location, fetch });
    this.kind = 'online';
    this.link = null; // the socket in use
    this.next = null; // its replacement, while renewing
    this.tries = 0;
    this.relay = null;
    this.paused = false;
    this.done = false;
    this.askedForId = false;
    this.news = null;
    this.timers = {};
    this.ready = new Promise((resolve) => (this.settle = resolve));
    this.onVisible = () => this.visible();
    this.onTap = () => {
      this.awake();
      this.active();
    };
    page.addEventListener('visibilitychange', this.onVisible);
    for (const type of ['pointerdown', 'keydown']) page.addEventListener(type, this.onTap, { passive: true });
    this.connect();
  }

  after(name, ms, run) {
    clearTimeout(this.timers[name]);
    this.timers[name] = setTimeout(run, ms);
  }

  // ─── Sockets ────────────────────────────────────────────────────────────

  open() {
    const q = this.code ? `room=${this.code}` : 'create=1';
    const { protocol, host } = this.location;
    const ws = new this.WebSocket(`${protocol === 'https:' ? 'wss' : 'ws'}://${host}${WS_PATH}?${q}`);
    const link = { ws, opened: false, acks: new Map(), nextAck: 1 };
    ws.addEventListener('message', (ev) => {
      let f;
      try {
        f = JSON.parse(ev.data);
      } catch {
        return;
      }
      if (f.t === 'ack' && link.acks.has(f.a)) {
        const answered = link.acks.get(f.a);
        link.acks.delete(f.a);
        answered(f.d);
      } else if (f.t === 'state' && link === this.link) {
        const news = newsOf(f.d);
        if (news !== this.news) this.active();
        this.news = news;
        this.onState(f.d);
      } else if (f.t === 'relay') this.viaRelay(f.d);
    });
    ws.addEventListener('close', (ev) => {
      for (const answered of link.acks.values()) answered({ ok: false, lost: true, error: 'Connection lost.' });
      link.acks.clear();
      this.ended(link, ev);
    });
    return link;
  }

  ask(link, t, d = {}) {
    return new Promise((resolve) => {
      if (link?.ws.readyState !== 1) return resolve({ ok: false, lost: true, error: 'Not connected. Reconnecting.' });
      const a = link.nextAck++;
      link.acks.set(a, resolve);
      link.ws.send(JSON.stringify({ t, a, d: { game: this.game, ...d } }));
    });
  }

  send(t, d) {
    this.onTap(); // a move can come without a touch or key, as from a screen reader
    return this.ask(this.link, t, d);
  }

  connect() {
    if (this.done || this.paused) return;
    clearTimeout(this.timers.retry);
    const link = (this.link = this.open());
    this.onStatus('connecting');
    link.ws.addEventListener('open', async () => {
      link.opened = true;
      const r = await this.takeSeat(link);
      // Cut off before an answer: the close handler decides what happens next.
      if (r.lost || link !== this.link) return;
      this.tries = 0;
      this.askedForId = false;
      if (r.ok && r.token) {
        this.code = r.code;
        this.create = false;
        this.tokens.save(r.code, r.token);
      }
      this.onStatus('live');
      this.settle(r);
    });
  }

  async takeSeat(link) {
    // This tab's own seat first (it survives a refresh); then a seat this
    // browser held in a tab since closed, unless that tab is still open;
    // then the key from a link the other player sent.
    const own = this.code && this.tokens.own(this.code);
    const shared = !own && this.code && this.tokens.shared(this.code);
    let r = null;
    let inUse = false;
    if (own || shared) {
      r = await this.ask(link, 'session:resume', own ? { token: own } : { token: shared, onlyIfAway: true });
      if (r.lost) return r;
      if (!r.ok && r.error === 'in use') inUse = true;
      else if (!r.ok) this.tokens.save(this.code, null);
    }
    if (!r?.ok && this.key) {
      const byKey = await this.ask(link, 'session:resume', { key: this.key });
      if (byKey.lost) return byKey;
      if (byKey.ok || !r) r = byKey;
      this.key = null;
    }
    if (!r && this.create) r = await this.ask(link, 'room:create', { name: this.myName(), ...this.createExtra });
    if (!r || (!r.ok && inUse)) r = { ok: true, seated: false };
    return r;
  }

  async ended(link, ev) {
    if (this.done) return;
    if (link === this.next) {
      this.next = null;
      // Still playing on the last socket. If online play has been shut off, that one is closed too.
      if (this.link?.ws.readyState === 1) return void (ev.code === 4429 || this.after('renew', RENEW_RETRY_MS, () => this.renew()));
      return this.retry();
    }
    if (link !== this.link) return;
    clearTimeout(this.timers.renew);
    if (this.paused) return;
    if (ev.code === 4429 || (ev.code === 4000 && ev.reason)) return this.fatal(ev.reason || 'This room has closed.');
    if (ev.code === 4401) {
      if (this.askedForId) return this.fatal('Online play needs cookies. Allow them for this site, then try again.');
      this.askedForId = true;
      await this.fetch('/api/player').catch(() => {});
      return this.connect();
    }
    if (!this.code) return this.fatal('Could not reach the game server. Try again in a moment.');
    this.onStatus('offline');
    if (!this.next) this.retry();
  }

  retry() {
    this.after('retry', Math.min(15_000, 1_000 * 2 ** this.tries++), () => this.connect());
  }

  fatal(message) {
    this.close();
    this.onFatal(message);
  }

  // ─── Through the relay ──────────────────────────────────────────────────

  viaRelay(times) {
    const first = !this.relay;
    this.relay = times;
    if (first) this.awake();
    this.after('renew', times.renewMs, () => this.renew());
    if (!this.timers.idle) this.active();
    if (this.page.hidden) this.visible();
  }

  async renew() {
    const token = this.code && this.tokens.own(this.code);
    if (this.done || this.paused || this.next || !token) return;
    const link = (this.next = this.open());
    this.after('stuck', RENEW_GIVE_UP_MS, () => {
      if (link !== this.next) return;
      link.ws.close(1000);
      this.ended(link, {}); // the socket's own close can be a long time coming
    });
    link.ws.addEventListener('open', () => {
      // Taken in the same turn the answer arrives, so the state that follows it is not missed.
      const a = link.nextAck++;
      link.acks.set(a, (r) => {
        if (r.lost) return;
        if (!r.ok || link !== this.next) return link.ws.close(1000);
        const last = this.link;
        this.link = link;
        this.next = null;
        if (last?.ws.readyState !== 1) this.onStatus('live');
        this.retire(last);
      });
      link.ws.send(JSON.stringify({ t: 'session:resume', a, d: { game: this.game, token } }));
    });
  }

  /** Close a replaced socket once it has had its answers. */
  retire(link, since = Date.now()) {
    if (link.acks.size && Date.now() - since < LAST_ANSWERS_MS) return void setTimeout(() => this.retire(link, since), 250);
    link.ws.close(1000);
  }

  /** This player is here: they tapped, or came back. However busy the game, it pauses a while after the last time. */
  awake() {
    if (this.relay?.tapMs && !this.done) this.after('tap', this.relay.tapMs, () => this.pause());
  }

  /** Someone is playing: a tap, a key, a move sent, or news in the game. */
  active() {
    if (!this.relay || this.done) return;
    if (this.paused && !this.page.hidden) this.resume();
    this.after('idle', this.relay.idleMs, () => this.pause());
  }

  visible() {
    if (!this.relay || this.done) return;
    if (!this.page.hidden) {
      clearTimeout(this.timers.hidden);
      this.timers.hidden = null;
      this.active();
    } else if (!this.timers.hidden) this.after('hidden', this.relay.hiddenMs, () => this.pause());
  }

  pause() {
    if (this.paused || this.done) return;
    this.paused = true;
    for (const name of ['renew', 'retry', 'idle', 'tap']) clearTimeout(this.timers[name]);
    const links = [this.link, this.next];
    this.next = null;
    for (const l of links) l?.ws.close(1000);
    this.onStatus('paused');
  }

  resume() {
    this.paused = false;
    this.awake();
    this.tries = 0;
    this.connect();
  }

  close() {
    if (this.done) return;
    this.done = true;
    for (const name of Object.keys(this.timers)) clearTimeout(this.timers[name]);
    this.page.removeEventListener('visibilitychange', this.onVisible);
    for (const type of ['pointerdown', 'keydown']) this.page.removeEventListener(type, this.onTap);
    for (const l of [this.link, this.next]) {
      try {
        l?.ws.close(1000);
      } catch {
        /* gone */
      }
    }
  }
}
