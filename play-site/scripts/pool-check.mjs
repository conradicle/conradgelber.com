// Plays a game of 8-ball online through the relay with the page's own
// connection code (play-src/src/pool/online.js). Both players' connections
// are renewed twice: while one is aiming, and while a shot is on the table.
//   node scripts/pool-check.mjs http://localhost:8799 [seconds of aiming first]
import { setTimeout as wait } from 'node:timers/promises';
import WebSocket from 'ws';
import { decide } from '../../play-src/src/pool/engine/ai.js';
import { seededRng } from '../../play-src/src/pool/engine/rng.js';

for (const name of ['sessionStorage', 'localStorage']) globalThis[name] = { getItem: () => null, setItem() {}, removeItem() {} };
const { Online } = await import('../../play-src/src/pool/online.js');
const site = new URL(process.argv[2] ?? 'http://localhost:8799');
const aiming = Number(process.argv[3] ?? 0);
const MAX_SHOTS = 80;
const rng = seededRng(Date.now() >>> 0);

async function player(name) {
  const cookie = (await fetch(new URL('/api/player', site))).headers.get('set-cookie').split(';')[0];
  const p = { name, sockets: 0, repeats: 0, aims: 0, trouble: [] };
  const seen = (g) => Object.assign(p, { seq: g.seq, state: g.state });
  p.online = new Online(
    {
      onRoom: (r) => r.players.length > 1 && r.players.some((x) => !x.connected) && p.trouble.push('a player looked gone'),
      onState: (g) => {
        if (g.waiting) p.trouble.push('the table froze');
        if (p.state) p.repeats++;
        p.me = g.me;
        if (g.seq !== p.seq) seen(g);
      },
      onShot() {},
      onResult: (r) => seen({ seq: r.seq + 1, state: r.state }),
      onAim: () => p.aims++,
      onError: (m) => p.trouble.push(m),
      onEnded: (m) => (p.ended = m),
    },
    { page: Object.assign(new EventTarget(), { hidden: false }), location: site, fetch: async () => {}, WebSocket: class extends WebSocket { constructor(url) { super(url, { origin: site.origin, headers: { cookie } }); p.sockets++; } } },
  );
  return p;
}
async function until(check, what, ms = 30_000) { const end = Date.now() + ms; while (!check()) { if (Date.now() > end) throw new Error(`timed out: ${what}`); await wait(10); } }
async function renew(both) {
  const before = both.map((p) => p.online.ws);
  for (const p of both) p.online.renew();
  await until(() => both.every((p, i) => p.online.ws && p.online.ws !== before[i] && !p.online.next), 'renewal');
}

const ana = await player('Ana');
const ben = await player('Ben');
const both = [ana, ben];
let failed = null;
let shots = 0;
try {
  const code = await ana.online.create({ name: 'Ana', game: '8', guide: 'full' });
  await ben.online.join({ name: 'Ben', code });
  await until(() => both.every((p) => p.state), 'the game to start');
  await wait(200);
  for (const p of both) p.trouble.length = 0; // Ben's seat exists for a moment before his socket has it
  if (aiming) {
    for (const end = Date.now() + aiming * 1000; Date.now() < end; await wait(125)) ana.online.aim({ ax: 1, ay: 0, power: 50, place: null, call: null });
    console.log(`Ben saw ${ben.aims} aims in ${aiming} s`);
  }
  while (ana.state.phase !== 'over' && shots < MAX_SHOTS) {
    const { seq, state } = ana;
    const input = decide(state, state.turn, 'medium', rng);
    if (shots === 2) {
      for (const p of both) p.repeats = 0;
      await renew(both);
      await wait(500);
      // Once on each of a player's two sockets, at most. The page ignores a game it already shows.
      if (both.some((p) => p.repeats < 1 || p.repeats > 2)) throw new Error(`the game came ${both.map((p) => p.repeats)} times`);
    }
    await both[state.turn].online.shoot(seq, input);
    if (shots === 4) await renew(both);
    shots++;
    await until(() => both.every((p) => p.seq > seq), 'the result');
    if (JSON.stringify(ana.state) !== JSON.stringify(ben.state)) throw new Error('the two tables differ');
  }
  if (both.some((p) => p.sockets !== 3)) throw new Error(`sockets opened: ${both.map((p) => p.sockets)}`);
  const trouble = [...ana.trouble, ...ben.trouble];
  if (trouble.length || ana.ended || ben.ended) throw new Error([...trouble, ana.ended, ben.ended].filter(Boolean).join(', '));
  console.log(`PASS  Pool: ${shots} shots, ${ana.state.phase === 'over' ? `${both[ana.state.winner].name} won` : 'still going'}, renewed while aiming and mid-shot, unseen`);
} catch (e) {
  failed = e;
  console.log(`FAIL  Pool: ${e.message}`);
}
for (const p of both) p.online.leave();
await wait(500);
process.exit(failed ? 1 : 0);
