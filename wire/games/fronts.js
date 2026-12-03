/**
 * Five Fronts: a rules module for the Wire (see wire/engine.js for the
 * contract). Runs on the room Worker for online play and in the browser for
 * same-device play.
 *
 * Five fronts, each worth points. Each round both players secretly split
 * exactly 10 divisions across them. More divisions on a front takes its
 * points; a tie takes nothing. Seven rounds; most points wins, and a tie on
 * points goes to whoever took more fronts.
 */

export const FRONT_NAMES = ['Ridge', 'Coast', 'Delta', 'Pass', 'Plain'];
export const FRONTS = 5;
export const DIVISIONS = 10;
export const ROUNDS = 7;
/** Each round's five values are drawn from this set, without repeats. */
export const VALUE_SET = [1, 2, 3, 4, 5, 6, 7];

function drawValues(rng) {
  const pool = VALUE_SET.slice();
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, FRONTS);
}

/** Who takes each front: 0, 1 or null for a tie. */
export function frontWinners(a, b) {
  return a.map((n, i) => (n > b[i] ? 0 : n < b[i] ? 1 : null));
}

function checkAllocation(move) {
  const alloc = move && Array.isArray(move.alloc) ? move.alloc : null;
  if (!alloc || alloc.length !== FRONTS) return null;
  let sum = 0;
  for (const n of alloc) {
    if (!Number.isInteger(n) || n < 0 || n > DIVISIONS) return null;
    sum += n;
  }
  return sum === DIVISIONS ? alloc.slice() : null;
}

// ─── Bot ────────────────────────────────────────────────────────────────

/** Rank of each front by value, 0 for the highest. Ties keep board order. */
function ranks(values) {
  const order = values.map((v, i) => [v, i]).sort((x, y) => y[0] - x[0] || x[1] - y[1]);
  const r = new Array(values.length);
  order.forEach(([, i], k) => (r[i] = k));
  return r;
}

/** Spread n divisions by weight, at random (a multinomial draw). */
function scatter(n, weights, rng) {
  const out = new Array(weights.length).fill(0);
  const total = weights.reduce((s, w) => s + w, 0);
  for (let k = 0; k < n; k++) {
    let x = rng() * total;
    let i = 0;
    while (i < weights.length - 1 && x >= weights[i]) x -= weights[i++];
    out[i]++;
  }
  return out;
}

/**
 * What the opponent tends to put on the front of each value rank, from every
 * split of theirs the bot has seen, pulled toward a value-proportional split
 * while there is little to go on.
 */
function profile(history, values) {
  const sum = values.reduce((s, v) => s + v, 0);
  const sorted = values.slice().sort((a, b) => b - a);
  const prior = sorted.map((v) => (DIVISIONS * v) / sum);
  if (history.length === 0) return prior;
  const seen = new Array(FRONTS).fill(0);
  for (const h of history) {
    const r = ranks(h.values);
    h.alloc.forEach((n, i) => (seen[r[i]] += n));
  }
  const trust = history.length / (history.length + 2);
  return prior.map((p, k) => (1 - trust) * p + trust * (seen[k] / history.length));
}

function margin(mine, theirs, values) {
  let m = 0;
  for (let i = 0; i < FRONTS; i++) {
    if (mine[i] > theirs[i]) m += values[i];
    else if (mine[i] < theirs[i]) m -= values[i];
  }
  return m;
}

/**
 * Weighted random play that leans on the opponent's habits: it predicts the
 * opponent's split from their past ones, builds many candidate splits (some
 * that pick a winning set of fronts and put one or two more than the
 * prediction on each, others scattered by value), scores each against
 * plausible opponent splits and picks at random among the best few. That
 * last step keeps it beatable.
 */
