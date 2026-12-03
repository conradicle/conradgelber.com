import test from 'node:test';
import assert from 'node:assert/strict';
import { RoomEngine, emptyRoom, IDLE_MS } from '../wire/engine.js';
import fronts, { frontWinners, ROUNDS } from '../wire/games/fronts.js';
import stack, { at } from '../wire/games/stack.js';
import { cleanCode, cleanName, isAllowedRoomCode, ROOM_CODE_ALPHABET } from '../wire/protocol.js';

function seeded(seed) {
  let a = seed >>> 0 || 1;
  return () => {
    a ^= a << 13;
    a ^= a >>> 17;
    a ^= a << 5;
    return (a >>> 0) / 0x100000000;
  };
}

function room(rules, seed = 1, clock = { t: 1000 }) {
  return new RoomEngine(emptyRoom('K7Q2', rules.id), { rules, rng: seeded(seed), now: () => clock.t });
}

const randomSplit = (rng) => {
  const a = [0, 0, 0, 0, 0];
  for (let k = 0; k < 10; k++) a[Math.floor(rng() * 5)]++;
  return { alloc: a };
};

// ─── Protocol ───────────────────────────────────────────────────────────

test('room codes: four characters from the alphabet, any case', () => {
  assert.equal(cleanCode(' k7q2 '), 'K7Q2');
  assert.equal(cleanCode('K7Q'), null);
  assert.equal(cleanCode('K0Q2'), null);
  assert.equal(isAllowedRoomCode('NAZI'), false);
  assert.ok(![...ROOM_CODE_ALPHABET].some((c) => '01ILOSBUVZ58'.includes(c)));
  assert.equal(cleanName('  Bo​  '), 'Bo');
  assert.equal(cleanName('​'), null);
});

// ─── Five Fronts rules ──────────────────────────────────────────────────

test('fronts: a split must be five whole numbers adding to ten', () => {
  const s = fronts.setup({ rng: seeded(2) });
  assert.equal(fronts.check(s, 0, { alloc: [2, 2, 2, 2, 2] }).ok, true);
  assert.equal(fronts.check(s, 0, { alloc: [10, 0, 0, 0, 0] }).ok, true);
  for (const bad of [[2, 2, 2, 2, 1], [3, 3, 3, 3, -2], [2, 2, 2, 2, 2, 0], [2.5, 2.5, 2, 2, 1], ['2', 2, 2, 2, 2], null]) {
    assert.equal(fronts.check(s, 0, { alloc: bad }).ok, false, JSON.stringify(bad));
  }
});

test('fronts: more divisions takes the points, ties take nothing', () => {
  assert.deepEqual(frontWinners([3, 2, 0, 5, 0], [2, 2, 1, 5, 0]), [0, null, 1, null, null]);
  let s = fronts.setup({ rng: seeded(3) });
  s = { ...s, values: [7, 1, 2, 3, 4] };
  s = fronts.resolve(s, [{ alloc: [3, 2, 0, 5, 0] }, { alloc: [2, 2, 1, 5, 0] }], seeded(4));
  assert.deepEqual(s.score, [7, 2]);
  assert.deepEqual(s.fronts, [1, 1]);
  assert.equal(s.values.length, 5);
  assert.equal(new Set(s.values).size, 5);
});

test('fronts: equal points goes to whoever took more fronts, then a draw', () => {
  const base = { log: new Array(ROUNDS).fill({}), score: [20, 20], fronts: [9, 7] };
  assert.deepEqual(fronts.result(base), { winner: 0, reason: 'fronts' });
  assert.deepEqual(fronts.result({ ...base, fronts: [8, 8] }), { winner: null, reason: 'draw' });
  assert.deepEqual(fronts.result({ ...base, score: [19, 25] }), { winner: 1, reason: 'points' });
  assert.equal(fronts.result({ ...base, log: [] }), null);
});

function playBotSeries(n, strategy, seed) {
  const rng = seeded(seed);
  const r = room(fronts, seed);
  const me = r.create('Human').seat;
  r.addHouse(me.id);
  let wins = 0;
  for (let m = 0; m < n; m++) {
    while (r.r.status === 'playing') assert.equal(r.move(me.id, strategy(r.r.match, rng)), null);
    if (r.r.result.winner === 1) wins++;
    r.rematch(me.id);
  }
  return wins / n;
}

test('fronts: the house beats random splits most of the time', () => {
  assert.ok(playBotSeries(120, (s, rng) => randomSplit(rng), 7) > 0.75);
});

