/**
 * Reversi on an 8x8 board. Each move places a disc so that it closes off one
 * or more straight lines of the other player's discs, which all flip. A
 * player with no legal move passes; when neither can move, more discs wins.
 *
 * The board is a 64-character string: '.' empty, '0' or '1' a seat's disc,
 * row by row from the top (a8 .. h8, then a7 ..). The seat that leads moves
 * first and starts with the discs on d5 and e4.
 *
 * Pure rules: no DOM, no network, no clock.
 */

export const N = 8;
const DIRS = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1], [0, 1],
  [1, -1], [1, 0], [1, 1],
];

export const cellName = (i) => `${'abcdefgh'[i % N]}${N - Math.floor(i / N)}`;

/** The discs a move at `at` would flip for `seat`, or [] if it is not legal. */
export function flipsFor(board, seat, at) {
  if (board[at] !== '.') return [];
  const me = String(seat);
  const r0 = Math.floor(at / N);
  const c0 = at % N;
  const out = [];
  for (const [dr, dc] of DIRS) {
    const line = [];
    let r = r0 + dr;
    let c = c0 + dc;
    while (r >= 0 && r < N && c >= 0 && c < N) {
      const ch = board[r * N + c];
      if (ch === '.') break;
      if (ch === me) {
        out.push(...line);
        break;
      }
      line.push(r * N + c);
      r += dr;
      c += dc;
    }
  }
  return out;
}

/** True if a move at `at` flips anything: stops at the first line it finds. */
function canFlip(board, me, at) {
  const r0 = Math.floor(at / N);
  const c0 = at % N;
  for (const [dr, dc] of DIRS) {
    let r = r0 + dr;
    let c = c0 + dc;
    let seen = false;
    while (r >= 0 && r < N && c >= 0 && c < N) {
      const ch = board[r * N + c];
      if (ch === '.') break;
      if (ch === me) {
        if (seen) return true;
        break;
      }
      seen = true;
      r += dr;
      c += dc;
    }
  }
  return false;
}

export function legalMoves(board, seat) {
  const me = String(seat);
  const out = [];
  for (let i = 0; i < N * N; i++) if (board[i] === '.' && canFlip(board, me, i)) out.push(i);
  return out;
}

export function place(board, seat, at, flips = flipsFor(board, seat, at)) {
  const b = board.split('');
  b[at] = String(seat);
  for (const f of flips) b[f] = String(seat);
  return b.join('');
}

export const count = (board, seat) => {
  let n = 0;
  for (const ch of board) if (ch === String(seat)) n++;
  return n;
};

// ─── The house ─────────────────────────────────────────────────────────────

/** Square values: corners are gold, the squares next to them are traps. */
const WEIGHT = [
  120, -25, 20, 6, 6, 20, -25, 120,
  -25, -45, -4, -4, -4, -4, -45, -25,
  20, -4, 2, 1, 1, 2, -4, 20,
  6, -4, 1, 0, 0, 1, -4, 6,
  6, -4, 1, 0, 0, 1, -4, 6,
  20, -4, 2, 1, 1, 2, -4, 20,
  -25, -45, -4, -4, -4, -4, -45, -25,
  120, -25, 20, 6, 6, 20, -25, 120,
];
const CORNER_OF = { 1: 0, 8: 0, 9: 0, 6: 7, 15: 7, 14: 7, 48: 56, 57: 56, 49: 56, 55: 63, 62: 63, 54: 63 };

class Search {
  constructor(budget, ms) {
    this.budget = budget;
    this.nodes = 0;
    // A time cap too, so a slow phone never stalls for long.
    this.deadline = Date.now() + ms;
  }

  spent() {
    return this.nodes > this.budget || ((this.nodes & 255) === 0 && Date.now() > this.deadline && (this.nodes = this.budget + 1));
  }

  evaluate(board, seat) {
    const me = String(seat);
    const them = String(1 - seat);
    let pos = 0;
    let mine = 0;
    let theirs = 0;
    for (let i = 0; i < 64; i++) {
      const ch = board[i];
      if (ch === '.') continue;
      // A trap square stops counting against you once its corner is taken.
      let w = WEIGHT[i];
      const corner = CORNER_OF[i];
      if (corner !== undefined && board[corner] !== '.') w = 4;
      if (ch === me) {
        pos += w;
        mine++;
      } else if (ch === them) {
        pos -= w;
        theirs++;
      }
    }
    const empties = 64 - mine - theirs;
    const mob = legalMoves(board, seat).length - legalMoves(board, 1 - seat).length;
    const discs = empties < 14 ? (mine - theirs) * (14 - empties) : 0;
    return pos + mob * 8 + discs;
  }

