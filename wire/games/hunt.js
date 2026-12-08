/**
 * Word Hunt: both players get the same 4x4 grid of letters and 80 seconds on
 * their own clock to trace words through touching tiles (sideways, up, down
 * or diagonal, each tile once per word). Word lists are hidden moves: each
 * stays secret until both are in, then they are shown side by side.
 *
 * The grid comes from sixteen classic letter dice; one face is "Qu", stored
 * as `q`. Words count only if they are in the word list (/wire/words.txt),
 * which the Worker and the page each hand to useDictionary() at load.
 *
 * Scoring by letters (Qu counts as two): 3 = 100, 4 = 400, 5 = 800,
 * 6 = 1400, 7 = 1800, 8 = 2200, and 400 more for each letter past eight.
 *
 * Pure rules: no DOM, no network, no clock.
 */

export const SIZE = 4;
export const ROUND_MS = 80000;
/** Characters a word list may fill once cleaned: keeps every frame under 2 KB. */
export const LIST_CAP = 620;
const RAW_CAP = 1400;

const DICE = [
  'AAEEGN', 'ABBJOO', 'ACHOPS', 'AFFKPS', 'AOOTTW', 'CIMOTU', 'DEILRX', 'DELRVY',
  'DISTTY', 'EEGHNW', 'EEINSU', 'EHRTVW', 'EIOSST', 'ELRTTY', 'HIMNQU', 'HLNNRZ',
];

const NEIGHBORS = Array.from({ length: SIZE * SIZE }, (_, i) => {
  const r = Math.floor(i / SIZE);
  const c = i % SIZE;
  const out = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const rr = r + dr;
      const cc = c + dc;
      if (rr >= 0 && rr < SIZE && cc >= 0 && cc < SIZE) out.push(rr * SIZE + cc);
    }
  }
  return out;
});
export const adjacent = (a, b) => NEIGHBORS[a].includes(b);

// ─── The word list ─────────────────────────────────────────────────────────

/** One sorted word per line, lower case. Searched in place, never split. */
let DICT = '';

export function useDictionary(text) {
  DICT = typeof text === 'string' ? text.replace(/\r/g, '') : '';
  if (DICT && !DICT.endsWith('\n')) DICT += '\n';
}

export const hasDictionary = () => DICT.length > 0;

/** The first line at or after `w` in sort order: [start, end] offsets, or null. */
function seek(w) {
  let lo = 0;
  let hi = DICT.length;
  let best = null;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    const s = mid === 0 ? 0 : DICT.lastIndexOf('\n', mid - 1) + 1;
    const e = DICT.indexOf('\n', s);
    const line = DICT.slice(s, e);
    if (line < w) lo = e + 1;
    else {
      best = [s, e];
      hi = s;
    }
  }
  return best;
}

export function isWord(w) {
  if (!DICT || w.length < 3) return false;
  const at = seek(w);
  return !!at && DICT.slice(at[0], at[1]) === w;
}

/** True if some word in the list starts with `p`. */
export function isPrefix(p) {
  if (!DICT) return false;
  const at = seek(p);
  return !!at && DICT.startsWith(p, at[0]);
}

// ─── Grids and words ───────────────────────────────────────────────────────

/** What a tile spells: the Qu face spells two letters. */
export const tileText = (ch) => (ch === 'q' ? 'qu' : ch);

/** A grid with five to eight vowels and an S tends to hold plenty of words; roll until one does. */
export function makeGrid(rng) {
  let g = '';
  for (let k = 0; k < 40; k++) {
    g = roll(rng);
    const vowels = [...g].filter((c) => 'aeiou'.includes(c)).length;
    if (vowels >= 5 && vowels <= 8 && g.includes('s')) break;
  }
  return g;
}

function roll(rng) {
  const dice = DICE.slice();
  for (let i = dice.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [dice[i], dice[j]] = [dice[j], dice[i]];
  }
  return dice
    .map((d) => {
      const f = d[Math.floor(rng() * 6)].toLowerCase();
      return f === 'u' && d === 'HIMNQU' ? 'q' : f;
    })
    .join('');
}

/** A path of tiles that spells `word` on `grid`, or null. */
export function findPath(grid, word) {
  const used = new Array(SIZE * SIZE).fill(false);
  const path = [];
  const go = (i, at) => {
    const t = tileText(grid[i]);
    if (!word.startsWith(t, at)) return false;
    used[i] = true;
    path.push(i);
    const next = at + t.length;
    if (next === word.length) return true;
    for (const n of NEIGHBORS[i]) if (!used[n] && go(n, next)) return true;
    used[i] = false;
    path.pop();
    return false;
  };
  for (let i = 0; i < SIZE * SIZE; i++) if (go(i, 0)) return path;
  return null;
}

