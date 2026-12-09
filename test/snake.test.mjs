import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SIZE, STEP, START_LENGTH, FINISH_LENGTH, CLOSE_AFTER, CLOSE_EVERY, MIN_SIZE, DASH_SUBS,
  newRound, tick, steer, dash, ringsAt, botMove, length,
} from '../play/snake/rules.js';

function seeded(seed) {
  let a = seed >>> 0 || 1;
  return () => {
    a ^= a << 13;
    a ^= a >>> 17;
    a ^= a << 5;
    return (a >>> 0) / 0x100000000;
  };
}

/** Advance until either snake has stepped n more times, or the round ends. */
function steps(st, n, rng) {
  for (let i = 0; i < n * STEP && !st.over; i++) tick(st, rng);
}

test('a round starts symmetric, four long, two food', () => {
  const st = newRound(seeded(1));
  assert.equal(st.snakes[0].body.length, START_LENGTH);
  assert.equal(st.food.length, 2);
  const [a, b] = st.snakes.map((s) => s.body[0]);
  assert.deepEqual([SIZE - 1 - a[0], SIZE - 1 - a[1]], b, 'seat 1 is seat 0 turned half a circle');
  assert.equal(st.snakes[0].dir, 'right');
  assert.equal(st.snakes[1].dir, 'left');
});

test('snakes move one cell every STEP sub-ticks', () => {
  const st = newRound(seeded(2));
  st.food = [];
  const h0 = [...st.snakes[0].body[0]];
  tick(st);
  assert.deepEqual(st.snakes[0].body[0], h0, 'no move on the first sub-tick');
  tick(st);
  assert.deepEqual(st.snakes[0].body[0], [h0[0] + 1, h0[1]]);
  assert.equal(st.snakes[0].body.length, START_LENGTH);
});

test('a reversal is ignored and turns queue up to two', () => {
  const st = newRound(seeded(3));
  steer(st, 0, 'left');
  assert.deepEqual(st.snakes[0].queue, []);
  steer(st, 0, 'up');
  steer(st, 0, 'left');
  steer(st, 0, 'down');
  assert.deepEqual(st.snakes[0].queue, ['up', 'left']);
});

test('eating grows the snake by one and replaces the food', () => {
  const st = newRound(seeded(4));
  const [x, y] = st.snakes[0].body[0];
  st.food = [[x + 1, y], [0, 0]];
  steps(st, 1);
  assert.equal(st.snakes[0].body.length, START_LENGTH + 1);
  assert.equal(st.food.length, 2);
  assert.ok(st.events.some((e) => e.type === 'eat' && e.seat === 0));
});

test('hitting the wall loses the round', () => {
  const st = newRound(seeded(5));
  st.food = [];
  steer(st, 0, 'down');
  steps(st, 20);
  assert.ok(st.over);
  assert.deepEqual(st.result, { winner: 1, reason: 'wall' });
});

test('running into the other snake loses the round', () => {
  const st = newRound(seeded(6));
  st.food = [];
  // Put amber's body straight across teal's path.
  const [x, y] = st.snakes[0].body[0];
  st.snakes[1].body = [[x + 2, y - 2], [x + 2, y - 1], [x + 2, y], [x + 2, y + 1], [x + 2, y + 2], [x + 2, y + 3]];
  st.snakes[1].prev = st.snakes[1].body.map((c) => [...c]);
  st.snakes[1].dir = 'up';
  steps(st, 2);
  assert.ok(st.over);
  assert.equal(st.result.winner, 1);
  assert.equal(st.result.reason, 'other');
});

test('a head-on crash is a draw', () => {
  const st = newRound(seeded(7));
  st.food = [];
  st.snakes[0].body = [[10, 10], [9, 10], [8, 10], [7, 10]];
  st.snakes[1].body = [[12, 10], [13, 10], [14, 10], [15, 10]];
  steps(st, 1);
  assert.ok(st.over);
  assert.equal(st.result.winner, null);
});

test('reaching the finish length wins the round', () => {
  const st = newRound(seeded(8));
  st.food = [];
  st.snakes[0].grow = FINISH_LENGTH - START_LENGTH;
  steer(st, 0, 'up');
  steps(st, 9);
  steer(st, 0, 'right');
  steps(st, 4);
  assert.ok(st.over, 'round ended');
  assert.deepEqual(st.result, { winner: 0, reason: 'finish' });
  assert.equal(length(st.snakes[0]), FINISH_LENGTH);
});

test('dash doubles speed for a while, once per round', () => {
  const st = newRound(seeded(9));
  st.food = [];
  steer(st, 0, 'up');
  const x0 = st.snakes[0].body[0][1];
  assert.ok(dash(st, 0));
  assert.equal(dash(st, 0), false, 'only once');
  for (let i = 0; i < DASH_SUBS; i++) tick(st);
  assert.equal(x0 - st.snakes[0].body[0][1], DASH_SUBS);
});

test('the edge closes after the grace period and stops at the minimum size', () => {
  assert.equal(ringsAt(CLOSE_AFTER - 1), 0);
  assert.equal(ringsAt(CLOSE_AFTER), 1);
  assert.equal(ringsAt(CLOSE_AFTER + CLOSE_EVERY), 2);
  assert.equal(ringsAt(1e9), (SIZE - MIN_SIZE) / 2);
});

test('the computer never walks into a wall it can avoid', () => {
  for (const level of ['easy', 'medium', 'hard']) {
    const rng = seeded(11);
    const st = newRound(rng);
    st.snakes[1].body = [[0, 5], [1, 5], [2, 5], [3, 5]];
    st.snakes[1].dir = 'left';
    const d = botMove(st, 1, level, rng);
    assert.notEqual(d, 'left', level);
    assert.notEqual(d, 'right', level);
  }
});

test('two computers play whole rounds that end', () => {
  for (let seed = 1; seed <= 12; seed++) {
    const rng = seeded(seed);
    const st = newRound(rng);
    let n = 0;
    while (!st.over && n < 20000) {
      for (const seat of [0, 1]) {
        const sn = st.snakes[seat];
        if (sn.alive && sn.phase + 1 >= STEP) {
          sn.queue = [];
          steer(st, seat, botMove(st, seat, seat ? 'hard' : 'medium', rng));
        }
      }
      tick(st, rng);
      n++;
    }
    assert.ok(st.over, `seed ${seed} finished`);
  }
});
