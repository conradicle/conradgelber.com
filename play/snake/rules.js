/**
 * Snake for two: the rules, pure and synchronous, so the page and the tests
 * run the same code. No drawing, no timers, no DOM.
 *
 * One shared 24 x 24 board. Each snake steps one cell every STEP sub-ticks,
 * or every sub-tick while it dashes. A snake dies on a wall, on the closed
 * edge, on its own body or on the other snake. A round ends when one snake
 * dies (the other wins), when a snake reaches FINISH_LENGTH (it wins), or
 * when both die on the same sub-tick (a draw, replayed). First to WIN_ROUNDS
 * rounds takes the match.
 *
 * After CLOSE_AFTER sub-ticks the edge closes in one ring every CLOSE_EVERY
 * sub-ticks, down to a MIN_SIZE square, so a round cannot stall.
 */

export const SIZE = 24;
export const SUB_MS = 62.5; // 16 sub-ticks a second
export const STEP = 2; // a normal snake moves 8 cells a second
export const START_LENGTH = 4;
export const FINISH_LENGTH = 15;
export const WIN_ROUNDS = 3; // best of five
export const FOOD_COUNT = 2;
export const DASH_SUBS = 12; // three quarters of a second at double speed
export const CLOSE_AFTER = 45 * 16;
export const CLOSE_EVERY = 5 * 16;
export const MIN_SIZE = 10;

export const DIRS = {
  up: [0, -1],
  down: [0, 1],
  left: [-1, 0],
  right: [1, 0],
};
export const OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left' };

const key = (x, y) => y * SIZE + x;

function startSnake(seat) {
  // Seat 0 starts low on the left heading right; seat 1 is the same spot
  // turned half a circle, so neither side has a better start.
  const body = [];
  for (let i = 0; i < START_LENGTH; i++) {
    body.push(seat === 0 ? [3 + START_LENGTH - 1 - i, 17] : [SIZE - 4 - (START_LENGTH - 1 - i), SIZE - 1 - 17]);
  }
  return {
    body, // head first
    prev: body.map((c) => [...c]), // positions before the last step, for drawing
    dir: seat === 0 ? 'right' : 'left',
    queue: [], // turns waiting, at most two
    grow: 0,
    alive: true,
    dashLeft: 0,
    dashUsed: false,
    phase: 0, // sub-ticks since the last step
    stepped: false,
  };
}

/** Rings closed so far at sub-tick t. */
export function ringsAt(t) {
  if (t < CLOSE_AFTER) return 0;
  const max = (SIZE - MIN_SIZE) / 2;
  return Math.min(max, 1 + Math.floor((t - CLOSE_AFTER) / CLOSE_EVERY));
}

/** Sub-ticks until the next ring closes, or Infinity when no more will. */
export function untilNextRing(t) {
  const max = (SIZE - MIN_SIZE) / 2;
  if (ringsAt(t) >= max) return Infinity;
  if (t < CLOSE_AFTER) return CLOSE_AFTER - t;
  return CLOSE_EVERY - ((t - CLOSE_AFTER) % CLOSE_EVERY);
}

export function inBounds(x, y, rings) {
  return x >= rings && y >= rings && x < SIZE - rings && y < SIZE - rings;
}

export function newRound(rng = Math.random) {
  const state = {
    t: 0,
    snakes: [startSnake(0), startSnake(1)],
    food: [],
    over: false,
    result: null, // { winner: 0 | 1 | null, reason }
    events: [], // what happened on the last sub-tick, for the renderer
  };
  for (let i = 0; i < FOOD_COUNT; i++) placeFood(state, rng);
  return state;
}

function occupied(state) {
  const set = new Set();
  for (const sn of state.snakes) for (const [x, y] of sn.body) set.add(key(x, y));
  for (const [x, y] of state.food) set.add(key(x, y));
  return set;
}

export function placeFood(state, rng = Math.random) {
  const rings = ringsAt(state.t);
  const taken = occupied(state);
  // Keep food off the ring about to close and away from the heads' next cell.
  const margin = rings + (untilNextRing(state.t) < 32 ? 1 : 0);
  const free = [];
  for (let y = margin; y < SIZE - margin; y++) {
    for (let x = margin; x < SIZE - margin; x++) {
      if (!taken.has(key(x, y))) free.push([x, y]);
    }
  }
  if (!free.length) return;
  state.food.push(free[Math.floor(rng() * free.length)]);
}