function botMove(state, seat, rng, memory) {
  const opp = 1 - seat;
  const { values } = state;
  const history = [
    ...((memory && memory.seen) || []),
    ...state.log.map((r) => ({ values: r.values, alloc: r.alloc[opp] })),
  ];
  const byRank = profile(history, values);
  const r = ranks(values);
  const predicted = values.map((_, i) => byRank[r[i]]);
  const total = values.reduce((s, v) => s + v, 0);

  const samples = [];
  for (let k = 0; k < 40; k++) {
    const w = k < 22 ? predicted.map((p) => p + 0.35) : values.map((v) => v * (0.3 + rng()));
    samples.push(scatter(DIVISIONS, w, rng));
  }

  const candidates = [];
  for (let k = 0; k < 90; k++) {
    if (k % 3 === 2) {
      candidates.push(scatter(DIVISIONS, values.map((v) => Math.pow(v, 1.3) * (0.2 + rng())), rng));
      continue;
    }
    // Pick fronts at random, best value first, until they are worth over half.
    const order = values.map((v, i) => [v * (0.4 + rng()), i]).sort((a, b) => b[0] - a[0]).map(([, i]) => i);
    const alloc = new Array(FRONTS).fill(0);
    let worth = 0;
    let used = 0;
    for (const i of order) {
      if (worth * 2 > total) break;
      const want = Math.floor(predicted[i]) + 1 + (rng() < 0.35 ? 1 : 0);
      if (used + want > DIVISIONS) continue;
      alloc[i] = want;
      used += want;
      worth += values[i];
    }
    const chosen = alloc.map((n, i) => (n > 0 ? values[i] : 0));
    const extra = scatter(DIVISIONS - used, chosen.some((w) => w > 0) ? chosen : values, rng);
    candidates.push(alloc.map((n, i) => n + extra[i]));
  }

  const scored = candidates
    .map((c) => ({ c, s: samples.reduce((sum, o) => sum + margin(c, o, values), 0) }))
    .sort((a, b) => b.s - a.s);
  const pick = rng() < 0.3 ? Math.floor(rng() * 30) : Math.floor(rng() * 8);
  return { alloc: scored[pick].c };
}

// ─── The rules module ───────────────────────────────────────────────────

export default {
  id: 'fronts',
  title: 'Five Fronts',
  /** Both players move at once and neither may see the other's move first. */
  hidden: true,
  /** One house player; the level picker is hidden when there is only one. */
  levels: [{ id: 'standard', name: 'Standard' }],

  setup({ rng }) {
    return { round: 1, values: drawValues(rng), log: [], score: [0, 0], fronts: [0, 0] };
  },

  toMove(state) {
    return state.log.length >= ROUNDS ? [] : [0, 1];
  },

  check(state, seat, move) {
    const alloc = checkAllocation(move);
    return alloc ? { ok: true, move: { alloc } } : { ok: false, error: `Split exactly ${DIVISIONS} divisions across the five fronts.` };
  },

  resolve(state, moves, rng) {
    const a = moves[0].alloc;
    const b = moves[1].alloc;
    const won = frontWinners(a, b);
    const points = [0, 0];
    const taken = [0, 0];
    won.forEach((w, i) => {
      if (w === null) return;
      points[w] += state.values[i];
      taken[w] += 1;
    });
    const entry = { round: state.round, values: state.values, alloc: [a, b], won, points };
    const log = [...state.log, entry];
    const done = log.length >= ROUNDS;
    return {
      ...state,
      log,
      round: done ? state.round : state.round + 1,
      values: done ? state.values : drawValues(rng),
      score: [state.score[0] + points[0], state.score[1] + points[1]],
      fronts: [state.fronts[0] + taken[0], state.fronts[1] + taken[1]],
    };
  },

  result(state) {
    if (state.log.length < ROUNDS) return null;
    const [a, b] = state.score;
    if (a !== b) return { winner: a > b ? 0 : 1, reason: 'points' };
    const [fa, fb] = state.fronts;
    if (fa !== fb) return { winner: fa > fb ? 0 : 1, reason: 'fronts' };
    return { winner: null, reason: 'draw' };
  },

  bot(state, seat, rng, memory) {
    return botMove(state, seat, rng, memory);
  },

  /** After each round, remember the opponent's split for later matches in the series. */
  botLearn(memory, state, seat) {
    const last = state.log[state.log.length - 1];
    if (!last) return memory;
    const seen = [...((memory && memory.seen) || []), { values: last.values, alloc: last.alloc[1 - seat] }];
    return { seen: seen.slice(-30) };
  },
};
