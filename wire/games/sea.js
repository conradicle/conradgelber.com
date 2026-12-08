/**
 * Sea Battle: a rules module for the Wire (see wire/engine.js). Each player
 * places five ships on a 10 by 10 chart in secret (a hidden move: both place
 * at once and neither sees the other's fleet), then they take turns firing.
 * A shot is a hit or a miss; a ship sinks when every cell of it is hit, and
 * its position is shown to both. Sink the whole fleet to win.
 *
 * Classic: one shot a turn. Salvo: one shot for each of your ships still
 * afloat, all fired together.
 *
 * Cells are numbered row * 10 + col, row 0 at the top. A ship is
 * [row, col, dir] (dir 0 runs right from its bow, 1 runs down); its length
 * comes from its place in FLEET.
 */

export const SIZE = 10;
export const CELLS = SIZE * SIZE;
export const FLEET = [
  { name: 'Carrier', len: 5 },
  { name: 'Battleship', len: 4 },
  { name: 'Cruiser', len: 3 },
  { name: 'Submarine', len: 3 },
  { name: 'Destroyer', len: 2 },
];
const FLEET_CELLS = FLEET.reduce((n, s) => n + s.len, 0);

/** The cells a ship covers, or null if it runs off the chart. */
export function shipCells(ship, k) {
  const [r, c, dir] = ship;
  const len = FLEET[k].len;
  const out = [];
  for (let i = 0; i < len; i++) {
    const rr = r + (dir ? i : 0);
    const cc = c + (dir ? 0 : i);
    if (rr < 0 || rr >= SIZE || cc < 0 || cc >= SIZE) return null;
    out.push(rr * SIZE + cc);
  }
  return out;
}

/** True when the ships are five in-bounds, non-overlapping placements. Ships may touch. */
export function validFleet(ships) {
  if (!Array.isArray(ships) || ships.length !== FLEET.length) return false;
  const used = new Set();
  for (let k = 0; k < FLEET.length; k++) {
    const sh = ships[k];
    if (!Array.isArray(sh) || sh.length !== 3 || !sh.every(Number.isInteger) || (sh[2] !== 0 && sh[2] !== 1)) return false;
    const cells = shipCells(sh, k);
    if (!cells) return false;
    for (const i of cells) {
      if (used.has(i)) return false;
      used.add(i);
    }
  }
  return true;
}

/** Cell -> ship index, or -1. */
export function occupancy(ships) {
  const occ = new Array(CELLS).fill(-1);
  ships.forEach((sh, k) => shipCells(sh, k).forEach((i) => (occ[i] = k)));
  return occ;
}

/**
 * A random fleet. apart: no two ships side by side or end to end (the house
 * does this from medium up, so a hit tells you less about the next ship).
 */
export function randomFleet(rng, apart = false) {
  for (let attempt = 0; attempt < 200; attempt++) {
    const ships = [];
    const blocked = new Set();
    let ok = true;
    for (let k = 0; k < FLEET.length && ok; k++) {
      ok = false;
      for (let t = 0; t < 300; t++) {
        const dir = rng() < 0.5 ? 0 : 1;
        const r = Math.floor(rng() * SIZE);
        const c = Math.floor(rng() * SIZE);
        const cells = shipCells([r, c, dir], k);
        if (!cells || cells.some((i) => blocked.has(i))) continue;
        ships.push([r, c, dir]);
        for (const i of cells) {
          blocked.add(i);
          if (apart) for (const n of neighbors(i)) blocked.add(n);
        }
        ok = true;
        break;
      }
    }
    if (ok) return ships;
  }
  return [[0, 0, 0], [2, 0, 0], [4, 0, 0], [6, 0, 0], [8, 0, 0]];
}

export function neighbors(i) {
  const r = Math.floor(i / SIZE);
  const c = i % SIZE;
  const out = [];
  if (r > 0) out.push(i - SIZE);
  if (r < SIZE - 1) out.push(i + SIZE);
  if (c > 0) out.push(i - 1);
  if (c < SIZE - 1) out.push(i + 1);
  return out;
}

/** Shots seat may fire now: one in Classic, ships afloat in Salvo; never more than open cells. */
export function shotsDue(state, seat) {
  const open = [...state.shots[seat]].filter((x) => x === '.').length;
  const n = state.variant === 'salvo' ? state.sunk[seat].filter((x) => !x).length : 1;
  return Math.max(1, Math.min(n, open));
}

/** Cell label for people: "C5". */
export function cellName(i) {
  return `${'ABCDEFGHIJ'[i % SIZE]}${Math.floor(i / SIZE) + 1}`;
}

