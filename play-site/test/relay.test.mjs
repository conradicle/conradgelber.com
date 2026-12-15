import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import net from 'node:net';
import { once } from 'node:events';
import { setTimeout as pause } from 'node:timers/promises';
import WebSocket, { WebSocketServer } from 'ws';
import { createRelay } from '../lib/relay.js';
import { newPlayerCookie, readPlayer } from '../lib/player.js';
import { ADDRESS_LIMIT, LIMIT_REACHED, PLAYER_LIMIT, SWITCHED_OFF } from '../lib/meter.js';

const ENV = { RELAY_SECRET: 'relay-secret', PLAYER_SECRET: 'player-secret' };

/** A stand-in for the Worker, and the relay in front of it. */
async function setup(t, { env = {}, timings, allowed = () => true, player = () => ({ allowed: true, leftMin: 100 }), hold = null } = {}) {
  const up = { sockets: [], requests: [], got: [], usage: 0, players: [] };
  const upstream = http.createServer(async (req, res) => {
    if (req.url === '/play/ws/usage/player') {
      let body = '';
      for await (const part of req) body += part;
      up.players.push(JSON.parse(body));
      const say = player(up.players.length);
      if (say === 'hang') return;
      res.writeHead(typeof say === 'number' ? say : 200, { 'content-type': 'application/json' });
      return res.end(JSON.stringify(say));
    }
    up.usage++;
    const say = allowed(up.usage);
    if (say === 'hang') return;
    res.writeHead(typeof say === 'number' ? say : 200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ allowed: say }));
  });
  const wss = new WebSocketServer({ noServer: true });
  upstream.on('upgrade', async (req, socket, head) => {
    up.requests.push(req);
    if (hold) await hold;
    if (up.refuse) return socket.end(`HTTP/1.1 ${up.refuse} No\r\nConnection: close\r\n\r\n`);
    wss.handleUpgrade(req, socket, head, (ws) => {
      up.sockets.push(ws);
      ws.on('message', (d) => { up.got.push(String(d)); if (String(d) === 'echo') ws.send('echoed'); });
      ws.on('close', (code) => (ws.closedWith = code));
    });
  });
  await once(upstream.listen(0, '127.0.0.1'), 'listening');
  const relay = createRelay({ env: { ...ENV, RELAY_UPSTREAM: `http://127.0.0.1:${upstream.address().port}`, ...env }, timings, log: () => {} });
  await once(relay.listen(0, '127.0.0.1'), 'listening');
  const host = `127.0.0.1:${relay.address().port}`;
  t.after(() => { for (const s of [relay, upstream]) { s.closeAllConnections(); s.close(); } for (const ws of wss.clients) ws.terminate(); });
  const cookie = newPlayerCookie(ENV.PLAYER_SECRET).split(';')[0];
  const open = (path = '/play/ws?room=K7Q2', { origin = `http://${host}`, headers = {} } = {}) => {
    const ws = new WebSocket(`ws://${host}${path}`, { origin, headers: { cookie, ...headers } });
    ws.frames = [];
    ws.on('message', (d) => ws.frames.push(String(d)));
    ws.on('error', () => {});
    ws.refused = new Promise((r) => ws.on('unexpected-response', (_, res) => r(res.statusCode)));
    ws.ended = new Promise((r) => ws.on('close', (code, reason) => r({ code, reason: String(reason) })));
    return ws;
  };
  return { up, host, cookie, open, relay };
}
const until = async (check, ms = 2000) => { const end = Date.now() + ms; while (!check()) { if (Date.now() > end) throw new Error('timed out waiting'); await pause(5); } };

test('frames pass both ways, after a first frame with the renewal times', async (t) => {
  const { up, open } = await setup(t);
  const ws = open();
  await once(ws, 'open');
  ws.send('echo');
  await until(() => ws.frames.includes('echoed'));
  assert.deepEqual(JSON.parse(ws.frames[0]), { t: 'relay', d: { renewMs: 270000, hiddenMs: 60000, idleMs: 600000 } });
  assert.equal(up.requests[0].url, '/play/ws?room=K7Q2');
  ws.close();
  await until(() => up.sockets[0].closedWith);
});

test('only the known query is passed on, whichever form Vercel gives the path in', async (t) => {
  const { up, open } = await setup(t);
  await once(open('/api/relay?up=wire&room=K7Q2&evil=1'), 'open');
  await once(open('/play/ws?create=1&up=wire'), 'open');
  await until(() => up.requests.length === 2);
  assert.deepEqual(up.requests.map((r) => r.url).sort(), ['/play/ws?create=1', '/play/ws?room=K7Q2']);
});