test('fronts: the house learns a fixed habit and beats it', () => {
  // Stack the two best fronts every round.
  const habit = (s) => {
    const order = s.values.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]);
    const a = [0, 0, 0, 0, 0];
    a[order[0][1]] = 5;
    a[order[1][1]] = 5;
    return { alloc: a };
  };
  assert.ok(playBotSeries(60, habit, 11) > 0.6);
});

test('fronts: the house can be beaten by a player who studies it', () => {
  // A player who reads the house's past splits the way the house reads theirs.
  let past = [];
  let last = null;
  const student = (s, rng) => {
    if (s.log.length === 0 && last) past = [...past, ...last.log.map((e) => ({ values: e.values, alloc: e.alloc[1] }))].slice(-30);
    last = s;
    return fronts.bot(s, 0, rng, { seen: past });
  };
  const rate = playBotSeries(100, student, 5);
  assert.ok(rate < 0.7, `house won ${rate}`);
});

// ─── The engine ─────────────────────────────────────────────────────────

test('engine: hidden moves wait on the server until both are in', () => {
  const r = room(fronts);
  const a = r.create('Ana').seat;
  const b = r.join('Ben').seat;
  r.start(a.id);
  const split = { alloc: [4, 3, 3, 0, 0] };
  assert.equal(r.move(a.id, split), null);
  const forB = r.view(1);
  assert.deepEqual(forB.submitted, [true, false]);
  assert.equal(forB.mine, null);
  assert.ok(!JSON.stringify(forB).includes('[4,3,3,0,0]'));
  assert.deepEqual(r.view(0).mine, split);
  assert.equal(r.move(a.id, split), 'Your move is already in.');
  assert.equal(r.move(b.id, { alloc: [1, 1, 1, 1, 6] }), null);
  const after = r.view(1);
  assert.equal(after.match.log.length, 1);
  assert.deepEqual(after.match.log[0].alloc, [[4, 3, 3, 0, 0], [1, 1, 1, 1, 6]]);
  assert.deepEqual(after.submitted, [false, false]);
});

test('engine: the house move is never in the player view before the reveal', () => {
  const r = room(fronts, 9);
  const a = r.create('Ana').seat;
  r.addHouse(a.id);
  const v = r.view(0);
  assert.deepEqual(v.submitted, [false, true]);
  assert.equal(v.mine, null);
  assert.ok(!('pending' in v));
});

test('engine: seats, resume, a full room and leaving', () => {
  const r = room(fronts);
  const a = r.create('Ana').seat;
  assert.equal(r.create('X'), 'That room is already open.');
  const b = r.join('Ben').seat;
  assert.equal(r.join('Cy'), 'Both seats are taken.');
  assert.equal(r.resume(b.token).index, 1);
  assert.equal(typeof r.resume('nope'), 'string');
  r.start(a.id);
  r.leave(b.id);
  assert.equal(r.r.status, 'lobby');
  assert.equal(r.r.seats[1], null);
  r.leave(a.id);
  assert.equal(r.isEmpty(), true);
});

test('engine: series score and a rematch that swaps who leads', () => {
  const r = room(stack, 3);
  const a = r.create('Ana').seat;
  const b = r.join('Ben').seat;
  r.start(a.id);
  assert.equal(r.r.match.turn, 0);
  // Ana stacks column 0, Ben column 1: Ana wins on her fourth disc.
  for (let k = 0; k < 3; k++) {
    r.move(a.id, { col: 0 });
    r.move(b.id, { col: 1 });
  }
  assert.equal(r.move(b.id, { col: 1 }), 'It is not your move.');
  r.move(a.id, { col: 0 });
  assert.equal(r.r.status, 'over');
  assert.deepEqual(r.r.series.wins, [1, 0]);
  r.rematch(a.id);
  assert.equal(r.r.status, 'over');
  r.rematch(b.id);
  assert.equal(r.r.status, 'playing');
  assert.equal(r.r.match.turn, 1);
  assert.equal(r.r.first, 1);
});

test('engine: back to the lobby keeps the series; the house can be sent away', () => {
  const r = room(stack, 4);
  const a = r.create('Ana').seat;
  r.addHouse(a.id, 'easy');
  while (r.r.status === 'playing') {
    const open = [3, 2, 4, 1, 5, 0, 6].find((c) => stack.check(r.r.match, 0, { col: c }).ok);
    r.move(a.id, { col: open });
  }
  const before = JSON.stringify(r.r.series);
  assert.equal(r.toLobby(a.id), null);
  assert.equal(JSON.stringify(r.r.series), before);
  assert.equal(r.removeHouse(a.id), null);
  assert.equal(r.r.seats[1], null);
});

