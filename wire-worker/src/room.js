import { DurableObject } from 'cloudflare:workers';
import { MAX_FRAME_BYTES, GAME_IDS, cleanName } from '../../wire/protocol.js';
import { RoomEngine, emptyRoom } from '../../wire/engine.js';
import { GAMES } from '../../wire/games/index.js';
import { useDictionary } from '../../wire/games/hunt.js';
// Word Hunt's word list, bundled as a text module (wrangler's default rule for .txt).
import WORDS from '../../wire/words.txt';

useDictionary(WORDS);

const OPEN = 1;
const RATE_PER_SECOND = 20;
/** A socket must create, join or resume within this long. The page does it at once. */
const UNJOINED_MS = 15_000;
/** Two players with a few tabs each. More are turned away. */
const MAX_SOCKETS = 8;

const cryptoRng = () => crypto.getRandomValues(new Uint32Array(1))[0] / 0x100000000;

/**
 * Turn a socket away with a reason the page can show. Browsers hide the HTTP
 * status of a failed upgrade, so the socket opens and closes at once with
 * close code 4429 and the reason as its text (as Pool's and Cambio's do).
 */
export function refuse(reason, waitUntil) {
  const { 0: client, 1: server } = new WebSocketPair();
  server.accept();
  waitUntil(
    new Promise((done) =>
      setTimeout(() => {
        try {
          server.close(4429, reason);
        } catch {
          /* already gone */
        }
        done();
      }, 50),
    ),
  );
  return new Response(null, { status: 101, webSocket: client });
}

/**
 * One Durable Object per room, with the WebSocket Hibernation API. The whole
 * room is one snapshot saved after every change; its next deadline (idle
 * close, a round clock running out, an unclaimed code) is the alarm, so a room survives hibernation,
 * eviction and deploys. Every rule lives in wire/engine.js and the game's
 * rules module; this class only carries frames.
 */
export class WireRoom extends DurableObject {
  engine = null;
  alarmAt = undefined;
  rate = new WeakMap();

