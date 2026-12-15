import { DurableObject } from 'cloudflare:workers';

/**
 * Per-IP counters, one Durable Object per IP, as in Cambio's Worker
 * (conradicle/cambio-game, packages/worker/src/limiter.ts). The object is
 * named by a SHA-256 of the IP, so the address itself is never a name or a
 * stored value, and the counts live only in memory. A player who comes through
 * the relay has an object of their own, which also stores, for an hour, the
 * codes of the rooms they were let into (as in wire-worker/src/limiter.js).
 */

export const WINDOW_MS = 60_000;
/** Per minute: per IP on the main site, per player through the relay. */
export const LIMITS = {
  /** Sockets opened with a room code that has no room: a wrong code or a guess. */
  miss: 10,
  /** New rooms (?create=1). */
  create: 5,
  // Through the relay, per IP, behind the per-player limits. A whole school
  // can share one IP, and clearing cookies gets a player a new ID.
  missNet: 200,
  createNet: 200,
};

/** How long a relayed player can return to a room they were in, whatever others on their address do. */
const KNOWN_MS = 3_600_000;

export class Limiter extends DurableObject {
  hits = new Map();

  /** GET /check?kind=K: 429 once the window is full. POST /hit?kind=K: count one. */
  async fetch(request) {
    const url = new URL(request.url);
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
  };
}

/**
 * The limiter for this request's IP, or for the player and IP the relay gave.
 * Local dev has no CF-Connecting-IP, so it shares one.
 */
export async function limiterFor(request, env, relay = null) {
  if (!relay) return { ...(await counter(env, `pool-limit:${request.headers.get('CF-Connecting-IP') ?? 'local'}`)), knows: async () => false, enter: async () => {} };
  const [player, net] = await Promise.all([counter(env, `pool-limit-player:${relay.player}`), counter(env, `pool-limit-net:${relay.ip}`)]);
  return {
    ok: async (kind) => (await Promise.all([player.ok(kind), net.ok(`${kind}Net`)])).every(Boolean),
    hit: (kind) => Promise.all([player.hit(kind), net.hit(`${kind}Net`)]),
    knows: player.knows,
    enter: player.enter,
  };
}