test('Pool goes to its own Worker path, and its tab may stay hidden for two minutes', async (t) => {
  const { up, open } = await setup(t);
  for (const path of ['/pool/ws?room=KSJGZZ', '/api/relay?up=pool&create=1']) {
    const ws = open(path);
    await until(() => ws.frames.length === 1);
    assert.deepEqual(JSON.parse(ws.frames[0]).d, { renewMs: 270000, hiddenMs: 120000, idleMs: 600000 });
  }
  assert.deepEqual(up.requests.map((r) => r.url), ['/pool/ws?room=KSJGZZ', '/pool/ws?create=1']);
  assert.equal(up.players.length, 2, 'the same daily limit counts');
});

const SEAT = 'm_abcdefghijkl';

test("Cambio and Poker get the seat and that seat's cookie, and nothing else the browser sent", async (t) => {
  for (const game of ['cambio', 'poker']) {
    const { up, open, cookie } = await setup(t);
    const ws = open(`/api/relay?up=${game}&room=QHRTSK&seat=${SEAT}&create=1`, { headers: { cookie: `${cookie}; ${game}_m_zzzzzzzzzzzz=other; ${game}_${SEAT}=mine; _ga=1` } });
    await once(ws, 'open');
    await until(() => ws.frames.length);
    assert.equal(up.requests[0].url, `/${game}/ws?room=QHRTSK&seat=${SEAT}`);
    assert.equal(up.requests[0].headers.cookie, `${game}_${SEAT}=mine`);
    assert.equal(JSON.parse(ws.frames[0]).d.hiddenMs, 300000);
  }
});

test('the other games never pass a cookie on, and a made-up seat stops here', async (t) => {
  const { up, open } = await setup(t);
  await once(open(`/play/ws?room=K7Q2&seat=${SEAT}`), 'open');
  await once(open('/cambio/ws?room=QHRTSK&seat=m_%0d%0aevil'), 'open');
  await until(() => up.requests.length === 2);
  assert.deepEqual(up.requests.map((r) => r.url).sort(), ['/cambio/ws?room=QHRTSK', '/play/ws?room=K7Q2']);
  for (const r of up.requests) assert.equal(r.headers.cookie, undefined);
});

test('a seat the game will not give back closes with 4403, and any other trouble with 1011', async (t) => {
  const { up, open } = await setup(t);
  up.refuse = 403;
  assert.deepEqual(await open(`/cambio/ws?room=QHRTSK&seat=${SEAT}`).ended, { code: 4403, reason: 'That seat is gone.' });
  assert.equal((await open('/play/ws?room=K7Q2').ended).code, 1011);
  up.refuse = 503;
  assert.equal((await open(`/poker/ws?room=QHRTSK&seat=${SEAT}`).ended).code, 1011);
});

test('frames sent before the Worker answers arrive in order', async (t) => {
  let release;
  const { up, open } = await setup(t, { hold: new Promise((r) => (release = r)) });
  const ws = open();
  await once(ws, 'open');
  for (let i = 0; i < 8; i++) ws.send(`f${i}`);
  await pause(50);
  release();
  await until(() => up.got.length === 8);
  assert.deepEqual(up.got, ['f0', 'f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7']);
});

test('too many waiting frames, or one too large, closes the socket', async (t) => {
  const { open } = await setup(t, { hold: new Promise(() => {}) });
  const many = open();
  await once(many, 'open');
  for (let i = 0; i < 9; i++) many.send('x');
  assert.equal((await many.ended).code, 1008);
  const big = open();
  await once(big, 'open');
  big.send('x'.repeat(4097));
  assert.equal((await big.ended).code, 1009);
});

test('the Worker hears who the player is from the relay alone', async (t) => {
  const { up, open, cookie } = await setup(t);
  await once(open('/play/ws?room=K7Q2', { headers: { 'x-relay-secret': 'mine', 'x-relay-player': 'mine', 'x-relay-ip': 'mine', 'x-vercel-forwarded-for': '203.0.113.7' } }), 'open');
  await until(() => up.requests.length === 1);
  const h = up.requests[0].headers;
  assert.equal(h['x-relay-secret'], 'relay-secret');
  assert.equal(h['x-relay-player'], readPlayer(cookie, ENV.PLAYER_SECRET));
  assert.equal(h['x-relay-ip'], '203.0.113.7');
  assert.equal(h.cookie, undefined);
});

test('another site, or an unknown path, is refused before anything opens', async (t) => {
  const { up, open, host } = await setup(t);
  for (const origin of ['https://example.com', undefined, 'null', `http://${host}.evil.test`]) {
    const ws = new WebSocket(`ws://${host}/play/ws?room=K7Q2`, origin === undefined ? {} : { origin });
    ws.on('error', () => {});
    const [, res] = await once(ws, 'unexpected-response');
    assert.equal(res.statusCode, 403, String(origin));
  }
  assert.equal(await open('/api/relay?up=other').refused, 404);
  assert.equal(await open('/api/relay?up=constructor').refused, 404);
  assert.equal(up.requests.length, 0);
  assert.equal(up.usage, 0);
  assert.equal((await fetch(`http://${host}/play/ws`)).status, 426);
});

