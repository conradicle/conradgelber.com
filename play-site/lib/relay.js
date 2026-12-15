// The WebSocket relay: takes a game page's socket, opens a matching one to the
// game's Cloudflare Worker, and passes frames both ways untouched. The rules,
// rooms and seats all stay on the Worker. Vercel bills an instance for as long
// as any socket is open on it, so lib/meter.js decides whether one may be.
import { randomUUID } from 'node:crypto';
import http from 'node:http';
import WebSocket, { WebSocketServer } from 'ws';
import { createMeter, createPlayerCheck, SWITCHED_OFF } from './meter.js';
import { readPlayer } from './player.js';

/**
 * The games served here: each one's socket path, the same here and on the main
 * site, and any timings of its own. `seat`: the game knows a player by a
 * cookie named for the game and the seat, which is passed on.
 */
const UPSTREAMS = {
  wire: { path: '/play/ws' },
  pool: { path: '/pool/ws', hiddenMs: 120_000 },
  cambio: { path: '/cambio/ws', hiddenMs: 300_000, seat: 'cambio' },
  poker: { path: '/poker/ws', hiddenMs: 300_000, seat: 'poker' },
};
const SEAT = /^m_[a-z0-9]{12}$/;
const MAX_FRAME = 4096;
const MAX_WAITING = 8;
/** A refused socket stays this long, so its close frame gets out. Nothing has paid for that time. */
const REFUSED_MS = 100;
/** Past this many refusals in a minute, the next ones are not opened at all. */
const MAX_REFUSED = 60;
const TIMINGS = {
  renewMs: 270_000, // the page opens its next socket
  hiddenMs: 60_000, // the page closes its socket when its tab is hidden this long
  idleMs: 600_000, // and when nothing has happened for this long
  tapMs: 1_200_000, // or this long without a tap or key here, even if bots or the others play on
  maxMs: 290_000, // the relay ends a socket itself, before Vercel's 300 s limit ends the function
  pingMs: 25_000,
};

/** Which game a request is for. Vercel may show the function the page's path or the rewritten one. */
function upstream(url) {
  const known = Object.values(UPSTREAMS).find(({ path }) => path === url.pathname);
  if (known) return known;
  const up = url.searchParams.get('up');
  return url.pathname === '/api/relay' && Object.hasOwn(UPSTREAMS, up) ? UPSTREAMS[up] : null;
}

/** Only a page on this same host may open a socket, so other sites cannot do it as a visitor. */
function sameOrigin(req) {
  try {
    return new URL(req.headers.origin).host === req.headers.host;
  } catch {
    return false;
  }
}

function address(req) {
  const given = req.headers['x-vercel-forwarded-for'] ?? req.headers['x-real-ip'] ?? req.socket.remoteAddress ?? '';
  return given.split(',')[0].trim().replace(/^::ffff:/, '');
}

/** A code that may be sent in a close frame. 1005 and 1006 only describe how a socket ended. */
const closeCode = (code, lost) => (code === 1005 ? 1000 : code === 1006 || code === 1015 ? lost : code);

/** Close, and do not wait long for the other side to agree: an open socket costs memory. */
function end(socket, code, reason, waitMs = 1_000) {
  socket.close(code, reason);
  setTimeout(() => socket.terminate(), waitMs).unref();
}

