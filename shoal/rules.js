// Shoal's rules: the board, the pieces, the tide and the score. No DOM here, so
// test/shoal.test.mjs can play whole games in Node.

export const SIZE = 7;
export const MAX_STREAK = 5;

const CUT = 2; // how far each corner is cut back
export const onBoard = (x, y) => {
  if (x < 0 || y < 0 || x >= SIZE || y >= SIZE) return false;
  const fromSide = Math.min(x, SIZE - 1 - x);
  const fromEnd = Math.min(y, SIZE - 1 - y);
  return fromSide + fromEnd >= CUT;
};
export const at = (x, y) => y * SIZE + x;

export const CELLS = [];
for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) if (onBoard(x, y)) CELLS.push([x, y]);

// Every full row and column counts, whatever its length.
export const LINES = [];
for (let i = 0; i < SIZE; i++) {
  LINES.push(CELLS.filter(([, y]) => y === i));
  LINES.push(CELLS.filter(([x]) => x === i));
}

export const SHAPES = {
  I1: [[0, 0]],
  I2: [[0, 0], [1, 0]],
  I3: [[0, 0], [1, 0], [2, 0]],
  V3: [[0, 0], [0, 1], [1, 1]],
  I4: [[0, 0], [1, 0], [2, 0], [3, 0]],
  O4: [[0, 0], [1, 0], [0, 1], [1, 1]],
  L4: [[0, 0], [0, 1], [0, 2], [1, 2]],
  J4: [[1, 0], [1, 1], [1, 2], [0, 2]],
  T4: [[0, 0], [1, 0], [2, 0], [1, 1]],
  S4: [[1, 0], [2, 0], [0, 1], [1, 1]],
  Z4: [[0, 0], [1, 0], [1, 1], [2, 1]],
};
const NAMES = Object.keys(SHAPES);