export const wordFromPath = (grid, path) => path.map((i) => tileText(grid[i])).join('');

export function points(word) {
  const n = word.length;
  if (n < 3) return 0;
  return [0, 0, 0, 100, 400, 800, 1400, 1800, 2200][n] ?? 2200 + (n - 8) * 400;
}

/** Every word on the grid, longest and best first. */
export function solve(grid) {
  if (!DICT) return [];
  const found = new Set();
  const used = new Array(SIZE * SIZE).fill(false);
  const go = (i, sofar) => {
    const w = sofar + tileText(grid[i]);
    if (!isPrefix(w)) return;
    if (w.length >= 3 && isWord(w)) found.add(w);
    if (w.length >= 16) return;
    used[i] = true;
    for (const n of NEIGHBORS[i]) if (!used[n]) go(n, w);
    used[i] = false;
  };
  for (let i = 0; i < SIZE * SIZE; i++) go(i, '');
  return [...found].sort((a, b) => points(b) - points(a) || a.localeCompare(b));
}

/** A list as sent: words split by spaces. Cleaned: real, on the grid, once each, best first, capped. */
export function cleanList(grid, raw) {
  const seen = new Set();
  for (const w of String(raw).toLowerCase().split(/\s+/)) {
    if (/^[a-z]{3,16}$/.test(w) && !seen.has(w) && isWord(w) && findPath(grid, w)) seen.add(w);
  }
  const sorted = [...seen].sort((a, b) => points(b) - points(a) || a.localeCompare(b));
  const out = [];
  let len = 0;
  for (const w of sorted) {
    if (len + w.length + 1 > LIST_CAP) break;
    out.push(w);
    len += w.length + 1;
  }
  return out.join(' ');
}

export const listWords = (list) => (list ? list.split(' ') : []);
export const listPoints = (list) => listWords(list).reduce((t, w) => t + points(w), 0);

// ─── The house ─────────────────────────────────────────────────────────────

/**
 * The house reads the grid like a person with 80 seconds: it spots a share
 * of the words, short ones far more often than long ones.
 */
const LEVELS = {
  easy: { name: 'Easy', most: 9, spot: [0, 0, 0, 0.35, 0.18, 0.06, 0.02, 0, 0] },
  medium: { name: 'Medium', most: 22, spot: [0, 0, 0, 0.6, 0.45, 0.28, 0.14, 0.06, 0.03] },
  hard: { name: 'Hard', most: 40, spot: [0, 0, 0, 0.85, 0.75, 0.6, 0.45, 0.3, 0.2] },
};

function houseList(grid, rng, level) {
  const L = LEVELS[level] || LEVELS.medium;
  const all = solve(grid);
  const picked = [];
  const order = all.slice();
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  for (const w of order) {
    if (picked.length >= L.most) break;
    if (rng() < (L.spot[Math.min(w.length, 8)] ?? 0.1)) picked.push(w);
  }
  return cleanList(grid, picked.join(' '));
}

// ─── The rules module ──────────────────────────────────────────────────────

export default {
  id: 'hunt',
  title: 'Word Hunt',
  hidden: true,
  // The word list is large; the page that plays the house already has it.
  houseOnServer: false,
  levels: Object.entries(LEVELS).map(([id, l]) => ({ id, name: l.name })),

  setup({ rng, first }) {
    return { grid: makeGrid(rng), lists: [null, null], lead: first, done: false };
  },

  toMove(state) {
    return state.done ? [] : [0, 1];
  },

  check(state, seat, move) {
    if (typeof move !== 'string' || move.length > RAW_CAP) return { ok: false, error: 'That list is too long.' };
    if (!hasDictionary()) return { ok: false, error: 'The word list is still loading.' };
    return { ok: true, move: cleanList(state.grid, move) };
  },

  resolve(state, moves) {
    return { ...state, lists: [moves[0] ?? '', moves[1] ?? ''], done: true };
  },

  result(state) {
    if (!state.done) return null;
    const a = listPoints(state.lists[0]);
    const b = listPoints(state.lists[1]);
    if (a === b) return { winner: null, reason: 'equal' };
    return { winner: a > b ? 0 : 1, reason: 'points' };
  },

  bot(state, seat, rng, memory, level) {
    return houseList(state.grid, rng, level);
  },

  roundMs(state) {
    return state.done ? 0 : ROUND_MS;
  },

  timeout() {
    return '';
  },

  /** Nobody sees the letters before their own clock starts. */
  view(state, seat, { started } = {}) {
    if (seat < 0 || state.done || started) return state;
    return { ...state, grid: null };
  },
};
