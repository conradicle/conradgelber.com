import test from 'node:test';
import assert from 'node:assert/strict';
import { RoomEngine, emptyRoom, IDLE_MS, CLOCK_GRACE_MS } from '../wire/engine.js';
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

test('engine: a room waits a week, then closes', () => {
  const clock = { t: 1000 };
  const r = room(stack, 1, clock);
  const a = r.create('Ana').seat;
  const b = r.join('Ben').seat;
  r.start(a.id);
  r.move(a.id, { col: 3 });
  assert.equal(IDLE_MS, 7 * 24 * 60 * 60_000);
  assert.equal(r.nextAlarm(), 1000 + IDLE_MS);
  // Overnight, both players away: the room and the match are still there.
  r.connected(a.id, false);
  r.connected(b.id, false);
  clock.t += 20 * 60 * 60_000;
  r.alarm();
  assert.equal(r.isEmpty(), false);
  assert.equal(r.resume(b.token).index, 1);
  assert.equal(r.move(b.id, { col: 3 }), null);
  clock.t += IDLE_MS;
  r.alarm();
  assert.equal(r.isEmpty(), true);
});

test('engine: the key in a sent link opens that seat from any device', () => {
  const r = room(stack, 2);
  const a = r.create('Ana').seat;
  const b = r.join('Ben').seat;
  r.start(a.id);
  // Ana's view carries Ben's key (for her "Send your move" link), never her own.
  assert.equal(r.view(0).shareKey, b.key);
  assert.equal(r.view(1).shareKey, a.key);
  assert.notEqual(b.key, b.token);
  // Ben opens the link on a new device while his phone is still connected.
  r.connected(b.id, true);
  const back = r.resumeByKey(b.key);
  assert.equal(back.index, 1);
  assert.equal(back.seat.token, b.token);
  assert.equal(typeof r.resumeByKey('nope-nope-nope'), 'string');
  assert.equal(typeof r.resumeByKey(''), 'string');
  // No key for the house.
  const h = room(stack, 3);
  const c = h.create('Cy').seat;
  h.addHouse(c.id, 'easy');
  assert.equal(h.view(0).shareKey, null);
});

// A tiny timed game for the round clock: both seats name a number in secret.
const timed = {
  id: 'timed',
  title: 'Timed',
  hidden: true,
  setup: () => ({ picks: null }),
  toMove: (s) => (s.picks ? [] : [0, 1]),
  check: (s, seat, m) => (Number.isInteger(m?.n) ? { ok: true, move: { n: m.n } } : { ok: false, error: 'A number.' }),
  resolve: (s, moves) => ({ picks: moves.map((m) => m.n) }),
  result: (s) => (s.picks ? { winner: s.picks[0] === s.picks[1] ? null : s.picks[0] > s.picks[1] ? 0 : 1, reason: 'n' } : null),
  roundMs: () => 80_000,
  timeout: () => ({ n: -1 }),
  view: (s, seat, ctx) => ({ ...s, started: ctx.started }),
  bot: () => ({ n: 5 }),
};

test('clock: each seat starts its own clock, and late moves are refused', () => {
  const clock = { t: 1000 };
  const r = room(timed, 1, clock);
  const a = r.create('Ana').seat;
  const b = r.join('Ben').seat;
  r.start(a.id);
  assert.equal(r.move(a.id, { n: 3 }), 'Start the clock first.');
  assert.equal(r.view(0).match.started, false);
  assert.equal(r.startClock(a.id), null);
  assert.equal(r.view(0).match.started, true);
  assert.equal(r.view(1).match.started, false);
  assert.deepEqual(r.view(1).clock, [{ ms: 80_000, left: 80_000 }, { ms: 80_000, left: null }]);
  // Starting again does not reset the time.
  clock.t += 10_000;
  r.startClock(a.id);
  assert.equal(r.view(0).clock[0].left, 70_000);
  assert.equal(r.nextAlarm(), 1000 + 80_000 + CLOCK_GRACE_MS + 1);
  // Within the grace period the move still counts.
  clock.t = 1000 + 80_000 + CLOCK_GRACE_MS;
  assert.equal(r.move(a.id, { n: 7 }), null);
  // Ben plays the next morning: his clock only starts when he does.
  clock.t += 12 * 60 * 60_000;
  assert.equal(r.startClock(b.id), null);
  clock.t += 80_000 + CLOCK_GRACE_MS + 1;
  assert.equal(r.move(b.id, { n: 9 }), 'Time is up.');
});