/** hosts: on this computer, where each game's Worker has its own port: { '/pool/ws': 'http://localhost:8797' }. */
export function createRelay({ env = process.env, timings = {}, hosts = {}, log = console.log } = {}) {
  const t = { ...TIMINGS, ...timings };
  const base = env.RELAY_UPSTREAM || 'https://conradgelber.com';
  const ready = Boolean(env.RELAY_SECRET && env.PLAYER_SECRET);
  const server = http.createServer((req, res) => {
    res.writeHead(426, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' });
    res.end('Expected a WebSocket');
  });
  const wss = new WebSocketServer({ noServer: true, maxPayload: MAX_FRAME });
  const meter = createMeter({
    url: `${base}/play/ws/usage`,
    secret: env.RELAY_SECRET,
    instance: randomUUID(),
    log,
    minuteMs: timings.minuteMs,
    leadMs: timings.leadMs,
    onStop: (reason) => wss.clients.forEach((browser) => end(browser, 4429, reason)),
  });

  const players = createPlayerCheck({ url: `${base}/play/ws/usage/player`, secret: env.RELAY_SECRET, log });

  let refusals = [];
  function refuse(browser, code, reason) {
    refusals.push(Date.now());
    end(browser, code, reason, REFUSED_MS);
  }
  function flooded() {
    const since = Date.now() - 60_000;
    refusals = refusals.filter((at) => at > since);
    return refusals.length >= MAX_REFUSED;
  }

  server.on('upgrade', (req, socket, head) => {
    // Destroyed once sent: a client that never hangs up would hold the instance open.
    const deny = (status, text) => socket.end(`HTTP/1.1 ${status} ${text}\r\nConnection: close\r\nContent-Length: 0\r\n\r\n`, () => socket.destroy());
    socket.on('error', () => {});
    let url;
    try {
      url = new URL(req.url, 'http://relay');
    } catch {
      return deny(400, 'Bad Request');
    }
    const game = upstream(url);
    if (!game) return deny(404, 'Not Found');
    if (!sameOrigin(req)) return deny(403, 'Forbidden');
    // From here refusals open and then close, because a browser shows a page
    // the close code and reason but hides the status of a failed upgrade.
    const player = ready ? readPlayer(req.headers.cookie, env.PLAYER_SECRET) : null;
    const off = ready ? (meter.resting() ?? (player && players.refused(player))) : SWITCHED_OFF;
    if (off || !player) {
      if (flooded()) return deny(429, 'Too Many Requests');
      return wss.handleUpgrade(req, socket, head, (browser) => {
        browser.on('error', () => {});
        if (off) refuse(browser, 4429, off);
        else refuse(browser, 4401, 'No player ID');
      });
    }
    wss.handleUpgrade(req, socket, head, (browser) => carry(browser, req, url, game, player));
  });

  async function carry(browser, req, url, { path, ...own }, player) {
    let worker = null;
    let waiting = [];
    let counted = false;
    browser.on('error', () => {});
    browser.on('message', (data, binary) => {
      if (binary) return end(browser, 1003);
      if (worker?.readyState === WebSocket.OPEN) return worker.send(String(data));
      waiting.push(String(data));
      if (waiting.length > MAX_WAITING) end(browser, 1008, 'Too many messages at once.');
    });

    let alive = true;
    browser.on('pong', () => (alive = true));
    const ping = setInterval(() => {
      if (!alive) return browser.terminate();
      alive = false;
      browser.ping();
    }, t.pingMs);
    const last = setTimeout(() => end(browser, 1012, 'Reconnect'), t.maxMs);
    browser.on('close', (code) => {
      if (counted) meter.closed();
      clearInterval(ping);
      clearTimeout(last);
      waiting = [];
      if (worker?.readyState === WebSocket.CONNECTING) worker.terminate();
      else worker?.close(closeCode(code, 1001));
    });

    // First, because a yes from the meter pays for a minute.
    const spent = await players.check(player, address(req));
    if (spent) return refuse(browser, 4429, spent);
    if (browser.readyState !== WebSocket.OPEN) return;
    const { ok, reason } = await meter.allow();
    if (!ok) return refuse(browser, 4429, reason);
    if (browser.readyState !== WebSocket.OPEN) return;
    counted = true;
    meter.opened();

    const query = new URLSearchParams();
    const headers = { 'x-relay-secret': env.RELAY_SECRET, 'x-relay-player': player, 'x-relay-ip': address(req), 'user-agent': 'play-relay' };
    if (url.searchParams.has('create') && !own.seat) query.set('create', '1');
    else query.set('room', (url.searchParams.get('room') ?? '').slice(0, 16));
    const seat = url.searchParams.get('seat') ?? '';
    if (own.seat && SEAT.test(seat)) {
      query.set('seat', seat);
      const cookies = (req.headers.cookie ?? '').split(/;\s*/).filter((c) => c.startsWith(`${own.seat}_${seat}=`));
      if (cookies.length) headers.cookie = cookies.join('; ');
    }
    worker = new WebSocket(`${(hosts[path] ?? base).replace(/^http/, 'ws')}${path}?${query}`, {
      headers, // nothing from the browser's own request but that one cookie
      handshakeTimeout: 10_000,
      maxPayload: 256 * 1024,
    });
    let gone = false;
    worker.on('error', (e) => (gone = Boolean(own.seat) && e.message.endsWith(' 403'))); // always followed by close
    worker.on('open', () => {
      browser.send(JSON.stringify({ t: 'relay', d: { renewMs: t.renewMs, hiddenMs: timings.hiddenMs ?? own.hiddenMs ?? t.hiddenMs, idleMs: t.idleMs, tapMs: t.tapMs } }));
      for (const data of waiting) worker.send(data);
      waiting = [];
    });
    worker.on('message', (data) => {
      if (browser.readyState !== WebSocket.OPEN) return;
      // A browser this far behind is not reading: let it reconnect.
      if (browser.bufferedAmount > 1024 * 1024) return browser.terminate();
      browser.send(String(data));
    });
    worker.on('close', (code, reason) => (gone ? end(browser, 4403, 'That seat is gone.') : end(browser, closeCode(code, 1011), reason)));
  }

  return server;
}
