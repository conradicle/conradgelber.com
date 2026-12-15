// Plays Cambio and Poker through the relay, as two people and a bot, and
// renews a player's socket in the middle of their own turn the way the page
// does: the next socket opens first, then the last one closes.
//   node scripts/cards-check.mjs http://localhost:8799 [cambio|poker] [clock checks]
// It also plays on conradgelber.com itself, without the relay.
import { setTimeout as wait } from 'node:timers/promises';
import WebSocket from 'ws';

const site = new URL(process.argv[2] ?? 'http://localhost:8799');
const games = process.argv[3] ? [process.argv[3]] : ['cambio', 'poker'];
const clocks = Number(process.argv[4] ?? 20);
let failed = 0;
const check = (name, ok, info = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${info ? `  (${info})` : ''}`);
  if (!ok) failed++;
};
async function until(get, what, ms = 20_000) {
  for (const end = Date.now() + ms; Date.now() < end; await wait(10)) {
    const got = get();
    if (got) return got;
  }
  throw new Error(`timed out: ${what}`);
}
const ask = (game, body, headers = {}) => fetch(new URL(`/${game}/seat`, site), { method: 'POST', headers: { Origin: site.origin, 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });

class Player {
  constructor(game, name) {
    Object.assign(this, { game, name, acks: new Map(), asked: 0, updates: [], away: 0 });
  }
  async sit(code) {
    const id = (await fetch(new URL('/api/player', site))).headers.get('set-cookie')?.split(';')[0]; // conradgelber.com has no player IDs
    const res = await ask(this.game, { name: this.name, ...(code ? { code } : {}) });
    if (res.status !== 200) throw new Error(`no seat: ${res.status} ${await res.text()}`);
    Object.assign(this, await res.json());
    this.setCookie = res.headers.get('set-cookie');
    this.cookie = [id, this.setCookie.split(';')[0]].filter(Boolean).join('; ');
    this.ws = await this.open();
    return this;
  }
  async open(seat = this.playerId) {
    const ws = new WebSocket(new URL(`/${this.game}/ws?room=${this.code}&seat=${seat}`, site.href.replace(/^http/, 'ws')), { origin: site.origin, headers: { cookie: this.cookie } });
    let seated;
    const ready = new Promise((yes, no) => {
      seated = yes;
      ws.on('close', (code, reason) => no(new Error(`closed ${code} ${reason}`)));
      ws.on('error', no);
    });
    ready.catch(() => {});
    ws.on('message', (raw) => {
      const f = JSON.parse(String(raw));
      if (f.t === 'relay') return;
      seated();
      if (f.t === 'ack') return this.acks.get(f.a)?.(f.d);
      if (f.t === 'room:state') {
        this.room = f.d;
        if (this.watching && f.d.members.some((m) => !m.connected)) this.away++;
      }
      if (f.t === 'game:update') this.updates.push(f.d);
    });
    await ready;
    return ws;
  }
  async renew() {
    const last = this.ws;
    this.ws = await this.open();
    last.close(1000);
    await wait(150);
  }
  get view() {
    return this.updates.at(-1)?.view;
  }
  send(t, d) {
    this.ws.send(JSON.stringify({ t, d }));
  }
  call(t, d) {
    return new Promise((yes) => {
      this.acks.set(++this.asked, yes);
      this.ws.send(JSON.stringify({ t, d, a: this.asked }));
    });
  }
}

async function cambio(ann, bo) {
  for (const p of [ann, bo]) {
    await until(() => p.view?.phase === 'peek', 'the deal');
    p.send('game:action', { type: 'peekInitial', layer: 'overlay' });
  }
  await until(() => ann.view.phase === 'play' && ann.view.turn, 'play to start', 30_000);
  let turns = 0;
  for (const p of [ann, bo, ann, bo]) {
    await until(() => p.view.turn?.playerId === p.playerId && p.view.turn.stage === 'start', `${p.name}'s turn`, 60_000);
    p.send('game:action', { type: 'drawDeck' });
    const held = await until(() => p.view.turn?.held?.face && p.view.turn.held, 'the drawn card');
    await p.renew();
    if (p.view.turn?.playerId === p.playerId && p.view.turn.held?.id === held.id && p.view.turn.held.face.rank === held.face.rank) turns++;
    p.send('game:action', { type: 'swapHeld', slot: 0, layer: 'overlay' });
    await until(() => !(p.view.turn?.playerId === p.playerId && p.view.turn.stage === 'holding'), 'the swap');
  }
  check('Cambio: a card in hand survives a renewal, 4 turns out of 4', turns === 4, `${turns}`);
}