// ─── The house ──────────────────────────────────────────────────────────

/** What a player can see of the other's waters: shots fired there and the ships sunk there. */
function sight(state, seat) {
  const them = 1 - seat;
  const shots = state.shots[seat];
  const sunkCells = new Set();
  const afloat = [];
  FLEET.forEach((_, k) => {
    if (state.sunk[them][k]) shipCells(state.fleets[them][k], k).forEach((i) => sunkCells.add(i));
    else afloat.push(k);
  });
  // Hits not yet explained by a sunk ship: a wounded ship is there.
  const wounded = [];
  for (let i = 0; i < CELLS; i++) if (shots[i] === 'x' && !sunkCells.has(i)) wounded.push(i);
  return { shots, sunkCells, afloat, wounded };
}

const inside = (r, c) => r >= 0 && r < SIZE && c >= 0 && c < SIZE;

/** Unfired cells next to wounded hits, preferring the ends of a line of two or more hits. */
function targetCells(see) {
  const { shots, wounded } = see;
  const hurt = new Set(wounded);
  const hit = (r, c) => inside(r, c) && hurt.has(r * SIZE + c);
  const line = new Set();
  for (const i of wounded) {
    const r = Math.floor(i / SIZE);
    const c = i % SIZE;
    for (const [dr, dc] of [[0, 1], [1, 0]]) {
      if (!hit(r + dr, c + dc)) continue;
      let [ar, ac] = [r, c];
      while (hit(ar - dr, ac - dc)) [ar, ac] = [ar - dr, ac - dc];
      let [br, bc] = [r, c];
      while (hit(br + dr, bc + dc)) [br, bc] = [br + dr, bc + dc];
      for (const [er, ec] of [[ar - dr, ac - dc], [br + dr, bc + dc]]) {
        if (inside(er, ec) && shots[er * SIZE + ec] === '.') line.add(er * SIZE + ec);
      }
    }
  }
  if (line.size) return [...line];
  const near = new Set();
  for (const i of wounded) for (const n of neighbors(i)) if (shots[n] === '.') near.add(n);
  return [...near];
}

/**
 * How many ways each open cell could hold a ship still afloat, given the
 * misses and the sunk ships. A placement through a wounded hit counts many
 * times over, so the house finishes off what it has found.
 */
function density(see) {
  const { shots, sunkCells, afloat, wounded } = see;
  const heat = new Array(CELLS).fill(0);
  const hurt = new Set(wounded);
  for (const k of afloat) {
    for (let dir = 0; dir < 2; dir++) {
      for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
          const cells = shipCells([r, c, dir], k);
          if (!cells || cells.some((i) => shots[i] === 'o' || sunkCells.has(i))) continue;
          const through = cells.filter((i) => hurt.has(i)).length;
          const w = through ? 1 + 30 * through : 1;
          for (const i of cells) if (shots[i] === '.') heat[i] += w;
        }
      }
    }
  }
  return heat;
}

const pick = (list, rng) => list[Math.floor(rng() * list.length)];

function botShots(state, seat, rng, level) {
  const n = shotsDue(state, seat);
  const see = sight(state, seat);
  const chosen = [];
  const open = () => {
    const out = [];
    for (let i = 0; i < CELLS; i++) if (see.shots[i] === '.' && !chosen.includes(i)) out.push(i);
    return out;
  };
  if (level === 'hard') {
    const heat = density(see);
    // Ties broken at random; a little spread in Salvo so shots do not bunch.
    const order = open().sort((a, b) => heat[b] - heat[a] || rng() - 0.5);
    for (const i of order) {
      if (chosen.length >= n) break;
      if (see.wounded.length === 0 && chosen.some((j) => neighbors(j).includes(i)) && order.length > n * 3) continue;
      chosen.push(i);
    }
    for (const i of order) if (chosen.length < n && !chosen.includes(i)) chosen.push(i);
    return { cells: chosen };
  }
  while (chosen.length < n) {
    const targets = targetCells(see).filter((i) => !chosen.includes(i));
    const follow = level === 'medium' ? targets.length > 0 : targets.length > 0 && rng() < 0.55;
    if (follow) chosen.push(pick(targets, rng));
    else {
      let pool = open();
      // Medium hunts on a checkerboard: the smallest ship covers two cells.
      if (level === 'medium') {
        const even = pool.filter((i) => (Math.floor(i / SIZE) + (i % SIZE)) % 2 === 0);
        if (even.length) pool = even;
      }
      chosen.push(pick(pool, rng));
    }
  }
  return { cells: chosen };
}