/** Queue a turn. Turns that reverse or repeat the last queued heading are ignored. */
export function steer(state, seat, dir) {
  const sn = state.snakes[seat];
  if (!sn.alive || !DIRS[dir]) return;
  const last = sn.queue.length ? sn.queue[sn.queue.length - 1] : sn.dir;
  if (dir === last || dir === OPPOSITE[last]) return;
  if (sn.queue.length < 2) sn.queue.push(dir);
}

export function dash(state, seat) {
  const sn = state.snakes[seat];
  if (!sn.alive || sn.dashUsed || state.over) return false;
  sn.dashUsed = true;
  sn.dashLeft = DASH_SUBS;
  state.events.push({ type: 'dash', seat });
  return true;
}

export function length(sn) {
  return sn.body.length + sn.grow;
}

/** Advance one sub-tick. */
export function tick(state, rng = Math.random) {
  if (state.over) return state;
  state.events = [];
  state.t += 1;
  const ringsBefore = ringsAt(state.t - 1);
  const rings = ringsAt(state.t);
  if (rings > ringsBefore) {
    state.events.push({ type: 'close', rings });
    state.food = state.food.filter(([x, y]) => inBounds(x, y, rings));
  }

  // Which snakes step this sub-tick.
  const moving = state.snakes.map((sn) => {
    sn.stepped = false;
    if (!sn.alive) return false;
    sn.phase += 1;
    const go = sn.dashLeft > 0 || sn.phase >= STEP;
    if (sn.dashLeft > 0) sn.dashLeft -= 1;
    return go;
  });

  // New heads.
  const heads = state.snakes.map((sn, i) => {
    if (!moving[i]) return null;
    if (sn.queue.length) sn.dir = sn.queue.shift();
    const [dx, dy] = DIRS[sn.dir];
    return [sn.body[0][0] + dx, sn.body[0][1] + dy];
  });

  // Eating decides whether the tail moves away this step.
  const eats = heads.map((h) => (h ? state.food.findIndex(([x, y]) => x === h[0] && y === h[1]) : -1));

  // Cells that will be solid after the step: every body cell, minus each
  // moving snake's tail when it is not growing.
  const solid = new Map();
  state.snakes.forEach((sn, i) => {
    const dropTail = moving[i] && sn.grow === 0 && eats[i] < 0;
    const cells = dropTail ? sn.body.slice(0, -1) : sn.body;
    for (const [x, y] of cells) solid.set(key(x, y), i);
  });

  const dies = [false, false];
  heads.forEach((h, i) => {
    if (!h) return;
    if (!inBounds(h[0], h[1], rings)) dies[i] = 'wall';
    else if (solid.has(key(h[0], h[1]))) dies[i] = solid.get(key(h[0], h[1])) === i ? 'self' : 'other';
  });
  // Head to head: both heads into one cell, or swapping through each other.
  if (heads[0] && heads[1]) {
    const same = heads[0][0] === heads[1][0] && heads[0][1] === heads[1][1];
    const swap =
      heads[0][0] === state.snakes[1].body[0][0] && heads[0][1] === state.snakes[1].body[0][1] &&
      heads[1][0] === state.snakes[0].body[0][0] && heads[1][1] === state.snakes[0].body[0][1];
    if (same || swap) dies[0] = dies[1] = 'head';
  } else {
    // One snake moving into the other's head counts as hitting the other snake.
    heads.forEach((h, i) => {
      if (!h || dies[i]) return;
      const o = state.snakes[1 - i];
      if (o.alive && o.body[0][0] === h[0] && o.body[0][1] === h[1]) dies[i] = 'other';
    });
  }
  // The edge closing on a snake that did not move this sub-tick.
  state.snakes.forEach((sn, i) => {
    if (sn.alive && !heads[i] && sn.body.some(([x, y]) => !inBounds(x, y, rings))) dies[i] = 'wall';
  });

  // Apply.
  state.snakes.forEach((sn, i) => {
    if (dies[i]) {
      sn.alive = false;
      state.events.push({ type: 'die', seat: i, reason: dies[i] });
      return;
    }
    if (!heads[i]) return;
    sn.prev = sn.body.map((c) => [...c]);
    sn.body.unshift(heads[i]);
    if (eats[i] >= 0) {
      sn.grow += 1;
      const [fx, fy] = state.food[eats[i]];
      state.food.splice(eats[i], 1);
      state.events.push({ type: 'eat', seat: i, x: fx, y: fy });
    }
    if (sn.grow > 0) {
      sn.grow -= 1;
      sn.prev.push([...sn.prev[sn.prev.length - 1]]); // the new tail grows out of the old one
    } else {
      sn.body.pop();
    }
    sn.phase = 0;
    sn.stepped = true;
  });
  while (state.food.length < FOOD_COUNT && state.events.some((e) => e.type === 'eat' || e.type === 'close')) {
    const before = state.food.length;
    placeFood(state, rng);
    if (state.food.length === before) break;
  }

  // Round over?
  const alive = state.snakes.map((sn) => sn.alive);
  const finished = state.snakes.map((sn) => sn.alive && sn.body.length >= FINISH_LENGTH);
  if (!alive[0] && !alive[1]) {
    state.over = true;
    state.result = { winner: null, reason: 'both' };
  } else if (!alive[0] || !alive[1]) {
    const winner = alive[0] ? 0 : 1;
    state.over = true;
    state.result = { winner, reason: dies[1 - winner] };
  } else if (finished[0] || finished[1]) {
    state.over = true;
    state.result = finished[0] && finished[1] ? { winner: null, reason: 'finish' } : { winner: finished[0] ? 0 : 1, reason: 'finish' };
  }
  return state;
}

