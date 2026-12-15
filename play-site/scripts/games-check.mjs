// Plays a whole online match of each two-player game through the relay, with
// the pages' own connection code (wire/online.js), and renews both players'
// connections in the middle:
//   node scripts/games-check.mjs http://localhost:8799 [game ...]
import { readFileSync } from 'node:fs';
import { setTimeout as wait } from 'node:timers/promises';
import WebSocket from 'ws';
import { GAMES } from '../../wire/games/index.js';
import { useDictionary } from '../../wire/games/hunt.js';
import { Online } from '../../wire/online.js';

const site = new URL(process.argv[2] ?? 'http://localhost:8799');
const games = process.argv.length > 3 ? process.argv.slice(3) : Object.keys(GAMES);
useDictionary(readFileSync(new URL('../../wire/words.txt', import.meta.url), 'utf8'));

async function player(game, name, code) {
  const cookie = (await fetch(new URL('/api/player', site))).headers.get('set-cookie').split(';')[0];
  const p = { name, views: [], sockets: 0, tokens: new Map() };
  p.net = new Online({
    game, code, create: !code, myName: () => name,
    tokens: { own: (c) => p.tokens.get(c), shared: () => null, save: (c, t) => (t ? p.tokens.set(c, t) : p.tokens.delete(c)) },
    onState: (v) => { p.view = v; p.views.push(v); },
    onStatus: (s) => (p.status = s),
    onFatal: (m) => (p.fatal = m),
    page: Object.assign(new EventTarget(), { hidden: false }),
    location: site,
    fetch: async () => {},
    WebSocket: class extends WebSocket { constructor(url) { super(url, { origin: site.origin, headers: { cookie } }); p.sockets++; } },
  });
  const r = await Promise.race([p.net.ready, wait(15_000, { error: 'no answer' })]);
  if (p.fatal || r.error) throw new Error(`${name} could not connect: ${p.fatal ?? r.error}`);
  return p;
}
const sure = async (p, t, d) => { const r = await Promise.race([p.net.send(t, d), wait(10_000, { error: 'no answer' })]); if (!r.ok) throw new Error(`${p.name} ${t}: ${r.error}`); return r; };
async function until(check, what, ms = 10_000) { const end = Date.now() + ms; while (!check()) { if (Date.now() > end) throw new Error(`timed out: ${what}`); await wait(10); } }

async function renew(both) {
  const before = both.map((p) => p.net.link);
  await Promise.all(both.map((p) => p.net.renew()));
  await until(() => both.every((p, i) => p.net.link !== before[i] && !p.net.next), 'renewal');
}

async function match(game) {
  const rules = GAMES[game];
  const a = await player(game, 'Ana');
  const b = await player(game, 'Ben', a.net.code);
  const both = [a, b];
  try {
    await sure(b, 'room:join', { name: 'Ben' }).then((r) => r.token && b.tokens.set(a.net.code, r.token));
    await sure(a, 'room:start');
    await until(() => both.every((p) => p.view?.status === 'playing'), 'start');
    let note = '';
    let moves = 0;
    if (game === 'hunt') {
      await sure(a, 'game:clock');
      await until(() => a.view.match.grid && a.view.clock[0].left, 'clock');
      if (b.view.match.grid) throw new Error('the letters showed before the clock started');
      const left = a.view.clock[0].left;
      const at = Date.now();
      await wait(3_000);
      await renew(both);
      await sure(b, 'game:clock');
      await until(() => b.view.match.grid, 'second clock');
      const drift = Math.abs(a.view.clock[0].left - (left - (Date.now() - at)));
      if (drift > 1_000) throw new Error(`the clock moved by ${drift} ms over a renewal`);
      note = `, clock kept within ${Math.round(drift)} ms`;
    }
    while (both[0].view.status === 'playing') {
      if (moves === 4 && game !== 'hunt') await renew(both);
      const from = Math.max(...both.map((p) => p.view.seq));
      let sent = 0;
      for (const seat of both[0].view.toMove) {
        const { view } = both[seat];
        if (view.submitted[seat]) continue;
        const move = rules.bot(view.match, seat, Math.random, null, 'easy');
        await sure(both[seat], 'game:move', { move });
        moves++;
        sent++;
        await wait(70); // a room drops messages past 20 a second
      }
      await until(() => both.every((p) => p.view.seq >= from + sent), 'both to see the move');
      if (game === 'sea' && a.view.status === 'playing' && a.view.match.fleets[1]?.some((ship, k) => ship && !a.view.match.sunk[1][k])) throw new Error('a hidden ship showed');
    }
    if (JSON.stringify(a.view.result) !== JSON.stringify(b.view.result) || !a.view.result) throw new Error('the two players saw different results');
    if (both.some((p) => p.sockets !== 2)) throw new Error(`sockets opened: ${both.map((p) => p.sockets)}`);
    if (both.some((p) => p.views.some((v) => v.status === 'playing' && v.seats.some((s) => !s.connected)))) throw new Error('a player looked gone during the renewal');
    const { winner } = a.view.result;
    if (game === 'hunt') note += `, ${a.view.match.lists.map((l) => (l ? l.split(' ').length : 0)).join(' and ')} words`;
    console.log(`PASS  ${rules.title}: ${moves} moves, ${winner === null ? 'a draw' : `${both[winner].name} won`}, both renewed unseen${note}`);
  } finally {
    for (const p of both) { await Promise.race([p.net.send('room:leave'), wait(1_000)]); p.net.close(); }
  }
}

let failed = 0;
for (const game of games) await match(game).catch((e) => { failed++; console.log(`FAIL  ${GAMES[game]?.title ?? game}: ${e.message}`); });
console.log(failed ? `${failed} failed` : `All ${games.length} passed`);
process.exit(failed ? 1 : 0);
