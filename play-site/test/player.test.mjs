import test from 'node:test';
import assert from 'node:assert/strict';
import { newPlayerCookie, readPlayer } from '../lib/player.js';
import { handlePlayer } from '../api/player.js';

const SECRET = 'player-secret';
const value = (setCookie) => setCookie.split(';')[0];

test('a new player ID is random, signed and reads back', () => {
  const a = newPlayerCookie(SECRET);
  const id = readPlayer(`other=1; ${value(a)}; more=2`, SECRET);
  assert.match(id, /^[A-Za-z0-9_-]{22}$/);
  assert.notEqual(id, readPlayer(value(newPlayerCookie(SECRET)), SECRET));
  for (const part of ['__Host-player=', 'Path=/', 'HttpOnly', 'Secure', 'SameSite=Lax', 'Max-Age=15552000']) assert.ok(a.includes(part), part);
});

test('an altered, unsigned or foreign ID is not accepted', () => {
  const good = value(newPlayerCookie(SECRET));
  const [id, sig] = good.slice('__Host-player='.length).split('.');
  const other = value(newPlayerCookie(SECRET)).slice('__Host-player='.length).split('.')[0];
  for (const bad of [undefined, '', `__Host-player=${id}`, `__Host-player=${id}.`, `__Host-player=${other}.${sig}`, `__Host-player=${id}.${sig.slice(1)}`, `player=${id}.${sig}`, value(newPlayerCookie('another-secret'))]) {
    assert.equal(readPlayer(bad, SECRET), null, String(bad));
  }
  assert.equal(readPlayer(good, ''), null);
  assert.equal(readPlayer(good, undefined), null);
});

test('/api/player hands out an ID once and keeps a good one', () => {
  const ask = (headers, method = 'GET', env = { PLAYER_SECRET: SECRET }) => {
    const out = { headers: {} };
    handlePlayer({ method, headers }, { setHeader: (k, v) => (out.headers[k.toLowerCase()] = v), writeHead: (s) => (out.status = s), end: () => {} }, env);
    return out;
  };
  const first = ask({});
  assert.equal(first.status, 204);
  assert.equal(first.headers['cache-control'], 'no-store');
  assert.ok(readPlayer(value(first.headers['set-cookie']), SECRET));
  assert.equal(ask({ cookie: value(first.headers['set-cookie']) }).headers['set-cookie'], undefined);
  assert.equal(ask({}, 'POST').status, 405);
  assert.equal(ask({}, 'GET', {}).status, 503);
});