test('clock: the alarm makes the timeout move when time runs out', () => {
  const clock = { t: 0 };
  const r = room(timed, 1, clock);
  const a = r.create('Ana').seat;
  const b = r.join('Ben').seat;
  r.start(a.id);
  r.startClock(a.id);
  r.move(a.id, { n: 4 });
  r.startClock(b.id);
  assert.equal(r.alarm(), false);
  clock.t = r.nextAlarm();
  assert.equal(r.alarm(), true);
  assert.equal(r.r.status, 'over');
  assert.deepEqual(r.r.match.picks, [4, -1]);
  assert.equal(r.r.result.winner, 0);
  // A new round resets the clocks.
  r.rematch(a.id);
  r.rematch(b.id);
  assert.deepEqual(r.r.clocks, [null, null]);
});

test('clock: the house is never timed and untimed games have no clock', () => {
  const r = room(timed, 1);
  const a = r.create('Ana').seat;
  r.addHouse(a.id);
  assert.deepEqual(r.view(0).submitted, [false, true]);
  assert.equal(room(stack).view(0).clock, null);
  assert.equal(r.startClock(a.id), null);
  assert.equal(r.move(a.id, { n: 9 }), null);
  assert.equal(r.r.result.winner, 0);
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

// ─── Sea Battle ─────────────────────────────────────────────────────────

import sea, { validFleet, randomFleet, shipCells, shotsDue, FLEET } from '../wire/games/sea.js';

const FLEET_A = [[0, 0, 0], [2, 0, 0], [4, 0, 0], [6, 0, 0], [8, 0, 0]];
const FLEET_B = [[0, 9, 1], [0, 7, 1], [0, 5, 1], [5, 5, 1], [8, 0, 0]];

test('sea: fleets must fit the chart without overlapping', () => {
  assert.equal(validFleet(FLEET_A), true);
  assert.equal(validFleet([[0, 6, 0], ...FLEET_A.slice(1)]), false); // carrier runs off the right edge
  assert.equal(validFleet([[0, 0, 1], [0, 0, 0], ...FLEET_A.slice(2)]), false); // overlap
  assert.equal(validFleet(FLEET_A.slice(1)), false);
  assert.equal(validFleet([[0, 0, 2], ...FLEET_A.slice(1)]), false);
  const rng = seeded(4);
  for (let k = 0; k < 50; k++) assert.equal(validFleet(randomFleet(rng, k % 2 === 0)), true);
});

function seaRoom(variant = null, seed = 1) {
  const r = room(sea, seed);
  const a = r.create('Ana', variant).seat;
  const b = r.join('Ben').seat;
  r.start(a.id);
  return { r, a, b };
}

test('sea: fleets are placed in secret and stay hidden until sunk', () => {
  const { r, a, b } = seaRoom();
  assert.deepEqual(r.view(0).toMove, [0, 1]);
  assert.equal(r.move(a.id, { ships: FLEET_A }), null);
  const forB = r.view(1);
  assert.equal(forB.match.fleets[0], null);
  assert.ok(!JSON.stringify(forB).includes('[2,0,0]'));
  assert.equal(r.move(b.id, { ships: FLEET_B }), null);
  const v = r.view(1);
  assert.equal(v.match.phase, 'fire');
  assert.deepEqual(v.match.fleets[1], FLEET_B);
  assert.deepEqual(v.match.fleets[0], [null, null, null, null, null]);
  // Ana leads: she sinks Ben's destroyer at A9-B9.
  assert.equal(r.move(b.id, { cells: [0] }), 'It is not your move.');
  assert.equal(r.move(a.id, { cells: [80] }), null);
  assert.equal(r.view(0).match.last.hits.length, 1);
  assert.equal(r.move(b.id, { cells: [99] }), null);
  assert.equal(r.move(a.id, { cells: [80] }), 'You already fired at A9.');
  assert.equal(r.move(a.id, { cells: [81] }), null);
  const after = r.view(0).match;
  assert.deepEqual(after.last.sunk, [4]);
  assert.deepEqual(after.fleets[1], [null, null, null, null, [8, 0, 0]]);
  assert.equal(r.view(1).match.fleets[0][4], null);
});

test('sea: sinking the whole fleet wins and shows both fleets', () => {
  const { r, a, b } = seaRoom();
  r.move(a.id, { ships: FLEET_A });
  r.move(b.id, { ships: FLEET_B });
  const targets = FLEET_B.flatMap((sh, k) => shipCells(sh, k));
  let miss = 0;
  for (const i of targets) {
    assert.equal(r.move(a.id, { cells: [i] }), null);
    if (r.r.status === 'over') break;
    // Ben fires down the empty right-hand side of Ana's chart.
    while (FLEET_A.flatMap((sh, k) => shipCells(sh, k)).includes(miss)) miss++;
    r.move(b.id, { cells: [miss++] });
  }
  assert.equal(r.r.status, 'over');
  assert.deepEqual(r.r.result, { winner: 0, reason: 'sunk' });
  assert.deepEqual(r.view(1).match.fleets[0], FLEET_A);
});

test('sea: Salvo fires one shot per ship afloat', () => {
  const { r, a, b } = seaRoom('salvo');
  assert.equal(r.view(0).variant, 'salvo');
  r.move(a.id, { ships: FLEET_A });
  r.move(b.id, { ships: FLEET_B });
  assert.equal(shotsDue(r.r.match, 0), 5);
  assert.match(r.move(a.id, { cells: [1, 2] }), /Pick 5 cells/);
  assert.equal(r.move(a.id, { cells: [80, 81, 50, 60, 70] }), null);
  // Ben lost his destroyer: four shots now.
  assert.equal(shotsDue(r.r.match, 1), 4);
  assert.match(r.move(b.id, { cells: [99, 98, 97, 97] }), /different/);
  assert.equal(r.move(b.id, { cells: [99, 98, 97, 96] }), null);
});

test('sea: every house level fires legal shots, and harder levels need fewer', () => {
  const avg = {};
  for (const level of ['easy', 'medium', 'hard']) {
    let total = 0;
    const games = 24;
    for (let g = 0; g < games; g++) {
      const rng = seeded(300 + g);
      let s = sea.setup({ first: 0, variant: 'classic' });
      s = sea.resolve(s, [sea.bot(s, 0, rng, null, level), { ships: randomFleet(rng) }]);
      assert.equal(validFleet(s.fleets[0]), true);
      while (s.win === null) {
        const move = s.turn === 0 ? sea.bot(s, 0, rng, null, level) : { cells: [s.shots[1].indexOf('.')] };
        assert.equal(sea.check(s, s.turn, move).ok, true, `${level}: ${JSON.stringify(move)}`);
        const m = [null, null];
        m[s.turn] = move;
        s = sea.resolve(s, m);
      }
      total += [...s.shots[0]].filter((x) => x !== '.').length;
    }
    avg[level] = total / games;
  }
  assert.ok(avg.hard < avg.medium && avg.medium < avg.easy, JSON.stringify(avg));
  assert.ok(avg.hard < 62, JSON.stringify(avg));
});

test('sea: the house never reads the hidden fleet', () => {
  // Two boards with the same shots and sunk ships but different hidden ships
  // must get the same answer from the house.
  const rng1 = seeded(9);
  const rng2 = seeded(9);
  let s = sea.setup({ first: 0, variant: 'classic' });
  s = sea.resolve(s, [{ ships: FLEET_A }, { ships: FLEET_B }]);
  const t = { ...s, fleets: [FLEET_A, [[9, 5, 0], [0, 0, 1], [3, 3, 0], [6, 2, 0], [8, 0, 0]]] };
  for (const level of ['easy', 'medium', 'hard']) assert.deepEqual(sea.bot(s, 0, rng1, null, level), sea.bot(t, 0, rng2, null, level));
});

test('sea: views stay under the frame limit', () => {
  const { r, a, b } = seaRoom('salvo');
  r.move(a.id, { ships: FLEET_A });
  r.move(b.id, { ships: FLEET_B });
  for (let k = 0; k < 40 && r.r.status === 'playing'; k++) {
    const seat = r.r.match.turn;
    const move = sea.bot(r.r.match, seat, seeded(k), null, 'easy');
    r.move(seat === 0 ? a.id : b.id, move);
  }
  for (const you of [0, 1]) assert.ok(JSON.stringify({ t: 'state', d: r.view(you) }).length < 2048);
  assert.equal(FLEET.length, 5);
});

// ─── Dots and Boxes ─────────────────────────────────────────────────────

import dots, { hLine, vLine, LINES } from '../wire/games/dots.js';

function dotsPlay(lines, first = 0) {
  let s = dots.setup({ first });
  for (const line of lines) {
    const m = [null, null];
    m[s.turn] = { line };
    assert.equal(dots.check(s, s.turn, { line }).ok, true, `line ${line}`);
    s = dots.resolve(s, m);
  }
  return s;
}

test('dots: closing a box scores it and earns another line', () => {
  // Seat 0 draws three sides of the top-left box, seat 1 draws elsewhere.
  let s = dotsPlay([hLine(0, 0), hLine(5, 4), hLine(1, 0), hLine(5, 3), vLine(0, 0)]);
  assert.equal(s.turn, 1);
  s = dotsPlay([hLine(0, 0), hLine(5, 4), hLine(1, 0), hLine(5, 3), vLine(0, 0), vLine(0, 1)]);
  assert.deepEqual(s.score, [0, 1]);
  assert.equal(s.boxes[0], '1');
  assert.equal(s.turn, 1);
  assert.deepEqual(s.last.boxes, [0]);
  assert.equal(dots.check(s, 1, { line: hLine(0, 0) }).ok, false);
  assert.equal(dots.check(s, 1, { line: 60 }).ok, false);
});

test('dots: one line can close two boxes', () => {
  // The two top-left boxes with every side but the one they share.
  const s = dotsPlay([hLine(0, 0), hLine(0, 1), hLine(1, 0), hLine(1, 1), vLine(0, 0), vLine(0, 2), vLine(0, 1)]);
  assert.deepEqual(s.last.boxes.sort(), [0, 1]);
  assert.equal(s.score[s.last.seat], 2);
});

function dotsGame(levelA, levelB, seed) {
  const rng = seeded(seed);
  let s = dots.setup({ first: seed % 2 });
  while (dots.toMove(s).length) {
    const seat = s.turn;
    const move = dots.bot(s, seat, rng, null, seat === 0 ? levelA : levelB);
    assert.equal(dots.check(s, seat, move).ok, true);
    const m = [null, null];
    m[seat] = move;
    s = dots.resolve(s, m);
  }
  assert.equal(s.score[0] + s.score[1], 25);
  return dots.result(s).winner;
}

test('dots: harder house levels beat easier ones', () => {
  let hardOverMedium = 0;
  let mediumOverEasy = 0;
  for (let g = 0; g < 30; g++) {
    if (dotsGame('hard', 'medium', 500 + g) === 0) hardOverMedium++;
    if (dotsGame('medium', 'easy', 700 + g) === 0) mediumOverEasy++;
  }
  assert.ok(mediumOverEasy >= 24, `medium beat easy ${mediumOverEasy}/30`);
  assert.ok(hardOverMedium >= 18, `hard beat medium ${hardOverMedium}/30`);
});

test('dots: the house takes a free box and never opens a box it does not have to', () => {
  const s = dotsPlay([hLine(0, 0), hLine(5, 4), hLine(1, 0), hLine(5, 3), vLine(0, 0)]);
  for (const level of ['medium', 'hard']) {
    assert.equal(dots.bot(s, 1, seeded(2), null, level).line, vLine(0, 1));
    const fresh = dots.setup({ first: 0 });
    const line = dots.bot(fresh, 0, seeded(3), null, level).line;
    assert.ok(line >= 0 && line < LINES);
  }
});

// ─── Mancala ────────────────────────────────────────────────────────────

import mancala, { sow, STORE } from '../wire/games/mancala.js';

function kalah(moves, first = 0) {
  let s = mancala.setup({ first });
  for (const pit of moves) {
    const m = [null, null];
    m[s.turn] = { pit };
    assert.equal(mancala.check(s, s.turn, { pit }).ok, true, `pit ${pit}`);
    s = mancala.resolve(s, m);
  }
  return s;
}

test('mancala: sowing skips the other store; ending in your store moves again', () => {
  const s = mancala.setup({ first: 0 });
  assert.equal(s.pits.reduce((a, b) => a + b, 0), 48);
  // Pit 2 has four stones: 3, 4, 5, then the store.
  const a = kalah([2]);
  assert.deepEqual(a.last.path, [3, 4, 5, 6]);
  assert.equal(a.pits[STORE[0]], 1);
  assert.equal(a.turn, 0);
  assert.equal(a.last.extra, true);
  // A long sow passes seat 1's store without dropping a stone in it.
  const pits = new Array(14).fill(0);
  pits[5] = 10;
  pits[8] = 1;
  const r = sow(pits, 0, 5);
  assert.ok(!r.path.includes(13));
  assert.equal(r.path.length, 10);
  assert.equal(mancala.check(a, 0, { pit: 2 }).ok, false);
});

test('mancala: last stone in your own empty pit captures the pit opposite', () => {
  const pits = new Array(14).fill(0);
  pits[1] = 2; // sows into 2 and 3; 3 is empty
  pits[9] = 5; // faces pit 3
  pits[12] = 1;
  const r = sow(pits, 0, 1);
  assert.deepEqual(r.capture, { at: 3, from: 9, count: 6 });
  assert.equal(r.pits[STORE[0]], 6);
  assert.equal(r.pits[3], 0);
  assert.equal(r.pits[9], 0);
});

test('mancala: an empty side ends the game and each side takes its own stones', () => {
  const pits = new Array(14).fill(0);
  pits[5] = 1; // seat 0's last stone goes to its store
  pits[STORE[0]] = 20;
  pits[STORE[1]] = 20;
  pits[7] = 3;
  pits[10] = 4;
  const r = sow(pits, 0, 5);
  assert.deepEqual(r.sweep, [0, 7]);
  assert.equal(r.pits[STORE[0]], 21);
  assert.equal(r.pits[STORE[1]], 27);
  const s = { ...mancala.setup({ first: 0 }), pits };
  const end = mancala.resolve(s, [{ pit: 5 }, null]);
  assert.equal(end.over, true);
  assert.deepEqual(mancala.result(end), { winner: 1, reason: 'stones' });
  assert.deepEqual(mancala.toMove(end), []);
});

function kalahGame(A, B, seed) {
  const rng = seeded(seed);
  let s = mancala.setup({ first: seed % 2 });
  while (mancala.toMove(s).length) {
    const seat = s.turn;
    const move = mancala.bot(s, seat, rng, null, seat === 0 ? A : B);
    assert.equal(mancala.check(s, seat, move).ok, true);
    const m = [null, null];
    m[seat] = move;
    s = mancala.resolve(s, m);
  }
  assert.equal(s.pits[6] + s.pits[13], 48);
  return mancala.result(s).winner;
}

test('mancala: harder house levels beat easier ones', () => {
  let mediumWins = 0;
  let hardWins = 0;
  for (let g = 0; g < 12; g++) {
    if (kalahGame('medium', 'easy', 40 + g) === 0) mediumWins++;
    if (kalahGame('hard', 'medium', 60 + g) === 0) hardWins++;
  }
  assert.ok(mediumWins >= 10, `medium beat easy ${mediumWins}/12`);
  assert.ok(hardWins >= 8, `hard beat medium ${hardWins}/12`);
});

// ─── Word Hunt ──────────────────────────────────────────────────────────────
import { readFileSync } from 'node:fs';
import hunt, { useDictionary, isWord, isPrefix, findPath, solve, cleanList, points, listPoints, makeGrid, LIST_CAP, ROUND_MS } from '../wire/games/hunt.js';
import { MAX_FRAME_BYTES } from '../wire/protocol.js';

useDictionary(readFileSync(new URL('../wire/words.txt', import.meta.url), 'utf8'));

test('hunt: the word list is sorted, lower case and searchable in place', () => {
  const text = readFileSync(new URL('../wire/words.txt', import.meta.url), 'utf8');
  const words = text.trim().split('\n');
  assert.ok(words.length > 80000);
  for (let i = 1; i < words.length; i++) assert.ok(words[i - 1] < words[i], `${words[i - 1]} before ${words[i]}`);
  assert.ok(words.every((w) => /^[a-z]{3,16}$/.test(w)));
  for (const w of ['cat', 'cats', 'walked', 'quiet', 'zebra', words[0], words.at(-1)]) assert.equal(isWord(w), true, w);
  for (const w of ['ca', 'xqz', 'catz', 'zzzzz']) assert.equal(isWord(w), false, w);
  assert.equal(isPrefix('qui'), true);
  assert.equal(isPrefix('xqz'), false);
});

test('hunt: paths use touching tiles once each, and Qu fills one tile', () => {
  // q u i t
  // e a r s
  // . . . .
  const grid = 'qitxearsxxxxxxxx';
  assert.deepEqual(findPath(grid, 'quit'), [0, 1, 2]);
  assert.deepEqual(findPath(grid, 'ears'), [4, 5, 6, 7]);
  assert.equal(findPath(grid, 'quite'), null); // e does not touch t
  assert.equal(findPath(grid, 'sees'), null); // one e, used once
  assert.deepEqual([3, 4, 5, 6, 7, 8, 9].map((n) => points('x'.repeat(n))), [100, 400, 800, 1400, 1800, 2200, 2600]);
  assert.equal(points('quit'), 400);
});

test('hunt: lists are cleaned on arrival and stay small enough for a frame', () => {
  const s = hunt.setup({ rng: seeded(5), first: 0 });
  const all = solve(s.grid);
  assert.ok(all.length > 10);
  const c = hunt.check(s, 0, `${all.join(' ')} ${all[0]} notaword zz ${'x'.repeat(5)}`);
  assert.equal(c.ok, true);
  const words = c.move.split(' ');
  assert.equal(new Set(words).size, words.length);
  assert.ok(words.every((w) => isWord(w) && findPath(s.grid, w)));
  assert.ok(c.move.length <= LIST_CAP);
  assert.equal(hunt.check(s, 0, 'a '.repeat(2000)).ok, false);
  assert.equal(cleanList(s.grid, ''), '');
  // The biggest reveal: both lists full, in a view frame.
  const end = hunt.resolve(s, [c.move, c.move]);
  const frame = JSON.stringify({ t: 'room:state', d: { match: end, seats: [{ name: 'A'.repeat(20) }, { name: 'B'.repeat(20) }] } });
  assert.ok(new TextEncoder().encode(frame).length < MAX_FRAME_BYTES - 400, `frame ${frame.length}`);
});

test('hunt: each seat starts its own clock; letters stay hidden until then; time up seals what is in', () => {
  const clock = { t: 5000 };
  const e = room(hunt, 3, clock);
  const a = e.create('Ana').seat.id;
  const b = e.join('Ben').seat.id;
  assert.equal(e.start(a), null);
  assert.equal(e.view(0).match.grid, null);
  assert.equal(e.move(a, 'cat'), 'Start the clock first.');
  assert.equal(e.startClock(a), null);
  const grid = e.view(0).match.grid;
  assert.equal(grid.length, 16);
  assert.equal(e.view(1).match.grid, null);
  const words = solve(grid).slice(0, 5);
  clock.t += 40000;
  assert.equal(e.move(a, words.join(' ')), null);
  // Ben plays the next day; his clock runs out without a move.
  clock.t += 86400000;
  assert.equal(e.startClock(b), null);
  clock.t += ROUND_MS + CLOCK_GRACE_MS + 5;
  assert.equal(e.tick(), true);
  const v = e.view(0);
  assert.equal(v.status, 'over');
  assert.equal(v.match.lists[1], '');
  assert.equal(listPoints(v.match.lists[0]) > 0, true);
  assert.equal(v.result.winner, 0);
});

test('hunt: the house finds more at harder levels and only real words', () => {
  const rng = seeded(11);
  const totals = { easy: 0, medium: 0, hard: 0 };
  for (let g = 0; g < 20; g++) {
    const s = { ...hunt.setup({ rng, first: 0 }) };
    for (const lv of Object.keys(totals)) {
      const list = hunt.bot(s, 1, rng, null, lv);
      assert.equal(hunt.check(s, 1, list).move, list);
      totals[lv] += listPoints(list);
    }
  }
  assert.ok(totals.easy < totals.medium && totals.medium < totals.hard, JSON.stringify(totals));
  assert.equal(makeGrid(seeded(2)).length, 16);
});

// ─── Reversi ────────────────────────────────────────────────────────────────
import reversi, { legalMoves as revLegal, flipsFor, count as revCount } from '../wire/games/reversi.js';

const sq = (name) => (8 - Number(name[1])) * 8 + 'abcdefgh'.indexOf(name[0]);

test('reversi: the leader starts on d5 and e4 with four legal moves', () => {
  const s = reversi.setup({ first: 1 });
  assert.equal(s.board[sq('d5')], '1');
  assert.equal(s.board[sq('e4')], '1');
  assert.equal(s.board[sq('d4')], '0');
  assert.deepEqual(revLegal(s.board, 1).sort((a, b) => a - b), ['e6', 'f5', 'c4', 'd3'].map(sq).sort((a, b) => a - b));
  assert.deepEqual(reversi.toMove(s), [1]);
  assert.equal(reversi.check(s, 1, { at: sq('a1') }).ok, false);
  assert.equal(reversi.check(s, 0, { at: sq('d3') }).ok, false);
});

test('reversi: one disc can turn lines in several directions', () => {
  // Seat 0 plays d4 between three lines of seat 1, each closed by a seat 0 disc.
  const b = new Array(64).fill('.');
  for (const [n, v] of [['d5', '1'], ['d6', '0'], ['e4', '1'], ['f4', '1'], ['g4', '0'], ['e5', '1'], ['f6', '0'], ['c4', '1']]) b[sq(n)] = v;
  const board = b.join('');
  assert.deepEqual(flipsFor(board, 0, sq('d4')).sort((a, b) => a - b), ['d5', 'e4', 'f4', 'e5'].map(sq).sort((a, b) => a - b));
  const s = { ...reversi.setup({ first: 0 }), board };
  const next = reversi.resolve(s, [{ at: sq('d4') }, null]);
  assert.equal(next.board[sq('c4')], '1'); // not closed off: stays
  assert.equal(revCount(next.board, 0), 8);
});

test('reversi: a player with no move passes; neither able to move ends it', () => {
  // Seat 1's only disc is turned: seat 1 has nothing left and the game ends.
  const b = new Array(64).fill('.');
  b[sq('a1')] = '0';
  b[sq('b1')] = '1';
  const s = { ...reversi.setup({ first: 0 }), board: b.join('') };
  const end = reversi.resolve(s, [{ at: sq('c1') }, null]);
  assert.equal(end.over, true);
  assert.deepEqual(reversi.result(end), { winner: 0, reason: 'discs' });
  // Seat 1 is stuck but seat 0 can still play: seat 0 goes again.
  const c = new Array(64).fill('.');
  c[sq('a1')] = '0';
  c[sq('b1')] = '1';
  c[sq('h5')] = '0';
  c[sq('g5')] = '1';
  const s2 = { ...reversi.setup({ first: 0 }), board: c.join('') };
  const after = reversi.resolve(s2, [{ at: sq('c1') }, null]);
  assert.equal(after.over, false);
  assert.equal(after.last.passed, 1);
  assert.deepEqual(reversi.toMove(after), [0]);
});

function reversiGame(A, B, seed) {
  const rng = seeded(seed);
  let s = reversi.setup({ first: seed % 2 });
  while (reversi.toMove(s).length) {
    const seat = s.turn;
    const move = reversi.bot(s, seat, rng, null, seat === 0 ? A : B);
    assert.equal(reversi.check(s, seat, move).ok, true);
    const m = [null, null];
    m[seat] = move;
    s = reversi.resolve(s, m);
  }
  return reversi.result(s).winner;
}

test('reversi: harder house levels beat easier ones', () => {
  let mediumWins = 0;
  let hardWins = 0;
  for (let g = 0; g < 6; g++) {
    if (reversiGame('medium', 'easy', 500 + g) === 0) mediumWins++;
    if (reversiGame('hard', 'medium', 600 + g) === 0) hardWins++;
  }
  assert.ok(mediumWins >= 5, `medium beat easy ${mediumWins}/6`);
  assert.ok(hardWins >= 4, `hard beat medium ${hardWins}/6`);
});