test('no valid player cookie closes with 4401', async (t) => {
  const { up, open, cookie } = await setup(t);
  for (const bad of ['', `${cookie}x`]) assert.equal((await open(undefined, { headers: { cookie: bad } }).ended).code, 4401);
  assert.equal(up.requests.length, 0);
  await pause(50);
  assert.equal(up.usage, 0, 'and uses nothing up');
});

test("the Worker's close codes and reasons reach the browser", async (t) => {
  const { up, open } = await setup(t);
  for (const [code, reason] of [[4000, 'This room has closed.'], [4408, 'No room joined.'], [4429, 'Too many tries.']]) {
    const ws = open();
    await once(ws, 'open');
    await until(() => up.sockets.length === 1);
    up.sockets.pop().close(code, reason);
    assert.deepEqual(await ws.ended, { code, reason });
  }
});

test('losing the Worker, or being refused by it, closes with 1011', async (t) => {
  const { up, open } = await setup(t);
  const ws = open();
  await once(ws, 'open');
  await until(() => up.sockets.length === 1);
  up.sockets[0].terminate();
  assert.equal((await ws.ended).code, 1011);
  up.refuse = 403;
  assert.equal((await open().ended).code, 1011);
});

test('the relay ends a socket itself before Vercel would', async (t) => {
  const { up, open } = await setup(t, { timings: { maxMs: 80 } });
  const ws = open();
  assert.equal((await ws.ended).code, 1012);
  await until(() => up.sockets[0].closedWith);
});

test('a browser that has gone silent is dropped', async (t) => {
  const { up, open } = await setup(t, { timings: { pingMs: 40 } });
  const ws = open();
  await once(ws, 'open');
  await until(() => up.sockets.length === 1);
  await pause(150);
  assert.equal(ws.readyState, 1, 'a live browser answers and stays');
  ws._socket.pause();
  await until(() => up.sockets[0].closedWith);
});

test('at the cap, new sockets close with the limit message', async (t) => {
  const { up, open } = await setup(t, { allowed: () => false });
  assert.deepEqual(await open().ended, { code: 4429, reason: LIMIT_REACHED });
  assert.equal(up.requests.length, 0);
});

test('with no readable count, or a missing secret, nothing gets through', async (t) => {
  for (const options of [{ allowed: () => 503 }, { allowed: () => 'yes' }, { env: { RELAY_SECRET: '' } }, { env: { PLAYER_SECRET: undefined } }, { env: { RELAY_UPSTREAM: 'http://127.0.0.1:1' } }]) {
    await t.test(JSON.stringify(options) + (options.allowed ?? ''), async (t) => {
      const { up, open } = await setup(t, options);
      assert.deepEqual(await open().ended, { code: 4429, reason: SWITCHED_OFF });
      assert.equal(up.requests.length, 0);
    });
  }
});

test('reaching the cap closes every open socket', async (t) => {
  const { up, open } = await setup(t, { allowed: (n) => n === 1, timings: { minuteMs: 300, leadMs: 100 } });
  const all = [open(), open(), open()];
  await Promise.all(all.map((ws) => once(ws, 'open')));
  for (const ws of all) assert.deepEqual(await ws.ended, { code: 4429, reason: LIMIT_REACHED });
  await until(() => up.sockets.every((s) => s.closedWith));
});

test('a browser that ignores the shutoff is cut off', async (t) => {
  const { up, open, relay } = await setup(t, { allowed: (n) => n === 1, timings: { minuteMs: 300, leadMs: 100 } });
  const ws = open();
  await once(ws, 'open');
  await until(() => up.sockets.length === 1);
  ws._socket.pause(); // never sees the close frame, so never answers it
  await until(() => up.sockets[0].closedWith, 3000);
  const left = await new Promise((r) => relay.getConnections((_, n) => r(n)));
  assert.ok(left <= 1, `${left} connections left`);
});

/** A client that asks for a socket by hand, reads, and never hangs up. `gone` says how long until the relay did. */
function clinger(host, { path = '/play/ws?room=K7Q2', origin = `http://${host}`, cookie = '' } = {}) {
  const [hostname, port] = host.split(':');
  const socket = net.connect({ host: hostname, port, allowHalfOpen: true });
  const from = Date.now();
  let text = '';
  socket.on('error', () => {});
  socket.on('data', (d) => (text += d.toString('latin1')));
  socket.write(`GET ${path} HTTP/1.1\r\nHost: ${host}\r\nOrigin: ${origin}\r\nCookie: ${cookie}\r\nConnection: Upgrade\r\nUpgrade: websocket\r\nSec-WebSocket-Version: 13\r\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\n\r\n`);
  return { socket, from, text: () => text };
}

