// Against a running copy of the Wire (npm run dev, or the live site):
//   node wire-worker/test/ws-check.mjs http://localhost:8798
// Two sockets play a whole Five Fronts match; checks that neither ever sees
// the other's split before both are in, rejoin by token, a full room, a
// rematch, and a house game.
import WebSocket from 'ws';

const base = new URL(process.argv[2] || 'http://localhost:8798');
const wsUrl = (q) => `${base.protocol === 'https:' ? 'wss' : 'ws'}://${base.host}/play/ws?${q}`;
let fails = 0;
const ok = (cond, msg) => {
  console.log(`${cond ? 'ok  ' : 'FAIL'} ${msg}`);
  if (!cond) fails++;
};

function client(q) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl(q), { origin: base.origin });
    const c = { ws, states: [], acks: new Map(), n: 1 };
    c.send = (t, d = {}) =>
      new Promise((res) => {
        const a = c.n++;
        c.acks.set(a, res);
        ws.send(JSON.stringify({ t, a, d: { game: 'fronts', ...d } }));
      });
    c.next = () => new Promise((res) => (c.waiter = res));
    ws.on('message', (raw) => {
      const f = JSON.parse(raw);
      if (f.t === 'ack') c.acks.get(f.a)?.(f.d);
      if (f.t === 'state') {
        c.states.push(f.d);
        c.last = f.d;
        c.waiter?.(f.d);
      }
    });
    ws.on('open', () => resolve(c));
    ws.on('error', reject);
  });
}
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

const a = await client('create=1');
const made = await a.send('room:create', { name: 'Ana' });
ok(made.ok && /^[A-Z0-9]{4}$/.test(made.code), `room created: ${made.code}`);
const code = made.code;
let b = await client(`room=${code}`);
const joined = await b.send('room:join', { name: 'Ben' });
ok(joined.ok, 'second player joined');
const c3 = await client(`room=${code}`);
const third = await c3.send('room:join', { name: 'Cy' });
ok(!third.ok && /taken/.test(third.error), `third player turned away: ${third.error}`);
c3.ws.close();

ok((await a.send('room:start')).ok, 'match started');
await pause(150);
const splitA = [4, 3, 2, 1, 0];
const splitB = [0, 1, 2, 3, 4];
let leaked = false;
for (let round = 1; round <= 7; round++) {
  b.states.length = 0;
  ok((await a.send('game:move', { move: { alloc: splitA } })).ok || false, `round ${round}: Ana locked in`);
  await pause(80);
  for (const s of b.states) {
    if (s.mine !== null) leaked = true;
    // Before the reveal, this round's split appears nowhere (earlier rounds' are revealed history).
    if (s.match.log.length < round && round === 1 && JSON.stringify(s).includes(JSON.stringify(splitA))) leaked = true;
    if (s.match.log.length < round && s.match.log.some((r) => r.round === round)) leaked = true;
  }
  if (round === 3) {
    // Ben refreshes mid-round: a new socket resumes his seat by token.
    b.ws.close();
    await pause(150);
    const b2 = await client(`room=${code}`);
    const back = await b2.send('session:resume', { token: joined.token });
    ok(back.ok, 'Ben rejoined by token after a refresh');
    b = b2;
    await pause(100);
  }
  ok((await b.send('game:move', { move: { alloc: splitB } })).ok, `round ${round}: Ben locked in`);
  await pause(80);
}
ok(!leaked, "Ben never saw Ana's split before the reveal");
// Ana's view carries Ben's key for her "Send your move" link: a new device opens Ben's seat with it.
const key = a.last.shareKey;
ok(typeof key === 'string' && key.length >= 8 && key !== joined.token, 'Ana holds a link key for Ben');
const elsewhere = await client(`room=${code}`);
const byKey = await elsewhere.send('session:resume', { key });
ok(byKey.ok && byKey.token === joined.token, "the key opened Ben's seat on another device");
const wrong = await elsewhere.send('session:resume', { key: 'zzzzzzzzzzzz' });
ok(!wrong.ok, 'a wrong key is refused');
elsewhere.ws.close();
ok(a.last.status === 'over' && a.last.match.log.length === 7, `match over: ${a.last.match.score.join('-')}`);
ok(JSON.stringify(a.last.series) === JSON.stringify(b.last.series), `series agrees: ${JSON.stringify(a.last.series.wins)}`);
await a.send('game:rematch');
await b.send('game:rematch');
await pause(150);
ok(a.last.status === 'playing' && a.last.first === 1, 'rematch started with the other seat leading');
await b.send('room:leave');
await pause(150);
ok(a.last.status === 'lobby' && a.last.seats[1] === null, 'Ben left: Ana is back in the lobby');
const house = await a.send('room:house', {});
await pause(150);
ok(house.ok && a.last.status === 'playing' && a.last.seats[1].bot, 'the house took the open seat');
ok(a.last.submitted[1] === true && a.last.mine === null && !('pending' in a.last), 'the house move is in but not shown');
await a.send('room:leave');
a.ws.close();
b.ws.close();
console.log(fails ? `${fails} failed` : 'all passed');
process.exit(fails ? 1 : 0);
