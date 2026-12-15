import { ROOM_CODE_ALPHABET, ROOM_CODE_LENGTH, WS_PATH, GAME_IDS, cleanCode, isAllowedRoomCode } from '../../wire/protocol.js';
import { limiterFor } from './limiter.js';
import { readRelay, RELAY_HEADERS } from './relay.js';
import { usageRoute } from './meter.js';
import { refuse } from './room.js';

export { WireRoom } from './room.js';
export { Limiter } from './limiter.js';
export { RelayMeter } from './meter.js';

/**
 * The Wire's Worker is routed only at conradgelber.com/play/ws: the pages are
 * the Pages site. Sockets are /play/ws?room=CODE, or /play/ws?create=1 to be
 * issued a fresh code. Room flow, codes and rate limits follow Pool's Worker
 * (and so Cambio's). Players on play.conradgelber.com arrive through its relay
 * (see relay.js).
 *
 * Nothing secret belongs in this folder: Pages serves the repo as it is.
 */

const BASE_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains',
};
const plain = (status, body) =>
  new Response(body, { status, headers: { ...BASE_HEADERS, 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } });

function newCode() {
  const bytes = crypto.getRandomValues(new Uint32Array(ROOM_CODE_LENGTH));
  return [...bytes].map((b) => ROOM_CODE_ALPHABET[b % ROOM_CODE_ALPHABET.length]).join('');
}

/** Same-origin only (plus any dev origins): blocks other sites from opening sockets as a visitor. */
function originAllowed(request, url, env) {
  const origin = request.headers.get('Origin');
  if (!origin) return false;
  if (origin === url.origin) return true;
  return (env.EXTRA_ORIGINS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .includes(origin);
}

/** Local dev only: /play/<game>/<CODE> serves the game's page, as functions/play/[game]/[code].js does on Pages. */
function devAsset(request, env, url) {
  const m = url.pathname.match(/^\/play\/([a-z]+)\/([^/]+)\/?$/);
  if (m && GAME_IDS.includes(m[1]) && cleanCode(m[2]) === m[2]) {
    return env.ASSETS.fetch(new Request(new URL(`/play/${m[1]}/`, url), request));
  }
  return env.ASSETS.fetch(request);
}

export default {
  async fetch(request, env, ctx) {
    const later = (p) => ctx.waitUntil(p);
    const url = new URL(request.url);
    const usage = await usageRoute(request, env, url.pathname);
    if (usage) return usage;
    if (url.pathname !== WS_PATH) {
      if (env.ASSETS) return devAsset(request, env, url);
      return plain(404, 'Not found');
    }
    if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') return plain(426, 'Expected a WebSocket');
    const relay = await readRelay(request, env);
    if (relay === 'bad') return plain(403, 'Forbidden');
    // The relay has checked the page's origin itself.
    if (!relay && !originAllowed(request, url, env)) return plain(403, 'Forbidden');

    let code = cleanCode(url.searchParams.get('room'));
    if (url.searchParams.has('create')) {
      const limits = await limiterFor(request, env, relay);
      if (!(await limits.ok('create'))) return refuse('Too many new rooms from here. Wait a minute and try again.', later);
      await limits.hit('create');
      code = null;
      for (let i = 0; i < 20 && !code; i++) {
        const candidate = newCode();
        if (!isAllowedRoomCode(candidate)) continue;
        const stub = env.ROOMS.get(env.ROOMS.idFromName(candidate));
        const r = await stub.fetch(`https://room/claim?room=${candidate}`, { method: 'POST' });
        if (r.status === 200) code = candidate;
      }
      if (!code) return plain(503, 'No free room code. Try again.');
      await limits.enter(code);
    }
    if (!code) return plain(400, 'Missing room code');

    const room = env.ROOMS.get(env.ROOMS.idFromName(code));
    if (!url.searchParams.has('create')) {
      // Guessing codes: after a few sockets to codes with no room, this IP is
      // turned away for a minute, even from rooms that exist. Through the
      // relay a player reconnects every few minutes, so a room they were just
      // in is not a guess.
      const limits = await limiterFor(request, env, relay);
      if (!(await limits.knows(code)) && !(await limits.ok('miss'))) return refuse('Too many tries with room codes that do not exist. Wait a minute and try again.', later);
      const exists = (await room.fetch('https://room/exists')).status === 200;
      await (exists ? limits.enter(code) : limits.hit('miss'));
    }

    const forward = new URL(request.url);
    forward.searchParams.set('room', code);
    forward.searchParams.delete('create');
    const headers = new Headers(request.headers);
    for (const name of RELAY_HEADERS) headers.delete(name);
    return room.fetch(new Request(new Request(forward, request), { headers }));
  },
};