// ─── The computer ───────────────────────────────────────────────────────

export const LEVELS = [
  { id: 'easy', name: 'Easy' },
  { id: 'medium', name: 'Medium' },
  { id: 'hard', name: 'Hard' },
];

function blockedGrid(state, rings) {
  const grid = new Uint8Array(SIZE * SIZE);
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) if (!inBounds(x, y, rings)) grid[key(x, y)] = 1;
  for (const sn of state.snakes) {
    if (!sn.alive) continue;
    // The tail cell frees up as the snake moves, unless it is growing.
    const cells = sn.grow > 0 ? sn.body : sn.body.slice(0, -1);
    for (const [x, y] of cells) grid[key(x, y)] = 1;
  }
  return grid;
}

function flood(grid, sx, sy, cap = SIZE * SIZE) {
  if (grid[key(sx, sy)]) return 0;
  const seen = new Uint8Array(SIZE * SIZE);
  const stack = [key(sx, sy)];
  seen[stack[0]] = 1;
  let n = 0;
  while (stack.length && n < cap) {
    const k = stack.pop();
    n++;
    const x = k % SIZE;
    const y = (k - x) / SIZE;
    for (const [dx, dy] of Object.values(DIRS)) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= SIZE || ny >= SIZE) continue;
      const nk = key(nx, ny);
      if (seen[nk] || grid[nk]) continue;
      seen[nk] = 1;
      stack.push(nk);
    }
  }
  return n;
}

function distances(grid, sx, sy) {
  const dist = new Int16Array(SIZE * SIZE).fill(-1);
  if (grid[key(sx, sy)]) return dist;
  const q = [key(sx, sy)];
  dist[q[0]] = 0;
  for (let i = 0; i < q.length; i++) {
    const k = q[i];
    const x = k % SIZE;
    const y = (k - x) / SIZE;
    for (const [dx, dy] of Object.values(DIRS)) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= SIZE || ny >= SIZE) continue;
      const nk = key(nx, ny);
      if (dist[nk] !== -1 || grid[nk]) continue;
      dist[nk] = dist[k] + 1;
      q.push(nk);
    }
  }
  return dist;
}

/**
 * Pick a heading for `seat`. Easy looks one step ahead and wanders; Medium
 * avoids dead ends and heads for food; Hard also plays for space, taking
 * moves that leave it more of the board than the other snake can reach first.
 */
