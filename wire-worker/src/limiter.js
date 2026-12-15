import { DurableObject } from 'cloudflare:workers';

/**
 * Per-IP counters, one Durable Object per IP, as in Cambio's Worker
 * (conradicle/cambio-game, packages/worker/src/limiter.ts). The object is
 * named by a SHA-256 of the IP, so the address itself is never a name or a
 * stored value, and the counts live only in memory. A relayed player's object
 * also stores, for an hour, the codes of the rooms that player was let into.
 * Separate objects hold a relayed player's or address's time played today.
 */

export const WINDOW_MS = 60_000;
/** Per minute: per IP on the main site, per player through the relay. */
export const LIMITS = {
  /** Sockets opened with a room code that has no room: a wrong code or a guess. */
  miss: 10,
  /** New rooms (?create=1). */
  create: 10,
  // Through the relay, per IP, behind the per-player limits. A whole school
  // can share one IP, and clearing cookies gets a player a new ID.
  missNet: 40,
  createNet: 40,
};

/** How long a relayed player can return to a room they were in, whatever others on their address do. */
const KNOWN_MS = 3_600_000;

/**
 * Time connected through the relay, per day. Vercel charges for a running
 * instance, so one person connected alone costs as much as a full room, and
 * the whole relay has five instance-hours a day (meter.js). An address has its
 * own limit because clearing cookies gets a player a new ID; everyone on it at
 * once counts as one stretch of time.
 */
export const DAY_MINUTES = { player: 120, address: 240 };
/** A socket through the relay lasts at most this long, so each one opened counts up to this much. */
const SOCKET_MS = 300_000;
/** Midnight in Miami, where the players are. */
const DAY = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' });

export class Limiter extends DurableObject {
  hits = new Map();

  /** GET /check?kind=K: 429 once the window is full. POST /hit?kind=K: count one. */
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === '/time') return this.time(request.method === 'POST');
    if (url.pathname === '/room') return this.room(url.searchParams.get('code'), request.method === 'POST');
    const kind = url.searchParams.get('kind');
    if (!(kind in LIMITS)) return new Response(null, { status: 400 });
    const now = Date.now();
    const recent = (this.hits.get(kind) ?? []).filter((t) => now - t < WINDOW_MS);
    if (url.pathname === '/hit') recent.push(now);
    this.hits.set(kind, recent);
    return new Response(null, { status: recent.length >= LIMITS[kind] ? 429 : 200 });
  }

  /** GET /room?code=C: 200 if this player was let into that room in the last hour. POST: they just were. */
  async room(code, enter) {
    const now = Date.now();
    const rooms = Object.fromEntries(Object.entries((await this.ctx.storage.get('rooms')) ?? {}).filter(([, at]) => now - at < KNOWN_MS));
    if (!enter) return new Response(null, { status: Object.hasOwn(rooms, code) ? 200 : 404 });
    rooms[code] = now;
    await this.ctx.storage.put('rooms', rooms);
    await this.ctx.storage.setAlarm(now + KNOWN_MS);
    return new Response(null, { status: 200 });
  }

  /**
   * GET /time: the ms counted today. POST: a socket is opening, count it.
   * Only time not already counted is added, so reloading a page costs nothing.
   */
  async time(opening) {
    const now = Date.now();
    const day = DAY.format(now);
    let t = await this.ctx.storage.get('time');
    if (t !== undefined && (typeof t?.day !== 'string' || !(t.spent >= 0) || !(t.until >= 0))) return new Response(null, { status: 503 });
    if (t?.day !== day) t = { day, spent: 0, until: t?.until ?? 0 };
    if (opening) {
      t.spent += Math.max(0, now + SOCKET_MS - Math.max(now, t.until));
      t.until = Math.max(t.until, now + SOCKET_MS);
      await this.ctx.storage.put('time', t);
      await this.ctx.storage.setAlarm(now + 86_400_000);
    }
    return Response.json({ spent: t.spent });
  }

  async alarm() {
    await this.ctx.storage.deleteAll();
  }
}

async function counter(env, key) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key));
  const name = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
  const stub = env.LIMITER.get(env.LIMITER.idFromName(name));
  return {
    ok: async (kind) => (await stub.fetch(`https://limit/check?kind=${kind}`)).status === 200,
    hit: (kind) => stub.fetch(`https://limit/hit?kind=${kind}`, { method: 'POST' }),
    knows: async (code) => (await stub.fetch(`https://limit/room?code=${code}`)).status === 200,
    enter: (code) => stub.fetch(`https://limit/room?code=${code}`, { method: 'POST' }),
    /** Minutes left of a day's limit. With `opening`, a socket's time is counted first. */
    minutesLeft: async (limit, opening = false) => {
      const res = await stub.fetch('https://limit/time', { method: opening ? 'POST' : 'GET' });
      if (res.status !== 200) throw new Error('The time played cannot be read');
      return limit - (await res.json()).spent / 60_000;
    },
  };
}

/** May this player open another socket today? Counts it if so; a refusal costs nothing. */
export async function playTime(env, { player, ip }) {
  const [own, address] = await Promise.all([counter(env, `relay-time-player:${player}`), counter(env, `relay-time-address:${ip}`)]);
  const [ownLeft, addressLeft] = await Promise.all([own.minutesLeft(DAY_MINUTES.player), address.minutesLeft(DAY_MINUTES.address)]);
  if (ownLeft <= 0) return { allowed: false, why: 'player' };
  if (addressLeft <= 0) return { allowed: false, why: 'address' };
  const [left] = await Promise.all([own.minutesLeft(DAY_MINUTES.player, true), address.minutesLeft(DAY_MINUTES.address, true)]);
  return { allowed: true, leftMin: Math.max(0, Math.round(left)) };
}

/**
 * The limiter for this request's IP, or for the player and IP the relay gave.
 * Local dev has no CF-Connecting-IP, so it shares one.
 */
export async function limiterFor(request, env, relay = null) {
  if (!relay) return { ...(await counter(env, `wire-limit:${request.headers.get('CF-Connecting-IP') ?? 'local'}`)), knows: async () => false, enter: async () => {} };
  const [player, net] = await Promise.all([counter(env, `wire-limit-player:${relay.player}`), counter(env, `wire-limit-net:${relay.ip}`)]);
  return {
    ok: async (kind) => (await Promise.all([player.ok(kind), net.ok(`${kind}Net`)])).every(Boolean),
    hit: (kind) => Promise.all([player.hit(kind), net.hit(`${kind}Net`)]),
    knows: player.knows,
    enter: player.enter,
  };
}