async function poker(ann, bo) {
  let moves = 0;
  let kept = 0;
  await until(() => ann.view?.legal || bo.view?.legal, 'the first turn', 30_000);
  while (moves < 12 && Math.max(ann.view.handNo, bo.view.handNo) < 5) {
    const p = await until(() => [ann, bo].find((x) => x.view.legal), 'a turn', 40_000);
    const { handNo, log } = p.view;
    const said = log.at(-1)?.seq;
    await p.renew();
    if (p.view.legal && p.view.handNo === handNo && p.view.log.at(-1)?.seq === said) kept++;
    moves++;
    const n = p.updates.length;
    p.send('game:action', { move: p.view.legal?.canCheck ? 'check' : 'call' });
    await until(() => p.updates.length > n, 'the move');
    await wait(100);
  }
  check('Poker: a turn survives a renewal every time', kept === moves && moves >= 4, `${kept} of ${moves}`);
}

for (const game of games) {
  try {
    const ann = await new Player(game, 'Ann').sit();
    const bo = await new Player(game, 'Bo').sit(ann.code);
    check(`${game}: the seat's cookie is locked down`, /; Secure; HttpOnly; SameSite=Strict$/.test(ann.setCookie) && ann.setCookie.includes(`Path=/${game}/`) && !/domain=/i.test(ann.setCookie));
    check(`${game}: a bot joins`, (await ann.call('host:addBot')).ok);
    check(`${game}: the host starts`, (await ann.call('host:start')).ok);
    await wait(300);
    for (const p of [ann, bo]) p.watching = true;
    await (game === 'cambio' ? cambio : poker)(ann, bo);
    check(`${game}: nobody ever looked disconnected`, ann.away + bo.away === 0);
    const rtt = [];
    for (let i = 0; i < clocks; i++) {
      const t = performance.now();
      await ann.call('time:sync', Date.now());
      rtt.push(performance.now() - t);
      await wait(50);
    }
    rtt.sort((a, b) => a - b);
    check(`${game}: the clock check is quick enough for slaps (19 of 20 under 250 ms)`, rtt[Math.floor(rtt.length * 0.95) - 1] < 250, `middle ${Math.round(rtt[rtt.length >> 1])} ms, slowest 5% from ${Math.round(rtt[Math.floor(rtt.length * 0.95) - 1])} ms`);
    const closed = (seat, cookie = ann.cookie) => Player.prototype.open.call({ ...ann, game, code: ann.code, cookie, acks: ann.acks, updates: [] }, seat).then(() => 'in', (e) => e.message);
    check(`${game}: someone else's seat is refused`, /^closed 4403|response: 403$/.test(await closed(bo.playerId)));
    check(`${game}: a wrong room code is refused`, (await ask(game, { name: 'Cy', code: 'ZZZZZZ' })).status === 404);
    check(`${game}: another site cannot ask for a seat`, (await ask(game, { name: 'Cy' }, { Origin: 'https://example.com' })).status === 403);
    const page = await fetch(new URL(`/${game}`, site));
    const html = await page.text();
    const asset = html.match(/src="([^"]+)"/)?.[1];
    check(`${game}: the page and its code load`, page.status === 200 && page.url.endsWith(`/${game}/`) && (await fetch(new URL(asset, site))).status === 200, asset);
    ann.watching = bo.watching = false;
    for (const p of [ann, bo]) {
      p.send('room:leave');
      p.ws.close();
    }
  } catch (e) {
    check(`${game}: ran to the end`, false, e.message);
  }
}
process.exit(failed ? 1 : 0);