  /** Negamax with alpha-beta; a pass keeps the depth. */
  search(board, seat, depth, alpha, beta, passed) {
    this.nodes++;
    const moves = legalMoves(board, seat);
    if (!moves.length) {
      if (passed) {
        const d = count(board, seat) - count(board, 1 - seat);
        return d * 10000;
      }
      return -this.search(board, 1 - seat, depth, -beta, -alpha, true);
    }
    if (depth <= 0 || this.spent()) return this.evaluate(board, seat);
    moves.sort((a, b) => WEIGHT[b] - WEIGHT[a]);
    let best = -Infinity;
    for (const m of moves) {
      const v = -this.search(place(board, seat, m), 1 - seat, depth - 1, -beta, -alpha, false);
      if (v > best) best = v;
      if (v > alpha) alpha = v;
      if (alpha >= beta) break;
    }
    return best;
  }

  /** Iterative deepening at the root: each finished depth replaces the last answer. */
  choose(board, seat, maxDepth, rng) {
    const moves = legalMoves(board, seat);
    if (moves.length === 1) return { at: moves[0], scores: [[moves[0], 0]] };
    let scored = moves.map((m) => [m, WEIGHT[m]]);
    for (let depth = 1; depth <= maxDepth; depth++) {
      const out = [];
      let alpha = -Infinity;
      for (const [m] of scored) {
        const v = -this.search(place(board, seat, m), 1 - seat, depth - 1, -Infinity, -alpha + 1, false);
        out.push([m, v + rng() * 0.5]);
        if (v > alpha) alpha = v;
      }
      if (this.nodes > this.budget && depth > 1) break;
      scored = out.sort((a, b) => b[1] - a[1]);
    }
    return { at: scored[0][0], scores: scored };
  }
}

const LEVELS = {
  easy: { name: 'Easy', depth: 1, budget: 2000, ms: 100, wander: 0.4 },
  medium: { name: 'Medium', depth: 3, budget: 30000, ms: 300, wander: 0.08 },
  hard: { name: 'Hard', depth: 6, budget: 150000, ms: 700, wander: 0, endgame: 12 },
};

export function bestMove(board, seat, rng, level = 'medium') {
  const L = LEVELS[level] || LEVELS.medium;
  const moves = legalMoves(board, seat);
  if (!moves.length) return null;
  if (L.wander && rng() < L.wander) return moves[Math.floor(rng() * moves.length)];
  const empties = [...board].filter((c) => c === '.').length;
  const depth = L.endgame && empties <= L.endgame ? empties : L.depth;
  return new Search(L.budget, L.ms).choose(board, seat, depth, rng).at;
}

// ─── The rules module ──────────────────────────────────────────────────────

function startBoard(first) {
  const b = new Array(64).fill('.');
  const a = String(first);
  const z = String(1 - first);
  // d5 and e4 for the seat that leads, d4 and e5 for the other.
  b[3 * N + 3] = a; // d5
  b[3 * N + 4] = z; // e5
  b[4 * N + 3] = z; // d4
  b[4 * N + 4] = a; // e4
  return b.join('');
}

export default {
  id: 'reversi',
  title: 'Reversi',
  hidden: false,
  levels: Object.entries(LEVELS).map(([id, l]) => ({ id, name: l.name })),

  setup({ first }) {
    return { board: startBoard(first), turn: first, lead: first, moves: 0, last: null, over: false };
  },

  toMove(state) {
    return state.over ? [] : [state.turn];
  },

  check(state, seat, move) {
    if (state.over || seat !== state.turn) return { ok: false, error: 'It is not your move.' };
    const at = move && Number.isInteger(move.at) ? move.at : -1;
    if (at < 0 || at >= 64) return { ok: false, error: 'Pick a square on the board.' };
    if (!flipsFor(state.board, seat, at).length) return { ok: false, error: 'That square flips nothing.' };
    return { ok: true, move: { at } };
  },

  resolve(state, moves) {
    const seat = state.turn;
    const at = moves[seat].at;
    const flips = flipsFor(state.board, seat, at);
    const board = place(state.board, seat, at, flips);
    const other = 1 - seat;
    let turn = other;
    let passed = null;
    let over = false;
    if (!legalMoves(board, other).length) {
      if (legalMoves(board, seat).length) {
        turn = seat;
        passed = other;
      } else over = true;
    }
    return { ...state, board, turn, moves: state.moves + 1, last: { seat, at, flips, passed }, over };
  },

  result(state) {
    if (!state.over) return null;
    const a = count(state.board, 0);
    const b = count(state.board, 1);
    if (a === b) return { winner: null, reason: 'discs' };
    return { winner: a > b ? 0 : 1, reason: 'discs' };
  },

  bot(state, seat, rng, memory, level) {
    return { at: bestMove(state.board, seat, rng, level) };
  },
};