/** A quarter turn clockwise, moved back to the top left. */
export function turn(cells) {
  const h = Math.max(...cells.map(([, y]) => y));
  return cells.map(([x, y]) => [h - y, x]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
}

export function turns(cells) {
  const out = [];
  const seen = new Set();
  for (let i = 0, c = cells; i < 4; i++, c = turn(c)) {
    const key = c.map(String).sort().join(" ");
    if (!seen.has(key)) { seen.add(key); out.push(c); }
  }
  return out;
}

export const fits = (board, cells, ox, oy) =>
  cells.every(([x, y]) => onBoard(ox + x, oy + y) && !board[at(ox + x, oy + y)]);

export function fitsAnywhere(board, cells) {
  // Every space on the 7 by 7 grid, cut corners too: a bent shape can hang over one.
  return turns(cells).some((c) => board.some((_, i) => fits(board, c, i % SIZE, Math.floor(i / SIZE))));
}

/** Small pieces come up more often early on, four-cell ones later. */
export function draw(score, rng) {
  const t = Math.min(1, score / 2500);
  const weight = (name) => (SHAPES[name].length < 4 ? 3.4 - 2.8 * t : 1.8 + 2 * t);
  let r = rng() * NAMES.reduce((sum, name) => sum + weight(name), 0);
  for (const name of NAMES) if ((r -= weight(name)) < 0) return { name, cells: SHAPES[name] };
  return { name: "I1", cells: SHAPES.I1 };
}

/** Placements between tides. */
export const tideGap = (score) => (score >= 2000 ? 3 : score >= 600 ? 4 : 5);

/** Placements to refill the lifeline. It takes longer as the score climbs. */
export const chargeTime = (score) => (score >= 2000 ? 30 : score >= 600 ? 14 : 8);

export function newGame(rng = Math.random) {
  return {
    board: new Array(SIZE * SIZE).fill(0),
    queue: [draw(0, rng), draw(0, rng), draw(0, rng), draw(0, rng)], // two to play, two to come
    score: 0,
    streak: 1,
    lines: 0,
    placed: 0,
    toTide: tideGap(0),
    ebb: true, // ebb runs south, flood runs north
    charge: 1, // the lifeline, from 0 to 1
    over: false,
  };
}

export const fullLines = (board) => LINES.filter((line) => line.every(([x, y]) => board[at(x, y)]));

/** Where each tile ends up: a list of [x, from, to] and the board afterwards. */
export function slide(board, ebb) {
  const next = board.slice();
  const moves = [];
  const step = ebb ? 1 : -1;
  for (let x = 0; x < SIZE; x++) {
    for (let i = 0; i < SIZE; i++) {
      const y = ebb ? SIZE - 1 - i : i;
      if (!next[at(x, y)] || !onBoard(x, y + step) || next[at(x, y + step)]) continue;
      next[at(x, y + step)] = 1;
      next[at(x, y)] = 0;
      moves.push([x, y, y + step]);
    }
  }
  return { board: next, moves };
}

function clear(board, lines) {
  const cells = [...new Set(lines.flat().map(([x, y]) => at(x, y)))];
  const next = board.slice();
  for (const i of cells) next[i] = 0;
  return { board: next, cells };
}

/**
 * Places a rack piece (slot 0 or 1). Returns the new game and the events to
 * animate, or null when it does not fit.
 */
export function place(game, slot, ox, oy, rng = Math.random) {
  const piece = game.queue[slot];
  if (game.over || slot > 1 || !piece || !fits(game.board, piece.cells, ox, oy)) return null;
  const g = { ...game, board: game.board.slice(), queue: game.queue.slice() };
  const events = [];
  for (const [x, y] of piece.cells) g.board[at(ox + x, oy + y)] = 1;
  g.score += piece.cells.length;
  g.placed++;
  events.push({ type: "place", cells: piece.cells.map(([x, y]) => at(ox + x, oy + y)), board: g.board });

  const lines = fullLines(g.board);
  if (lines.length) {
    const done = clear(g.board, lines);
    const points = done.cells.length * 2 * lines.length * g.streak;
    g.board = done.board;
    g.score += points;
    g.lines += lines.length;
    events.push({ type: "clear", lines, cells: done.cells, points, streak: g.streak, board: g.board });
    g.streak = Math.min(MAX_STREAK, g.streak + 1);
  } else {
    g.streak = 1;
  }

  g.toTide--;
  if (g.toTide <= 0) {
    const slid = slide(g.board, g.ebb);
    events.push({ type: "tide", ebb: g.ebb, moves: slid.moves, board: slid.board });
    g.board = slid.board;
    const washed = fullLines(g.board);
    if (washed.length) {
      const done = clear(g.board, washed);
      const points = done.cells.length * 6 * washed.length;
      g.board = done.board;
      g.score += points;
      g.lines += washed.length;
      events.push({ type: "clear", tide: true, lines: washed, cells: done.cells, points, board: g.board });
    }
    g.ebb = !g.ebb;
    g.toTide = tideGap(g.score);
  }

  g.queue.splice(slot, 1);
  g.queue.push(draw(g.score, rng));
  g.charge = Math.min(1, g.charge + 1 / chargeTime(g.score) + 1e-9);

  if (!g.queue.slice(0, 2).some((p) => fitsAnywhere(g.board, p.cells))) {
    const rescue = g.charge >= 1 && NAMES
      .filter((name) => fitsAnywhere(g.board, SHAPES[name]))
      .sort((a, b) => SHAPES[b].length - SHAPES[a].length)[0];
    if (rescue) {
      g.queue[1] = { name: rescue, cells: SHAPES[rescue] };
      g.charge = 0;
      events.push({ type: "rescue" });
    } else {
      g.over = true;
      events.push({ type: "over" });
    }
  }
  return { game: g, events };
}

export function turnPiece(game, slot) {
  const queue = game.queue.slice();
  queue[slot] = { ...queue[slot], cells: turn(queue[slot].cells) };
  return { ...game, queue };
}
