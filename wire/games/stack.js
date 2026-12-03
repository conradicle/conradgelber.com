/**
 * Stack Four: a rules module for the Wire (see wire/engine.js). Seven
 * columns, six rows. Players take turns dropping a disc into a column; it
 * falls to the lowest open cell. Four in a row across, up or diagonally
 * wins. A full board is a draw. The seat that leads alternates on rematch.
 */

export const COLS = 7;
export const ROWS = 6;
const CELLS = COLS * ROWS;
/** Cell index: column * ROWS + row, row 0 at the bottom. */
export const at = (c, r) => c * ROWS + r;

/** Every line of four cells on the board, computed once. */
const LINES = [];
for (let c = 0; c < COLS; c++) {
  for (let r = 0; r < ROWS; r++) {
    for (const [dc, dr] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
      const ec = c + 3 * dc;
      const er = r + 3 * dr;
      if (ec < 0 || ec >= COLS || er < 0 || er >= ROWS) continue;
      LINES.push([0, 1, 2, 3].map((k) => at(c + k * dc, r + k * dr)));
    }
  }
}
/** The lines through each cell, for quick win checks. */
const LINES_AT = Array.from({ length: CELLS }, () => []);
for (const line of LINES) for (const i of line) LINES_AT[i].push(line);

function heightOf(cells, c) {
  let r = 0;
  while (r < ROWS && cells[at(c, r)] !== -1) r++;
  return r;
}

function winLine(cells, i) {
  const s = cells[i];
  for (const line of LINES_AT[i]) if (line.every((k) => cells[k] === s)) return line;
  return null;
}

// ─── Bot: negamax with alpha-beta ───────────────────────────────────────

const ORDER = [3, 2, 4, 1, 5, 0, 6];
const WIN = 1_000_000;

/** Lines that only one side can still use, weighted by how full they are. */
function evaluate(cells, me) {
  let score = 0;
  for (const line of LINES) {
    let mine = 0;
    let theirs = 0;
    for (const k of line) {
      const v = cells[k];
      if (v === me) mine++;
      else if (v !== -1) theirs++;
    }
    if (mine && theirs) continue;
    if (mine === 3) score += 50;
    else if (mine === 2) score += 6;
    else if (mine === 1) score += 1;
    else if (theirs === 3) score -= 50;
    else if (theirs === 2) score -= 6;
    else if (theirs === 1) score -= 1;
  }
  for (let r = 0; r < ROWS; r++) {
    const v = cells[at(3, r)];
    if (v === me) score += 4;
    else if (v !== -1) score -= 4;
  }
  return score;
}

class Search {
  constructor(cells, budget) {
    this.cells = Int8Array.from(cells);
    this.h = Int8Array.from({ length: COLS }, (_, c) => heightOf(this.cells, c));
    this.filled = this.cells.reduce((n, v) => n + (v !== -1 ? 1 : 0), 0);
    this.nodes = 0;
    this.budget = budget;
    this.out = false;
  }

  negamax(depth, alpha, beta, me) {
    if (++this.nodes > this.budget) {
      this.out = true;
      return 0;
    }
    if (this.filled === CELLS) return 0;
    if (depth === 0) return evaluate(this.cells, me);
    let best = -Infinity;
    for (const c of ORDER) {
      const r = this.h[c];
      if (r >= ROWS) continue;
      const i = at(c, r);
      this.cells[i] = me;
      this.h[c]++;
      this.filled++;
      const score = winLine(this.cells, i) ? WIN + depth : -this.negamax(depth - 1, -beta, -alpha, 1 - me);
      this.cells[i] = -1;
      this.h[c]--;
      this.filled--;
      if (this.out) return 0;
      if (score > best) best = score;
      if (best > alpha) alpha = best;
      if (alpha >= beta) break;
    }
    return best;
  }

  /** Scores for every legal column at this depth, or null if the budget ran out. */
  rootScores(depth, me) {
    const scores = [];
    for (const c of ORDER) {
      const r = this.h[c];
      if (r >= ROWS) continue;
      const i = at(c, r);
      this.cells[i] = me;
      this.h[c]++;
      this.filled++;
      const s = winLine(this.cells, i) ? WIN + depth : -this.negamax(depth - 1, -Infinity, Infinity, 1 - me);
      this.cells[i] = -1;
      this.h[c]--;
      this.filled--;
      if (this.out) return null;
      scores.push({ c, s });
    }
    return scores;
  }
}

/**
 * Levels set how far ahead the house looks and how often it settles for a
 * near-best column. Node budgets keep each move to a few milliseconds of CPU
 * on the Worker's free plan.
 */
const LEVELS = {
  easy: { depth: 2, budget: 2_000, slack: 40, wander: 0.35 },
  medium: { depth: 4, budget: 8_000, slack: 8, wander: 0.1 },
  hard: { depth: 9, budget: 40_000, slack: 0, wander: 0 },
};

function botMove(state, seat, rng, level) {
  const cfg = LEVELS[level] || LEVELS.medium;
  const search = new Search(state.cells, cfg.budget);
  let scores = null;
  for (let d = 1; d <= cfg.depth; d++) {
    const s = search.rootScores(d, seat);
    if (!s) break;
    scores = s;
    if (s.some((x) => x.s >= WIN)) break;
  }
  if (!scores) {
    const open = ORDER.filter((c) => heightOf(state.cells, c) < ROWS);
    return { col: open[0] };
  }
  const best = Math.max(...scores.map((x) => x.s));
  // Never wander out of a win or into a loss the search can see.
  const safe = scores.filter((x) => x.s > -WIN / 2);
  let pool = scores.filter((x) => x.s >= best - cfg.slack);
  if (best < WIN && cfg.wander && rng() < cfg.wander && safe.length) pool = safe;
  return { col: pool[Math.floor(rng() * pool.length)].c };
}

// ─── The rules module ───────────────────────────────────────────────────

export default {
  id: 'stack',
  title: 'Stack Four',
  hidden: false,
  levels: [
    { id: 'easy', name: 'Easy' },
    { id: 'medium', name: 'Medium' },
    { id: 'hard', name: 'Hard' },
  ],

  setup({ first }) {
    return { cells: new Array(CELLS).fill(-1), turn: first, lead: first, moves: [], win: null };
  },

  toMove(state) {
    if (state.win || state.moves.length >= CELLS) return [];
    return [state.turn];
  },

  check(state, seat, move) {
    const col = move && move.col;
    if (!Number.isInteger(col) || col < 0 || col >= COLS) return { ok: false, error: 'Pick a column.' };
    if (heightOf(state.cells, col) >= ROWS) return { ok: false, error: 'That column is full.' };
    return { ok: true, move: { col } };
  },

  resolve(state, moves) {
    const seat = state.turn;
    const col = moves[seat].col;
    const row = heightOf(state.cells, col);
    const cells = state.cells.slice();
    const i = at(col, row);
    cells[i] = seat;
    const line = winLine(cells, i);
    return {
      ...state,
      cells,
      turn: 1 - seat,
      moves: [...state.moves, { seat, col, row }],
      win: line ? { seat, line } : null,
    };
  },

  result(state) {
    if (state.win) return { winner: state.win.seat, reason: 'four' };
    if (state.moves.length >= CELLS) return { winner: null, reason: 'draw' };
    return null;
  },

  bot(state, seat, rng, memory, level) {
    return botMove(state, seat, rng, level);
  },
};