  constructor(ctx, env) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => {
      const snap = await ctx.storage.get('room');
      if (snap && GAMES[snap.game]) this.engine = this.make(snap);
      this.alarmAt = await ctx.storage.getAlarm();
    });
  }

  make(snap) {
    return new RoomEngine(snap, { rules: GAMES[snap.game], rng: cryptoRng, now: () => Date.now() });
  }

  sockets() {
    return this.ctx.getWebSockets().filter((ws) => ws.readyState === OPEN);
  }

  socketsOf(seatId) {
    return this.sockets().filter((ws) => ws.deserializeAttachment()?.seatId === seatId);
  }

  /** Send every seated socket its own view. */
  broadcast() {
    const e = this.engine;
    if (!e) return;
    for (const ws of this.sockets()) {
      const a = ws.deserializeAttachment();
      const i = a?.seatId ? e.seatOf(a.seatId) : -1;
      if (i < 0) continue;
      try {
        ws.send(JSON.stringify({ t: 'state', d: e.view(i) }));
      } catch {
        /* closing */
      }
    }
  }

  unjoinedDue() {
    const due = this.ctx
      .getWebSockets()
      .map((ws) => ws.deserializeAttachment())
      .filter((a) => a && a.seatId === null)
      .map((a) => (a.openedAt ?? 0) + UNJOINED_MS);
    return due.length ? Math.min(...due) : null;
  }

  /** Save the snapshot and keep exactly one alarm at the next deadline. */
  async save() {
    const e = this.engine;
    if (e?.isEmpty()) {
      await this.ctx.storage.delete('room');
      this.engine = null;
    } else if (e) {
      await this.ctx.storage.put('room', e.snapshot());
    }
    const times = [this.engine?.nextAlarm() ?? null, this.unjoinedDue()].filter((t) => t !== null);
    const next = times.length ? Math.min(...times) : null;
    if (next !== this.alarmAt) {
      if (next === null) await this.ctx.storage.deleteAlarm();
      else await this.ctx.storage.setAlarm(next);
      this.alarmAt = next;
    }
  }

  // ─── Requests from the Worker ───────────────────────────────────────────

  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === '/exists') return new Response(null, { status: this.engine && !this.engine.isEmpty() ? 200 : 404 });
    const code = url.searchParams.get('room') ?? '';
    if (url.pathname === '/claim') {
      if (this.engine && !this.engine.isEmpty()) return new Response(null, { status: 409 });
      // The game is not known yet: it is set by room:create.
      this.engine = this.make(emptyRoom(code, 'fronts'));
      const claimed = this.engine.claim();
      await this.save();
      return new Response(null, { status: claimed ? 200 : 409 });
    }
    if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') return new Response('Expected a WebSocket', { status: 426 });
    if (this.ctx.getWebSockets().length >= MAX_SOCKETS) return refuse('This room has too many connections. Try again in a moment.', (p) => this.ctx.waitUntil(p));
    const { 0: client, 1: server } = new WebSocketPair();
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ code, seatId: null, openedAt: Date.now() });
    await this.save();
    return new Response(null, { status: 101, webSocket: client });
  }

  // ─── Socket events ──────────────────────────────────────────────────────

  async webSocketMessage(ws, raw) {
    if (typeof raw !== 'string' || raw.length > MAX_FRAME_BYTES || !this.allow(ws)) return;
    let frame;
    try {
      frame = JSON.parse(raw);
    } catch {
      return;
    }
    if (!frame || typeof frame.t !== 'string') return;
    const att = ws.deserializeAttachment();
    const d = frame.d && typeof frame.d === 'object' ? frame.d : {};
    const reply = (body) => {
      if (typeof frame.a === 'number') ws.send(JSON.stringify({ t: 'ack', a: frame.a, d: body }));
    };
    const fail = (error) => reply({ ok: false, error });

    if (frame.t === 'ping') return reply({ ok: true });

    const game = typeof d.game === 'string' && GAME_IDS.includes(d.game) ? d.game : null;
    let e = this.engine;
    const me = att.seatId && e && e.seatOf(att.seatId) >= 0 ? att.seatId : null;

    if (frame.t === 'room:create' || frame.t === 'room:join' || frame.t === 'session:resume') {
      if (!game) return fail('Unknown game.');
      let r;
      if (frame.t === 'room:create') {
        if (!e || !e.snapshot().claimed) return fail('That room code is not free.');
        e.snapshot().game = game;
        e = this.engine = this.make(e.snapshot());
        r = e.create(cleanName(d.name) ?? 'Player 1', typeof d.variant === 'string' ? d.variant : null);
      } else if (!e || e.isEmpty()) {
        r = 'This room has closed.';
      } else if (e.snapshot().game !== game) {
        r = 'That code is for another game.';
      } else {
        if (frame.t === 'room:join') r = e.join(cleanName(d.name) ?? 'Player 2');
        else if (typeof d.key === 'string') r = e.resumeByKey(d.key);
        else r = e.resume(d.token, d.onlyIfAway === true);
      }
      if (typeof r === 'string') return fail(r);
      ws.serializeAttachment({ ...att, seatId: r.seat.id });
      reply({ ok: true, token: r.seat.token, code: e.snapshot().code });
      e.connected(r.seat.id, true);
    } else {
      if (!me) return fail('Not in a room.');
      e.touch();
      let err = null;
      switch (frame.t) {
        case 'room:house':
          err = (e.rules.houseOnServer ?? e.rules.hidden) ? e.addHouse(me, typeof d.level === 'string' ? d.level : null) : 'The house plays this game in your browser.';
          break;
        case 'room:unhouse':
          err = e.removeHouse(me);
          break;
        case 'room:start':
          err = e.start(me);
          break;
        case 'room:variant':
          err = e.setVariant(me, typeof d.variant === 'string' ? d.variant : null);
          break;
        case 'game:move':
          err = e.move(me, d.move);
          break;
        case 'game:clock':
          err = e.startClock(me);
          break;
        case 'game:rematch':
          err = e.rematch(me);
          break;
        case 'room:lobby':
          err = e.toLobby(me);
          break;
        case 'room:leave':
          e.leave(me);
          ws.serializeAttachment({ ...att, seatId: null });
          break;
        default:
          return;
      }
      reply(err ? { ok: false, error: err } : { ok: true });
      if (err) return;
    }
    this.broadcast();
    await this.save();
  }

  async webSocketClose(ws, code, reason) {
    try {
      ws.close(code === 1005 || code === 1006 ? 1000 : code, reason);
    } catch {
      /* already closed */
    }
    await this.closed(ws);
  }

  async webSocketError(ws) {
    await this.closed(ws);
  }

  async closed(ws) {
    const att = ws.deserializeAttachment();
    if (!att?.seatId || !this.engine) return;
    // Another tab of the same seat may still be open.
    if (this.socketsOf(att.seatId).some((s) => s !== ws)) return;
    this.engine.connected(att.seatId, false);
    this.broadcast();
    await this.save();
  }

  async alarm() {
    this.alarmAt = null;
    const now = Date.now();
    for (const ws of this.ctx.getWebSockets()) {
      const a = ws.deserializeAttachment();
      if (a && a.seatId === null && (a.openedAt ?? 0) + UNJOINED_MS <= now) ws.close(4408, 'No room joined.');
    }
    if (this.engine) {
      // A round clock ran out: the timeout move went in, so everyone sees the result.
      if (this.engine.alarm()) this.broadcast();
      if (this.engine.isEmpty()) for (const ws of this.sockets()) ws.close(4000, 'This room has closed.');
    }
    await this.save();
  }

  allow(ws) {
    const now = Date.now();
    const r = this.rate.get(ws) ?? { start: now, count: 0 };
    if (now - r.start > 1000) {
      r.start = now;
      r.count = 0;
    }
    r.count += 1;
    this.rate.set(ws, r);
    return r.count <= RATE_PER_SECOND;
  }
}
