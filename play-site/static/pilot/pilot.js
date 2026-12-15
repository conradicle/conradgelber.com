// The school test: two players in this one tab play a slow Stack Four match
// through the relay. Player A renews its connection as the games do. Player B
// never does, so the relay cuts it off, and it has to come back by itself.
import { Online } from '/wire/online.js';
import { SCRIPT, judge, report } from './judge.js';

const $ = (id) => document.getElementById(id);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

class PlayerA extends Online {
  retire(link, since) {
    if (since === undefined) this.onRenewed();
    super.retire(link, since);
  }
}
class PlayerB extends Online {
  renew() {}
}

async function run(show) {
  const seen = { served: null, fatal: null, connectMs: null, room: null, joined: false, rtts: [], renewals: [], awayA: 0, dropsA: 0, cuts: [], refused: [], board: [], answered: 0, hiddenMs: 0, finished: false };
  const start = performance.now();
  const now = () => performance.now() - start;
  const views = [null, null];
  const status = ['', ''];
  let stop = false;

  const player = (Kind, i, options) => {
    const held = new Map();
    return new Kind({
      game: 'stack',
      code: null,
      myName: () => `Test ${'AB'[i]}`,
      tokens: { own: (c) => held.get(c) ?? null, shared: () => null, save: (c, v) => (v ? held.set(c, v) : held.delete(c)) },
      page: new EventTarget(), // the pause for hidden tabs would end the test
      onState: (v) => {
        views[i] = v;
        if (v.match) seen.board = v.match.moves.map((m) => m.col);
        // Player B watches player A's seat.
        if (i === 1 && v.status === 'playing' && v.seats[1 - v.you]?.connected === false) seen.awayA++;
      },
      onStatus: (s) => {
        status[i] = s;
        if (s === 'offline') i === 0 ? seen.dropsA++ : seen.cuts.push({ at: now(), backMs: null });
        const cut = seen.cuts.at(-1);
        if (i === 1 && s === 'live' && cut?.backMs === null) cut.backMs = now() - cut.at;
      },
      onFatal: (message) => {
        seen.fatal = message;
        stop = true;
      },
      ...options,
    });
  };

  const players = [];
  const ticking = setInterval(() => show(seen, now()), 500);
  let hiddenAt = null;
  const onHide = () => {
    if (document.hidden) hiddenAt = now();
    else if (hiddenAt !== null) {
      seen.hiddenMs += now() - hiddenAt;
      hiddenAt = null;
    }
  };
  document.addEventListener('visibilitychange', onHide);
  const lock = await navigator.wakeLock?.request('screen').catch(() => null);

  try {
    seen.served = (await fetch('/pilot/', { cache: 'no-store' })).headers.get('x-vercel-id');
    const a = player(PlayerA, 0, { create: true });
    players.push(a);
    a.onRenewed = () => seen.renewals.push(now());
    const opening = performance.now();
    const made = await Promise.race([a.ready, wait(30_000)]);
    if (!made?.ok) return seen;
    seen.connectMs = performance.now() - opening;
    seen.room = made.code;

    const b = player(PlayerB, 1, { code: made.code });
    players.push(b);
    await Promise.race([b.ready, wait(30_000)]);
    const joined = await b.send('room:join', { name: 'Test B' });
    if (!joined.ok) return Object.assign(seen, { fatal: seen.fatal ?? joined.error });
    b.tokens.save(made.code, joined.token);
    seen.joined = true;
    await a.send('room:start');
    await wait(300);

    // 4:30 and 9:00 are the renewals, and three more minutes follow.
    const total = a.relay.renewMs * (12 / 4.5);
    const gap = total / (SCRIPT.length - 2);
    let nextMove = now();
    let nextPing = now();
    while (now() < total && !stop) {
      await wait(100);
      if (now() >= nextPing && status[0] === 'live') {
        nextPing = now() + gap / 4;
        const asked = performance.now();
        a.ask(a.link, 'ping').then((r) => r.ok && seen.rtts.push(performance.now() - asked));
      }
      if (now() < nextMove) continue;
      const turn = views[0]?.toMove?.[0];
      const i = views[0]?.you === turn ? 0 : 1;
      if (turn === undefined || status[i] !== 'live') continue;
      nextMove = now() + gap;
      const r = await players[i].send('game:move', { move: { col: Number(SCRIPT[seen.board.length]) } });
      if (r.ok) seen.answered++;
      else if (!r.lost) seen.refused.push(r.error);
    }
    await wait(1_000);
    return seen;
  } catch (e) {
    seen.fatal ??= String(e.message || e);
    return seen;
  } finally {
    onHide();
    seen.finished = true;
    clearInterval(ticking);
    document.removeEventListener('visibilitychange', onHide);
    for (const p of players) {
      await Promise.race([p.send('room:leave'), wait(1_000)]);
      p.close();
    }
    lock?.release().catch(() => {});
    show(seen, now());
  }
}

const MARK = { PASS: '✓ PASS', FAIL: '✕ FAIL', RUNNING: 'Checking', 'NOT TESTED': 'Not tested' };

function show(seen, ms) {
  $('time').textContent = seen.finished ? 'Finished' : `Running, ${Math.floor(ms / 60_000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;
  $('results').replaceChildren(
    ...judge(seen).map((l) => {
      const li = document.createElement('li');
      const mark = document.createElement('strong');
      mark.textContent = MARK[l.result];
      mark.dataset.result = l.result;
      li.append(mark, ` ${l.label}`);
      if (l.detail) li.append(Object.assign(document.createElement('span'), { textContent: l.detail }));
      return li;
    }),
  );
}

$('start').addEventListener('click', async () => {
  $('start').disabled = true;
  $('copy').hidden = true;
  $('text').hidden = true;
  const began = performance.now();
  const when = new Date().toLocaleString();
  const seen = await run(show);
  $('text').value = report(seen, when, performance.now() - began);
  $('text').hidden = false;
  $('copy').hidden = false;
  $('start').disabled = false;
  $('start').textContent = 'Run it again';
});

$('copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText($('text').value);
    $('copy').textContent = 'Copied';
  } catch {
    $('text').select();
  }
});