export function botMove(state, seat, level = 'medium', rng = Math.random) {
  const me = state.snakes[seat];
  const them = state.snakes[1 - seat];
  const rings = ringsAt(state.t + 4);
  const grid = blockedGrid(state, rings);
  const [hx, hy] = me.body[0];
  const facing = me.queue.length ? me.queue[me.queue.length - 1] : me.dir;
  const options = Object.keys(DIRS).filter((d) => d !== OPPOSITE[facing]);
  const myLen = length(me);

  // Cells the other head could step into next are risky (a likely head-on).
  const risky = new Set();
  if (them.alive) {
    for (const [dx, dy] of Object.values(DIRS)) risky.add(key(them.body[0][0] + dx, them.body[0][1] + dy));
  }

  const scored = options.map((d) => {
    const [dx, dy] = DIRS[d];
    const nx = hx + dx;
    const ny = hy + dy;
    if (nx < 0 || ny < 0 || nx >= SIZE || ny >= SIZE || grid[key(nx, ny)]) return { d, score: -1e9 };
    let score = 0;
    if (level === 'easy') {
      score = rng() * 10;
      const near = nearestFood(state, nx, ny);
      score -= near * 0.6;
      return { d, score };
    }
    const g2 = grid.slice();
    g2[key(nx, ny)] = 1;
    const room = flood(g2, nx, ny, myLen * 3);
    // Enough room for the body to follow is what matters most.
    score += room >= myLen + 2 ? 1000 : room * 20;
    if (risky.has(key(nx, ny))) score -= 400;
    const dist = distances(g2, nx, ny);
    let best = Infinity;
    for (const [fx, fy] of state.food) {
      const dd = dist[key(fx, fy)];
      if (dd >= 0 && dd < best) best = dd;
    }
    if (best < Infinity) score += 60 - best * 2.5;
    if (level === 'hard' && them.alive) {
      // Voronoi: cells I reach strictly first, minus cells they do.
      const theirs = distances(g2, them.body[0][0], them.body[0][1]);
      let edge = 0;
      for (let k = 0; k < SIZE * SIZE; k++) {
        const a = dist[k];
        const b = theirs[k];
        if (a < 0 && b < 0) continue;
        if (b < 0 || (a >= 0 && a < b)) edge++;
        else if (a < 0 || b < a) edge--;
      }
      score += edge * 1.2;
      // Racing to the finish is worth more as it nears.
      if (best < Infinity && myLen >= FINISH_LENGTH - 3) score += 40 - best * 3;
    }
    score += rng() * (level === 'medium' ? 6 : 2);
    return { d, score };
  });
  scored.sort((a, b) => b.score - a.score);
  // Easy slips now and then.
  if (level === 'easy' && scored.length > 1 && rng() < 0.08 && scored[1].score > -1e8) return scored[1].d;
  return scored[0].d;
}

function nearestFood(state, x, y) {
  let best = SIZE * 2;
  for (const [fx, fy] of state.food) best = Math.min(best, Math.abs(fx - x) + Math.abs(fy - y));
  return best;
}

/** Should the computer use its dash now? Only to grab food just ahead, or to win a race. */
export function botWantsDash(state, seat, level = 'medium') {
  if (level === 'easy') return false;
  const me = state.snakes[seat];
  if (me.dashUsed || !me.alive) return false;
  const [dx, dy] = DIRS[me.dir];
  const [hx, hy] = me.body[0];
  const rings = ringsAt(state.t);
  for (let i = 1; i <= 5; i++) {
    const x = hx + dx * i;
    const y = hy + dy * i;
    if (!inBounds(x, y, rings)) return false;
    if (state.snakes.some((sn) => sn.body.some(([bx, by]) => bx === x && by === y))) return false;
    if (state.food.some(([fx, fy]) => fx === x && fy === y)) {
      const other = state.snakes[1 - seat];
      const theirDist = other.alive ? Math.abs(other.body[0][0] - x) + Math.abs(other.body[0][1] - y) : 99;
      return theirDist <= i + 2 || length(me) >= FINISH_LENGTH - 1;
    }
  }
  return false;
}