test('engine: same device plays both seats from one screen', () => {
  const r = room(fronts, 6);
  r.createLocal(['Player 1', 'Player 2']);
  for (let k = 0; k < ROUNDS; k++) {
    assert.equal(r.moveAs(0, { alloc: [2, 2, 2, 2, 2] }), null);
    assert.equal(r.view(1).mine, null);
    assert.equal(r.moveAs(1, { alloc: [10, 0, 0, 0, 0] }), null);
  }
  assert.equal(r.r.status, 'over');
  assert.equal(r.rematchAs(0), null);
  assert.equal(r.r.status, 'playing');
});

test('engine: an idle room closes', () => {
  const clock = { t: 1000 };
  const r = room(fronts, 1, clock);
  r.create('Ana');
  assert.equal(r.nextAlarm(), 1000 + IDLE_MS);
  clock.t += IDLE_MS;
  r.alarm();
  assert.equal(r.isEmpty(), true);
});

// ─── Stack Four ─────────────────────────────────────────────────────────

function board(moves, first = 0) {
  let s = stack.setup({ first });
  for (const col of moves) {
    const m = [null, null];
    m[s.turn] = { col };
    s = stack.resolve(s, m);
  }
  return s;
}

test('stack: discs fall, full columns refuse, four in a row wins', () => {
  let s = board([3, 3, 3, 3, 3, 3]);
  assert.equal(stack.check(s, 0, { col: 3 }).ok, false);
  assert.equal(stack.check(s, 0, { col: 7 }).ok, false);
  s = board([0, 0, 1, 1, 2, 2, 3]);
  assert.deepEqual(stack.result(s), { winner: 0, reason: 'four' });
  assert.deepEqual(s.win.line, [at(0, 0), at(1, 0), at(2, 0), at(3, 0)]);
  // A rising diagonal for seat 0.
  s = board([0, 1, 1, 2, 2, 3, 2, 3, 3, 6, 3]);
  assert.equal(stack.result(s).winner, 0);
  assert.equal(stack.toMove(s).length, 0);
});

test('stack: every level takes a win and blocks a loss it can see', () => {
  for (const level of ['easy', 'medium', 'hard']) {
    // Seat 0 has three across the bottom: seat 1 must block column 3...
    const block = board([0, 6, 1, 6, 2]);
    assert.equal(stack.bot(block, 1, seeded(1), null, level).col, 3, level);
    // ...and with three of its own up column 6, seat 1 wins there instead.
    const win = board([0, 6, 1, 6, 5, 6, 2]);
    assert.equal(stack.bot(win, 1, seeded(1), null, level).col, 6, level);
  }
});

test('stack: hard beats easy', () => {
  let hardWins = 0;
  for (let g = 0; g < 10; g++) {
    let s = stack.setup({ first: g % 2 });
    const rng = seeded(100 + g);
    while (stack.toMove(s).length) {
      const seat = s.turn;
      const m = [null, null];
      m[seat] = stack.bot(s, seat, rng, null, seat === 0 ? 'hard' : 'easy');
      s = stack.resolve(s, m);
    }
    if (stack.result(s).winner === 0) hardWins++;
  }
  assert.ok(hardWins >= 8, `hard won ${hardWins} of 10`);
});

// ─── Room links on Pages ────────────────────────────────────────────────

test('/play/<game>/<CODE> serves the game page; anything else passes through', async () => {
  const { onRequestGet } = await import('../functions/play/[game]/[code].js');
  const asked = [];
  const env = { ASSETS: { fetch: async (u) => (asked.push(String(u)), new Response('page', { status: 200, headers: { 'content-type': 'text/html' } })) } };
  const next = async () => new Response('next');
  const call = (game, code) => onRequestGet({ request: new Request(`https://conradgelber.com/play/${game}/${code}`), env, params: { game, code }, next });
  assert.equal(await (await call('fronts', 'K7Q2')).text(), 'page');
  assert.deepEqual(asked, ['https://conradgelber.com/play/fronts/']);
  assert.equal(await (await call('stack', 'k7q2')).text(), 'next');
  assert.equal(await (await call('fronts', 'main.js')).text(), 'next');
  assert.equal(await (await call('pool', 'K7Q2')).text(), 'next');
});
