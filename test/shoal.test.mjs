import test from 'node:test';
import assert from 'node:assert/strict';
import { SIZE, CELLS, LINES, SHAPES, at, turn, turns, fits, fitsAnywhere, slide, newGame, place, tideGap } from '../shoal/rules.js';

function seeded(seed) {
  let a = seed >>> 0 || 1;
  return () => {
    a ^= a << 13;
    a ^= a >>> 17;
    a ^= a << 5;
    return (a >>> 0) / 0x100000000;
  };
}
const empty = () => new Array(SIZE * SIZE).fill(0);
const one = (g, board, name = 'I1') => ({ ...g, board, queue: g.queue.map(() => ({ name, cells: SHAPES[name] })) });

test('the flat has 37 cells and lines of 3, 5 and 7', () => {
  assert.equal(CELLS.length, 37);
  assert.deepEqual(LINES.filter((_, i) => i % 2 === 0).map((l) => l.length), [3, 5, 7, 7, 7, 5, 3]);
});

test('four turns bring every shape back', () => {
  for (const cells of Object.values(SHAPES)) {
    const key = (c) => c.map(String).sort().join(' ');
    assert.equal(key(turn(turn(turn(turn(cells))))), key(cells));
  }
  assert.equal(turns(SHAPES.O4).length, 1);
  assert.equal(turns(SHAPES.L4).length, 4);
});

test('a full line clears, scores and builds the streak', () => {
  const board = empty();
  board[at(2, 0)] = board[at(3, 0)] = 1;
  const { game } = place(one(newGame(seeded(1)), board), 0, 4, 0, seeded(2));
  assert.equal(game.score, 1 + 3 * 2);
  assert.equal(game.streak, 2);
  assert.ok(game.board.every((v) => !v));
});

test('the tide moves each tile one space at most, and stops at the edge', () => {
  const board = empty();
  board[at(3, 2)] = board[at(3, 3)] = board[at(3, 6)] = 1;
  const { board: ebb, moves } = slide(board, true);
  assert.deepEqual(CELLS.filter(([x, y]) => ebb[at(x, y)]), [[3, 3], [3, 4], [3, 6]]);
  assert.equal(moves.length, 2);
  board[at(0, 4)] = 1;
  assert.equal(slide(board, true).board[at(0, 4)], 1, 'the cut corner holds a tile');
});

test('a line the tide completes scores triple and leaves the streak alone', () => {
  const board = empty();
  board[at(2, 5)] = board[at(3, 6)] = board[at(4, 6)] = 1;
  const g = { ...one(newGame(seeded(1)), board), toTide: 1 };
  const { game, events } = place(g, 0, 3, 2, seeded(2));
  assert.equal(game.score, 1 + 3 * 6);
  assert.equal(game.streak, 1);
  assert.equal(game.ebb, false);
  assert.equal(game.toTide, tideGap(0));
  assert.deepEqual(events.map((e) => e.type), ['place', 'tide', 'clear']);
});

test('a bent shape can hang over a cut corner', () => {
  const board = empty();
  for (const [x, y] of CELLS) board[at(x, y)] = 1;
  for (const [x, y] of [[2, 0], [3, 0], [1, 1], [2, 1]]) board[at(x, y)] = 0;
  assert.ok(fitsAnywhere(board, SHAPES.S4));
});

test('a shape that does not fit is refused', () => {
  const g = one(newGame(seeded(1)), empty());
  assert.equal(place(g, 0, 0, 0), null);
  assert.equal(place(g, 2, 3, 3), null);
});

test('whole games keep their counts straight and only end when nothing fits', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const rng = seeded(seed * 7919);
    let g = newGame(rng);
    while (!g.over && g.placed < 400) {
      const moves = [];
      for (const slot of [0, 1]) for (const cells of turns(g.queue[slot].cells)) for (let x = 0; x < SIZE; x++) for (let y = 0; y < SIZE; y++) if (fits(g.board, cells, x, y)) moves.push([slot, cells, x, y]);
      assert.ok(moves.length, "a live run always has a move");
      const [slot, cells, x, y] = moves[Math.floor(rng() * moves.length)];
      const queue = g.queue.slice();
      queue[slot] = { ...queue[slot], cells };
      const next = place({ ...g, queue }, slot, x, y, rng).game;
      assert.ok(next.score > g.score);
      assert.equal(next.queue.length, 4);
      assert.ok(next.board.every((v, i) => !v || CELLS.some(([a, b]) => at(a, b) === i)));
      assert.ok(LINES.every((l) => !l.every(([a, b]) => next.board[at(a, b)])), 'no full line is left behind');
      g = next;
    }
    if (g.over) assert.ok(!g.queue.slice(0, 2).some((p) => fitsAnywhere(g.board, p.cells)));
  }
});
