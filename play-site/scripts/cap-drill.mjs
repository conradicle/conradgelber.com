// Proves the relay shuts itself off at its cap, then puts the cap back.
//   node scripts/cap-drill.mjs                          the local copy (scripts/dev.mjs)
//   DRILL_SECRET=... node scripts/cap-drill.mjs https://<the play site>
// It lowers the day's cap for a few minutes, so online play on that site stops
// meanwhile. The drill key can only lower the cap, the restore runs whatever
// happens, and a lowered cap ends by itself.
import { readFileSync } from 'node:fs';
import { setTimeout as wait } from 'node:timers/promises';
import WebSocket from 'ws';
import { LIMIT_REACHED } from '../lib/meter.js';

const site = new URL(process.argv[2] ?? 'http://localhost:8799');
const local = site.hostname === 'localhost';
const counter = `${process.argv[3] ?? (local ? 'http://localhost:8798' : 'https://conradgelber.com')}/play/ws/usage/drill`;
const key = process.env.DRILL_SECRET ?? (local && JSON.parse(readFileSync(new URL('../.dev-secrets.json', import.meta.url), 'utf8')).DRILL_SECRET);
if (!key) throw new Error('DRILL_SECRET is not set');

let failed = 0;
function say(pass, text) {
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${text}`);
  if (!pass) failed++;
  return pass;
}

async function count(body) {
  const res = await fetch(counter, { method: body ? 'POST' : 'GET', headers: { 'x-drill-secret': key, 'user-agent': 'play-relay' }, body: body && JSON.stringify(body) });
  if (!res.ok) throw new Error(`The usage count answered ${res.status}`);
  return res.json();
}

const cookie = (await fetch(new URL('/api/player', site))).headers.get('set-cookie')?.split(';')[0] ?? '';

/** A player opening a room: { in: true } once it has one, else how it was closed. */
function connect() {
  const ws = new WebSocket(new URL('/play/ws?create=1', site).href.replace(/^http/, 'ws'), { origin: site.origin, headers: { cookie } });
  const closed = new Promise((r) => ws.on('close', (code, reason) => r({ code, reason: String(reason) })));
  ws.on('error', () => {});
  ws.on('open', () => ws.send(JSON.stringify({ t: 'room:create', a: 1, d: { game: 'stack', name: 'Drill' } })));
  const seated = new Promise((r) => ws.on('message', (d) => JSON.parse(d).d?.token && r({ in: true })));
  return { ws, closed, first: Promise.race([seated, closed, wait(15_000, { code: 'no answer', reason: '' })]) };
}
const how = (r) => (r.in ? 'got in' : `closed with ${r.code}${r.reason ? `, "${r.reason}"` : ''}`);
const atLimit = (r) => r.code === 4429 && r.reason === LIMIT_REACHED;

const before = await count();
console.log(`Cap ${before.capDayGbh} GB-hours a day, ${before.capMonthGbh} in any 31 days. Used today ${before.dayGbh}, last 31 days ${before.monthGbh}.`);
const restore = () => count({ restore: true });
process.on('SIGINT', () => restore().finally(() => process.exit(1)));

try {
  const playing = connect();
  const start = await playing.first;
  if (say(start.in, `With the normal cap, a player connects and opens a room (${how(start)})`)) {
    const lowered = await count({ dayGbh: 0.01, seconds: 600 });
    const from = Date.now();
    console.log(`      Daily cap lowered to ${lowered.capDayGbh} GB-hours. Waiting for the relay to notice.`);
    const end = await Promise.race([playing.closed, wait(90_000, { code: 'nothing: still open after 90 s', reason: '' })]);
    say(atLimit(end), `The relay shut the running game off after ${Math.round((Date.now() - from) / 1000)} s (${how(end)})`);
    const late = connect();
    const refused = await late.first;
    say(atLimit(refused), `A new player is turned away while the cap is low (${how(refused)})`);
    late.ws.terminate();
  }
  playing.ws.terminate();
} catch (e) {
  say(false, e.message);
} finally {
  const after = await restore().catch((e) => ({ error: e.message }));
  say(after.capDayGbh === before.capDayGbh && after.capMonthGbh === before.capMonthGbh, after.error ?? `The cap is back to ${after.capDayGbh} a day and ${after.capMonthGbh} in any 31 days`);
}

if (!failed) {
  const from = Date.now();
  let again;
  do {
    await wait(5_000);
    const next = connect();
    again = await next.first;
    next.ws.terminate();
  } while (!again.in && Date.now() - from < 100_000);
  say(again.in, `Online play came back by itself after ${Math.round((Date.now() - from) / 1000)} s (${how(again)})`);
}
console.log(failed ? `${failed} FAILED` : 'All five passed');
process.exit(failed ? 1 : 0);
