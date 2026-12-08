/**
 * Mancala, Kalah rules: a rules module for the Wire (see wire/engine.js).
 * Each player has six pits and a store, four stones in every pit to start.
 * On your turn, pick up every stone in one of your pits and sow them one
 * at a time counterclockwise into the following pits and your own store,
 * never the other player's store.
 *
 *   Last stone in your store: you move again.
 *   Last stone in an empty pit of yours, with stones opposite: capture
 *   those stones and the last one into your store.
 *   When either side has no stones left in its pits, each player takes the
 *   stones left on their own side. More stones in your store wins.
 *
 * Pits: 0 to 5 are seat 0's (left to right from its side), 6 its store;
 * 7 to 12 seat 1's, 13 its store. Pit i faces pit 12 - i.
 */

export const PITS = 6;
export const START = 4;
export const STORE = [6, 13];
const TOTAL = PITS * 2 * START;

export const pitIndex = (seat, pit) => seat * 7 + pit;
const ownPit = (seat, i) => i >= seat * 7 && i < seat * 7 + PITS;
const sideEmpty = (pits, seat) => pits.slice(seat * 7, seat * 7 + PITS).every((n) => n === 0);

/** Sow from one of seat's pits. Returns the new pits and what happened, for the page to replay. */
export function sow(pits, seat, pit) {
  const next = pits.slice();
  let i = pitIndex(seat, pit);
  let hand = next[i];
  next[i] = 0;
  const path = [];
  const skip = STORE[1 - seat];
  while (hand > 0) {
    i = (i + 1) % 14;
    if (i === skip) continue;
    next[i]++;
    hand--;
    path.push(i);
  }
  let capture = null;
  const opposite = 12 - i;
  if (ownPit(seat, i) && next[i] === 1 && next[opposite] > 0) {
    capture = { at: i, from: opposite, count: next[opposite] + 1 };
    next[STORE[seat]] += next[opposite] + 1;
    next[i] = 0;
    next[opposite] = 0;
  }
  const extra = i === STORE[seat];
  let sweep = null;
  if (sideEmpty(next, 0) || sideEmpty(next, 1)) {
    sweep = [0, 0];
    for (const s of [0, 1]) {
      for (let k = 0; k < PITS; k++) {
        const j = pitIndex(s, k);
        sweep[s] += next[j];
        next[STORE[s]] += next[j];
        next[j] = 0;
      }
    }
  }
  return { pits: next, path, capture, extra, sweep };
}

// ─── The house: alpha-beta, an extra turn is the same player moving again ──

function legal(pits, seat) {
  const out = [];
  for (let k = 0; k < PITS; k++) if (pits[pitIndex(seat, k)] > 0) out.push(k);
  return out;
}

const over = (pits) => pits[STORE[0]] + pits[STORE[1]] === TOTAL;

class Search {
  constructor(budget) {
    this.budget = budget;
    this.nodes = 0;
    this.out = false;
  }

  /** Value of the position for `me`, with `seat` to move. */
  value(pits, seat, me, depth, alpha, beta) {
    if (++this.nodes > this.budget) {
      this.out = true;
      return 0;
    }
    if (over(pits) || depth === 0) return this.evaluate(pits, me);
    const moves = legal(pits, seat);
    // Moves that end in the store first: they are often best and keep the turn.
    moves.sort((a, b) => ((pits[pitIndex(seat, b)] === PITS - b ? 1 : 0) - (pits[pitIndex(seat, a)] === PITS - a ? 1 : 0)));
    const maximize = seat === me;
    let best = maximize ? -Infinity : Infinity;
    for (const k of moves) {
      const r = sow(pits, seat, k);
      const v = this.value(r.pits, r.extra && !over(r.pits) ? seat : 1 - seat, me, depth - 1, alpha, beta);
      if (this.out) return 0;
      if (maximize) {
        best = Math.max(best, v);
        alpha = Math.max(alpha, v);
      } else {
        best = Math.min(best, v);
        beta = Math.min(beta, v);
      }
      if (beta <= alpha) break;
    }
    return best;
  }

  evaluate(pits, me) {
    const diff = pits[STORE[me]] - pits[STORE[1 - me]];
    if (over(pits)) return diff * 1000;
    // Stones on your side tend to end up yours.
    let side = 0;
    for (let k = 0; k < PITS; k++) side += pits[pitIndex(me, k)] - pits[pitIndex(1 - me, k)];
    return diff * 4 + side;
  }
}

const LEVELS = {
  easy: { depth: 1, budget: 500, wander: 0.45 },
  medium: { depth: 4, budget: 20_000, wander: 0.08 },
  hard: { depth: 12, budget: 250_000, wander: 0 },
};

function botMove(state, seat, rng, level) {
  const cfg = LEVELS[level] || LEVELS.medium;
  const moves = legal(state.pits, seat);
  if (rng() < cfg.wander) return { pit: moves[Math.floor(rng() * moves.length)] };
  let scores = null;
  // Deepen until the budget runs out; keep the last depth that finished.
  for (let d = 1; d <= cfg.depth; d++) {
    const search = new Search(cfg.budget);
    const s = moves.map((k) => {
      const r = sow(state.pits, seat, k);
      return { k, v: search.value(r.pits, r.extra && !over(r.pits) ? seat : 1 - seat, seat, d - 1, -Infinity, Infinity) };
    });
    if (search.out) break;
    scores = s;
  }
  if (!scores) return { pit: moves[0] };
  const best = Math.max(...scores.map((x) => x.v));
  const top = scores.filter((x) => x.v === best);
  return { pit: top[Math.floor(rng() * top.length)].k };
}

// ─── The rules module ───────────────────────────────────────────────────

export default {
  id: 'mancala',
  title: 'Mancala',
  hidden: false,
  levels: [
    { id: 'easy', name: 'Easy' },
    { id: 'medium', name: 'Medium' },
    { id: 'hard', name: 'Hard' },
  ],

  setup({ first }) {
    const pits = new Array(14).fill(START);
    pits[STORE[0]] = 0;
    pits[STORE[1]] = 0;
    return { pits, turn: first, lead: first, moves: 0, last: null, over: false };
  },

  toMove(state) {
    return state.over ? [] : [state.turn];
  },

  check(state, seat, move) {
    const pit = move && move.pit;
    if (!Number.isInteger(pit) || pit < 0 || pit >= PITS) return { ok: false, error: 'Pick one of your pits.' };
    if (state.pits[pitIndex(seat, pit)] === 0) return { ok: false, error: 'That pit is empty.' };
    return { ok: true, move: { pit } };
  },

  resolve(state, moves) {
    const seat = state.turn;
    const pit = moves[seat].pit;
    const r = sow(state.pits, seat, pit);
    const done = over(r.pits);
    return {
      ...state,
      pits: r.pits,
      turn: r.extra && !done ? seat : 1 - seat,
      moves: state.moves + 1,
      last: { seat, pit, path: r.path, capture: r.capture, extra: r.extra && !done, sweep: r.sweep },
      over: done,
    };
  },

  result(state) {
    if (!state.over) return null;
    const a = state.pits[STORE[0]];
    const b = state.pits[STORE[1]];
    return { winner: a === b ? null : a > b ? 0 : 1, reason: 'stones' };
  },

  bot(state, seat, rng, memory, level) {
    return botMove(state, seat, rng, level);
  },
};
