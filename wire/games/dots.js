/**
 * Dots and Boxes: a rules module for the Wire (see wire/engine.js). A grid
 * of 6 by 6 dots makes 5 by 5 boxes. Players take turns drawing one line
 * between two neighbouring dots. Close the fourth side of a box and it is
 * yours, and you draw again. When every line is drawn, the most boxes wins
 * (25 boxes, so never a tie).
 *
 * Lines are numbered: horizontal ones first, row r (0 to 5) and column c
 * (0 to 4) at r * 5 + c; then vertical ones, row r (0 to 4) and column c
 * (0 to 5) at 30 + r * 6 + c. Boxes are r * 5 + c.
 */

export const N = 5; // boxes per side
export const H_LINES = (N + 1) * N;
export const LINES = 2 * H_LINES;
export const BOXES = N * N;

export const hLine = (r, c) => r * N + c;
export const vLine = (r, c) => H_LINES + r * (N + 1) + c;

/** The four sides of each box: top, bottom, left, right. */
export const SIDES = Array.from({ length: BOXES }, (_, b) => {
  const r = Math.floor(b / N);
  const c = b % N;
  return [hLine(r, c), hLine(r + 1, c), vLine(r, c), vLine(r, c + 1)];
});
/** The one or two boxes each line borders. */
export const BOXES_OF = Array.from({ length: LINES }, () => []);
SIDES.forEach((sides, b) => sides.forEach((l) => BOXES_OF[l].push(b)));

const sidesDrawn = (lines, b) => SIDES[b].reduce((n, l) => n + (lines[l] !== '.' ? 1 : 0), 0);

/** Boxes a line closes if drawn now. */
function closes(lines, l) {
  return BOXES_OF[l].filter((b) => sidesDrawn(lines, b) === 3);
}

function draw(lines, l, ch) {
  return lines.slice(0, l) + ch + lines.slice(l + 1);
}

// ─── The house ──────────────────────────────────────────────────────────

const open = (lines) => {
  const out = [];
  for (let l = 0; l < LINES; l++) if (lines[l] === '.') out.push(l);
  return out;
};

/** A line that closes a box now. */
function capture(lines) {
  for (let b = 0; b < BOXES; b++) {
    if (sidesDrawn(lines, b) === 3) return SIDES[b].find((l) => lines[l] === '.');
  }
  return -1;
}

/** Lines that leave no box with three sides. */
function safeLines(lines) {
  return open(lines).filter((l) => BOXES_OF[l].every((b) => sidesDrawn(lines, b) < 2));
}

/** How many boxes could be taken, one after another, after this line (or now, for -1). */
function giveaway(lines, l) {
  let x = l >= 0 ? draw(lines, l, '#') : lines;
  let n = 0;
  for (;;) {
    const c = capture(x);
    if (c < 0) return n;
    n += closes(x, c).length;
    x = draw(x, c, '#');
  }
}

/** Boxes not yet closed. */
const untaken = (lines) => {
  let n = 0;
  for (let b = 0; b < BOXES; b++) if (sidesDrawn(lines, b) < 4) n++;
  return n;
};

/**
 * Two boxes left at the end of a chain handed over: draw the far side of the
 * second box instead of taking them, so the other player must take both and
 * then open the next chain. Returns that line or -1.
 */
function doubleDeal(lines) {
  for (let a = 0; a < BOXES; a++) {
    if (sidesDrawn(lines, a) !== 3) continue;
    const shared = SIDES[a].find((l) => lines[l] === '.');
    const b = BOXES_OF[shared].find((x) => x !== a);
    if (b === undefined || sidesDrawn(lines, b) !== 2) continue;
    const far = SIDES[b].find((l) => lines[l] === '.' && l !== shared);
    // Only when nothing more would be closed by the far line (a plain pair).
    if (far !== undefined && BOXES_OF[far].every((x) => x === b || sidesDrawn(lines, x) < 2)) return far;
  }
  return -1;
}

const pick = (list, rng) => list[Math.floor(rng() * list.length)];

function botLine(state, rng, level) {
  const lines = state.lines;
  const cap = capture(lines);
  const safe = safeLines(lines);
  if (level === 'easy') {
    if (cap >= 0 && rng() < 0.7) return cap;
    const pool = safe.length && rng() < 0.6 ? safe : open(lines);
    return pick(pool, rng);
  }
  if (cap >= 0) {
    if (level === 'hard' && safe.length === 0) {
      // In the endgame: keep control with a double deal when the boxes still
      // to come are worth more than the two given away.
      const total = giveaway(lines, -1);
      const rest = untaken(lines) - total;
      if (total === 2 && rest >= 3) {
        const dd = doubleDeal(lines);
        if (dd >= 0) return dd;
      }
    }
    return cap;
  }
  if (safe.length) return pick(safe, rng);
  // Every line hands something over: hand over the least.
  const costs = open(lines).map((l) => ({ l, n: giveaway(lines, l) }));
  const least = Math.min(...costs.map((x) => x.n));
  return pick(
    costs.filter((x) => x.n === least).map((x) => x.l),
    rng,
  );
}

// ─── The rules module ───────────────────────────────────────────────────

export default {
  id: 'dots',
  title: 'Dots and Boxes',
  hidden: false,
  levels: [
    { id: 'easy', name: 'Easy' },
    { id: 'medium', name: 'Medium' },
    { id: 'hard', name: 'Hard' },
  ],

  setup({ first }) {
    return { lines: '.'.repeat(LINES), boxes: '.'.repeat(BOXES), score: [0, 0], turn: first, lead: first, moves: 0, last: null };
  },

  toMove(state) {
    return state.moves >= LINES ? [] : [state.turn];
  },

  check(state, seat, move) {
    const line = move && move.line;
    if (!Number.isInteger(line) || line < 0 || line >= LINES) return { ok: false, error: 'Pick a line between two dots.' };
    if (state.lines[line] !== '.') return { ok: false, error: 'That line is already drawn.' };
    return { ok: true, move: { line } };
  },

  resolve(state, moves) {
    const seat = state.turn;
    const line = moves[seat].line;
    const won = closes(state.lines, line);
    const lines = draw(state.lines, line, String(seat));
    let boxes = state.boxes;
    for (const b of won) boxes = boxes.slice(0, b) + seat + boxes.slice(b + 1);
    const score = state.score.slice();
    score[seat] += won.length;
    return {
      ...state,
      lines,
      boxes,
      score,
      // Closing a box earns another line.
      turn: won.length ? seat : 1 - seat,
      moves: state.moves + 1,
      last: { seat, line, boxes: won },
    };
  },

  result(state) {
    if (state.moves < LINES) return null;
    const [a, b] = state.score;
    return { winner: a === b ? null : a > b ? 0 : 1, reason: 'boxes' };
  },

  // '#' stands for any drawn line while the house looks ahead.
  bot(state, seat, rng, memory, level) {
    return { line: botLine(state, rng, level || 'medium') };
  },
};