test('a refused client that will not hang up is cut off at once', async (t) => {
  for (const [name, options, setting, says] of [
    ['unknown path', { path: '/nope' }, {}, /^HTTP\/1\.1 404/],
    ['another site', { origin: 'https://example.com' }, {}, /^HTTP\/1\.1 403/],
    ['no player ID', {}, {}, /No player ID/],
    ['at the cap', { cookie: true }, { allowed: () => false }, /reached its limit/],
    ['switched off', { cookie: true }, { env: { RELAY_SECRET: '' } }, /switched off/],
  ]) {
    await t.test(name, async (t) => {
      const { host, cookie, relay } = await setup(t, setting);
      const held = [];
      relay.on('connection', (s) => held.push(s));
      // Twice, as the first one at the cap is the one that asks.
      for (let i = 0; i < 2; i++) {
        const c = clinger(host, { ...options, cookie: options.cookie ? cookie : '' });
        t.after(() => c.socket.destroy());
        await until(() => held.length === i + 1 && held[i].destroyed, 5000);
        assert.ok(Date.now() - c.from < 400, `held for ${Date.now() - c.from} ms`);
        await until(() => says.test(c.text()));
      }
    });
  }
});

test('a flood of refusals stops being opened at all, and players still get in', async (t) => {
  const { host, open } = await setup(t);
  const codes = [];
  for (let i = 0; i < 70; i++) {
    const ws = open(undefined, { headers: { cookie: '' } });
    codes.push(await Promise.race([ws.refused, ws.ended.then((r) => r.code)]));
  }
  assert.deepEqual([...new Set(codes.slice(0, 60))], [4401]);
  assert.deepEqual([...new Set(codes.slice(60))], [429]);
  await once(open(), 'open');
  assert.ok(host);
});

test('the close messages fit in a close frame', () => {
  for (const reason of [LIMIT_REACHED, SWITCHED_OFF]) assert.ok(Buffer.byteLength(reason) <= 123);
  assert.equal(LIMIT_REACHED, 'Online play has reached its limit for now. Games on one device still work.');
  assert.equal(SWITCHED_OFF, 'Online play is switched off right now. Games on one device still work.');
});

test('each socket asks about its own player first, and says who they are', async (t) => {
  const { up, open, cookie } = await setup(t);
  await once(open(), 'open');
  await until(() => up.requests.length === 1);
  assert.deepEqual(up.players, [{ player: readPlayer(cookie, ENV.PLAYER_SECRET), ip: '127.0.0.1' }]);
});

test('a player past their day is told so, and pays for no memory', async (t) => {
  const { up, open } = await setup(t, { player: () => ({ allowed: false, why: 'player' }) });
  assert.deepEqual(await open().ended, { code: 4429, reason: PLAYER_LIMIT });
  assert.equal(up.usage, 0);
  assert.equal(up.requests.length, 0);
  // Knocking again is refused without asking.
  assert.deepEqual(await open().ended, { code: 4429, reason: PLAYER_LIMIT });
  assert.equal(up.players.length, 1);
});

test('an address past its day is told so', async (t) => {
  const { open } = await setup(t, { player: () => ({ allowed: false, why: 'address' }) });
  assert.deepEqual(await open().ended, { code: 4429, reason: ADDRESS_LIMIT });
});

test('one player past their day does not stop another', async (t) => {
  const { up, open } = await setup(t, { player: (n) => (n === 1 ? { allowed: false, why: 'player' } : { allowed: true }) });
  await open().ended;
  const other = newPlayerCookie(ENV.PLAYER_SECRET).split(';')[0];
  const ws = open(undefined, { headers: { cookie: other } });
  await once(ws, 'open');
  await until(() => up.sockets.length === 1);
});

test('no clear answer about a player keeps them out', async (t) => {
  for (const say of [500, 403, {}, { allowed: 'yes' }, null]) {
    const { up, open } = await setup(t, { player: () => say });
    assert.deepEqual(await open().ended, { code: 4429, reason: SWITCHED_OFF });
    assert.equal(up.requests.length, 0);
    assert.equal(up.players.length, 2, 'an error gets one more try');
  }
});

test('close reasons fit in a close frame', () => {
  for (const reason of [LIMIT_REACHED, SWITCHED_OFF, PLAYER_LIMIT, ADDRESS_LIMIT]) assert.ok(Buffer.byteLength(reason) <= 123, reason);
});