// ─── The rules module ───────────────────────────────────────────────────

const emptyShots = '.'.repeat(CELLS);

export default {
  id: 'sea',
  title: 'Sea Battle',
  // Both place their fleets at once, in secret.
  hidden: true,
  levels: [
    { id: 'easy', name: 'Easy' },
    { id: 'medium', name: 'Medium' },
    { id: 'hard', name: 'Hard' },
  ],
  variants: [
    { id: 'classic', name: 'Classic', note: 'One shot a turn.' },
    { id: 'salvo', name: 'Salvo', note: 'Each turn, fire one shot for every ship you still have afloat, all at once.' },
  ],

  setup({ first, variant }) {
    return {
      variant: variant === 'salvo' ? 'salvo' : 'classic',
      phase: 'place',
      fleets: [null, null],
      shots: [emptyShots, emptyShots],
      sunk: [FLEET.map(() => false), FLEET.map(() => false)],
      turn: first,
      lead: first,
      turns: 0,
      last: null,
      win: null,
    };
  },

  toMove(state) {
    if (state.win !== null) return [];
    if (state.phase === 'place') return [0, 1];
    return [state.turn];
  },

  check(state, seat, move) {
    if (state.phase === 'place') {
      const ships = move && move.ships;
      if (!validFleet(ships)) return { ok: false, error: 'Place all five ships on the chart without overlapping.' };
      return { ok: true, move: { ships: ships.map((s) => [s[0], s[1], s[2]]) } };
    }
    const cells = move && move.cells;
    const due = shotsDue(state, seat);
    if (!Array.isArray(cells) || cells.length !== due) return { ok: false, error: due === 1 ? 'Pick one cell to fire at.' : `Pick ${due} cells to fire at.` };
    const seen = new Set();
    for (const i of cells) {
      if (!Number.isInteger(i) || i < 0 || i >= CELLS) return { ok: false, error: 'That cell is off the chart.' };
      if (state.shots[seat][i] !== '.') return { ok: false, error: `You already fired at ${cellName(i)}.` };
      if (seen.has(i)) return { ok: false, error: 'Pick different cells.' };
      seen.add(i);
    }
    return { ok: true, move: { cells: [...cells] } };
  },

  resolve(state, moves) {
    if (state.phase === 'place') {
      return { ...state, phase: 'fire', fleets: [moves[0].ships, moves[1].ships], turn: state.lead };
    }
    const seat = state.turn;
    const them = 1 - seat;
    const occ = occupancy(state.fleets[them]);
    const shots = [...state.shots[seat]];
    const hits = [];
    for (const i of moves[seat].cells) {
      const hit = occ[i] >= 0;
      shots[i] = hit ? 'x' : 'o';
      if (hit) hits.push(i);
    }
    const sunkNow = [];
    const sunk = state.sunk.map((row) => row.slice());
    FLEET.forEach((_, k) => {
      if (sunk[them][k]) return;
      if (shipCells(state.fleets[them][k], k).every((i) => shots[i] === 'x')) {
        sunk[them][k] = true;
        sunkNow.push(k);
      }
    });
    const allShots = state.shots.slice();
    allShots[seat] = shots.join('');
    const won = sunk[them].every(Boolean);
    return {
      ...state,
      shots: allShots,
      sunk,
      turn: won ? seat : them,
      turns: state.turns + 1,
      last: { seat, cells: moves[seat].cells, hits, sunk: sunkNow },
      win: won ? seat : null,
    };
  },

  result(state) {
    return state.win !== null ? { winner: state.win, reason: 'sunk' } : null;
  },

  /**
   * A seat sees its own fleet, the shots both ways and the ships it has sunk;
   * the other fleet stays hidden until the match ends. Same device (-1) sees
   * everything, and the page draws only what the player at the screen may see.
   */
  view(state, seat) {
    if (seat < 0 || state.win !== null) return state;
    const them = 1 - seat;
    const fleets = [null, null];
    fleets[seat] = state.fleets[seat];
    fleets[them] = state.fleets[them] ? state.fleets[them].map((sh, k) => (state.sunk[them][k] ? sh : null)) : null;
    return { ...state, fleets };
  },

  bot(state, seat, rng, memory, level) {
    if (state.phase === 'place') return { ships: randomFleet(rng, level !== 'easy') };
    return botShots(state, seat, rng, level || 'medium');
  },
};

export { FLEET_CELLS };
