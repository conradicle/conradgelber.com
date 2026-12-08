/**
 * Mancala in the browser: a long navy enamel board with a brass rim, paper
 * showing through the pits and stores, and neutral glass stones that differ
 * only in lightness. Your pits run along the bottom toward your store on the
 * right (on a phone the board stands up: your pits down the left, your store
 * at the bottom). Each row carries its owner's mark, the brass ring or the
 * ivory star. A move replays stone by stone: the pit's stones lift, then each
 * one travels in a small arc to the next pit along the way and settles. A
 * capture or the final sweep carries its stones to the store the same way,
 * and the store's count ticks up as they land.
 * Game rules live in mancala.js; this file only draws.
 */
import { h, vars, piece } from '../dom.js';
import { PITS, STORE, pitIndex } from './mancala.js';

/** Time between one stone leaving the hand and the next. */
const STEP_MS = 150;
/** How long a stone is in the air; matches the mfly animation. */
const FLY_MS = 340;
/** Time between stones of a capture, and of the sweep at the end. */
const TAKE_MS = 45;
const SWEEP_MS = 32;
/** Stones drawn per pit and per store; past that the count says the rest. */
const PIT_CAP = 17;
const STORE_CAP = 36;

/** A steady pseudo-random number in [0, 1) for a hole, a place in it and a purpose. */
function rnd(i, k, salt) {
  let x = (i * 374761393 + k * 668265263 + salt * 2147483647) | 0;
  x = Math.imul(x ^ (x >>> 13), 1274126177);
  x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
}

/** Scatter positions inside a pit, as fractions, filled from the middle outward. */
const SPOTS = (() => {
  const out = [[0.5, 0.5]];
  const rings = [[0.2, 6], [0.34, 10]];
  for (const [rad, n] of rings) for (let k = 0; k < n; k++) out.push([0.5 + rad * Math.cos((k / n) * 2 * Math.PI + rad * 7), 0.5 + rad * 0.92 * Math.sin((k / n) * 2 * Math.PI + rad * 7)]);
  return out;
})();

/**
 * Places in a store, as [along, across] fractions of the long pill: three
 * loose lanes, filled from the middle toward both ends.
 */
const STORE_SPOTS = Array.from({ length: STORE_CAP }, (_, k) => {
  const row = Math.floor(k / 3);
  const off = (row % 2 ? 1 : -1) * Math.ceil(row / 2);
  const lane = [1, 0, 2][k % 3] - 1;
  return [0.5 + off * 0.07, 0.5 + lane * 0.23 * (1 - Math.abs(off) * 0.06)];
});

/** A stone's look comes from its hole and place, so it keeps its look across draws. */
const tone = (i, k) => (i * 7 + k * 5 + (k >> 1)) % 3;

const plain = (n) => n.replace(' (you)', '');
const isStore = (i) => i === STORE[0] || i === STORE[1];
const capOf = (i) => (isStore(i) ? STORE_CAP : PIT_CAP);

/**
 * Grid places for each of the 14 holes, from the viewer's side:
 * wide boards are 8 columns by 2 rows; tall boards 2 columns by 8 rows.
 */
function places(me) {
  const them = 1 - me;
  const at = new Array(14);
  for (let k = 0; k < PITS; k++) {
    at[pitIndex(me, k)] = { hc: k + 2, hr: 2, vc: 1, vr: k + 2 };
    at[pitIndex(them, k)] = { hc: 7 - k, hr: 1, vc: 2, vr: 7 - k };
  }
  at[STORE[me]] = { hc: 8, hr: '1 / span 2', vc: '1 / span 2', vr: 8 };
  at[STORE[them]] = { hc: 1, hr: '1 / span 2', vc: '1 / span 2', vr: 1 };
  return at;
}

/**
 * The stone at place k of hole i: a slightly oval glass bead, nudged off its
 * spot and turned a little, so no two piles look alike. Past the cap, a stone
 * lands on a place that is already taken.
 */
function stone(i, k, cls = '') {
  const slot = k % capOf(i);
  const el = h(`span.mstone.tone-${tone(i, slot)}${cls}`);
  const pct = (f) => `${(f * 100).toFixed(1)}%`;
  const turn = { r: `${Math.round((rnd(i, slot, 3) - 0.5) * 70)}deg`, s: (0.94 + rnd(i, slot, 4) * 0.12).toFixed(2) };
  if (isStore(i)) {
    const [along, across] = STORE_SPOTS[slot];
    const a = along + (rnd(i, slot, 1) - 0.5) * 0.03;
    const c = across + (rnd(i, slot, 2) - 0.5) * 0.1;
    // A store stands tall on a wide board and lies flat on a phone.
    return vars(el, { x: pct(c), y: pct(a), px: pct(a), py: pct(c), ...turn });
  }
  const [x, y] = SPOTS[slot];
  return vars(el, { x: pct(x + (rnd(i, slot, 1) - 0.5) * 0.07), y: pct(y + (rnd(i, slot, 2) - 0.5) * 0.07), ...turn });
}

function stones(i, n, fadeFrom = Infinity) {
  const out = [];
  for (let k = 0; k < Math.min(n, capOf(i)); k++) out.push(stone(i, k, k >= fadeFrom ? '.is-in' : ''));
  return out;
}

/** How long a move takes to play out on the board, from its record. */
function moveMs(last) {
  if (!last) return 0;
  let ms = STEP_MS * last.path.length + FLY_MS;
  if (last.capture) ms += TAKE_MS * last.capture.count + FLY_MS;
  if (last.sweep) ms += SWEEP_MS * (last.sweep[0] + last.sweep[1]) + FLY_MS;
  return ms + 60;
}

export default {
  pieces: 'brass',
  intro: 'Sow stones counterclockwise around the board and into your store. End in your store to go again; end in an empty pit of yours to capture. Most stones wins.',

  rules() {
    return h(
      'ul',
      null,
      h('li', null, 'Kalah rules. Each player has six pits and a store, and every pit starts with four stones.'),
      h('li', null, 'Tap one of your pits: its stones are picked up and dropped one at a time into the pits that follow, counterclockwise, including your own store but never the other player’s.'),
      h('li', null, 'If your last stone lands in your store, you move again.'),
      h('li', null, 'If your last stone lands in an empty pit on your side and the pit across holds stones, you capture them and that last stone into your store.'),
      h('li', null, 'When either side runs out of stones, each player adds the stones left on their own side to their store. More stones wins; equal is a draw.'),
      h('li', null, 'A rematch swaps who moves first. Keys 1 to 6 pick your pits, starting with the one farthest from your store.'),
    );
  },

  score(v) {
    const m = v.match;
    return { points: m ? [m.pits[STORE[0]], m.pits[STORE[1]]] : null, pips: v.series.wins, pipMax: 4, pipLabel: 'matches won', label: m ? `Move ${m.moves + (v.status === 'over' ? 0 : 1)}` : '' };
  },

  reason(v) {
    const m = v.match;
    const a = m.pits[STORE[0]];
    const b = m.pits[STORE[1]];
    return v.result.winner === null ? `${a} stones each.` : `${Math.max(a, b)} stones to ${Math.min(a, b)}.`;
  },

  /** The house waits for a move's stones to land before it moves. */
  houseDelay(v) {
    const last = v.match && v.match.last;
    return last ? moveMs(last) + 350 : 550;
  },

  /** The result waits for the last stones too. */
  settle(v) {
    return moveMs(v.match && v.match.last);
  },

  mount(ctx) {
    const el = h('div.mancala');
    let current = null;
    let shownMoves = -1;
    let shownPits = null;
    let timers = [];
    let busy = false;

    const stop = () => {
      timers.forEach(clearTimeout);
      timers = [];
      busy = false;
    };
    const later = (ms, fn) => timers.push(setTimeout(fn, ms));
    const hole = (i) => el.querySelector(`[data-hole="${i}"]`);

    function render(v, info) {
      current = { v, info };
      const m = v.match;
      const fresh = m.moves !== shownMoves;
      const replay = fresh && m.last && shownPits && m.moves === shownMoves + 1 && !ctx.reduced.matches;
      const before = shownPits;
      shownMoves = m.moves;
      shownPits = m.pits.slice();
      stop();
      // With reduced motion a move simply appears, its new stones fading in.
      if (!replay) return build(v, info, m.pits, { done: true, fadeFrom: fresh && before && ctx.reduced.matches ? before : null });
      play(v, info, before);
    }

    /**
     * Replay the last move on the board as it was: lift the pit's stones,
     * send one to each hole along the path, then carry a capture and the
     * final sweep to the stores. The board is rebuilt once, at the end.
     */
    function play(v, info, before) {
      const m = v.match;
      const last = m.last;
      const shown = before.slice();
      const from = pitIndex(last.seat, last.pit);
      busy = true;
      build(v, info, shown, { mover: last.seat });
      let z = 10;

      /** One stone leaves hole a and lands in hole b; the counts follow it. */
      const send = (a, b, popAtEnd = false) => {
        const dest = hole(b);
        const src = hole(a);
        if (!dest || !src) return;
        shown[b]++;
        const n = shown[b];
        const st = stone(b, n - 1, '.is-fly');
        const cup = dest.querySelector('.mstones');
        cup.append(st);
        const to = st.getBoundingClientRect();
        const cupFrom = src.querySelector('.mstones').getBoundingClientRect();
        const dx = cupFrom.left + cupFrom.width / 2 - (to.left + to.width / 2);
        const dy = cupFrom.top + cupFrom.height / 2 - (to.top + to.height / 2);
        vars(st, { dx: `${dx.toFixed(1)}px`, dy: `${dy.toFixed(1)}px`, lift: `${Math.min(26, 10 + Math.hypot(dx, dy) * 0.07).toFixed(1)}px` });
        // A stone in the air passes over the holes on its way.
        dest.style.zIndex = String(z++);
        later(FLY_MS * 0.84, () => {
          const count = dest.querySelector('.mcount');
          count.textContent = String(n);
          if (popAtEnd) {
            count.classList.remove('is-tick');
            void count.offsetWidth;
            count.classList.add('is-tick');
          }
        });
      };

      /** Hole a gives up one stone: the topmost leaves the pit as it takes off. */
      const take = (a) => {
        const src = hole(a);
        if (!src) return;
        shown[a]--;
        const all = src.querySelectorAll('.mstone:not(.is-lift)');
        if (shown[a] < all.length) all[all.length - 1]?.remove();
        src.querySelector('.mcount').textContent = String(shown[a]);
      };

      // Pick the pit up.
      const src = hole(from);
      src.querySelectorAll('.mstone').forEach((st) => st.classList.add('is-lift'));
      src.querySelector('.mcount').textContent = '0';
      src.classList.add('is-from');
      shown[from] = 0;

      // Sow.
      let at = STEP_MS;
      last.path.forEach((i, k) => {
        later(at, () => send(from, i, isStore(i) && k === last.path.length - 1));
        at += STEP_MS;
      });
      at += FLY_MS - STEP_MS;

      // A capture: the stones across, then the capturing stone, into the store.
      if (last.capture) {
        const store = STORE[last.seat];
        const order = [...Array.from({ length: last.capture.count - 1 }, () => last.capture.from), last.capture.at];
        order.forEach((a, k) => {
          later(at, () => {
            take(a);
            send(a, store, k === order.length - 1);
          });
          at += TAKE_MS;
        });
        at += FLY_MS;
      }

      // The end of the game: each side's remaining stones go home.
      if (last.sweep) {
        for (const seat of [0, 1]) {
          const store = STORE[seat];
          const order = [];
          for (let k = 0; k < PITS; k++) {
            const a = pitIndex(seat, k);
            const left = (last.capture && (a === last.capture.at || a === last.capture.from) ? 0 : shownAfterSow(before, last, a));
            for (let c = 0; c < left; c++) order.push(a);
          }
          order.forEach((a, k) => {
            later(at, () => {
              take(a);
              send(a, store, k === order.length - 1);
            });
            at += SWEEP_MS;
          });
        }
        at += FLY_MS;
      }

      later(at + 40, () => {
        busy = false;
        build(v, info, m.pits, { done: true, turned: m.turn !== last.seat });
      });
    }

    /** How many stones hole a holds once the sowing is done, before any capture or sweep. */
    function shownAfterSow(before, last, a) {
      const from = pitIndex(last.seat, last.pit);
      return (a === from ? 0 : before[a]) + last.path.filter((i) => i === a).length;
    }

    function build(v, info, pits, phase) {
      const m = v.match;
      // One screen keeps one board: seat A along the bottom, and whoever is to move gets live pits.
      const me = info.local || info.perspective < 0 ? 0 : info.perspective;
      const actor = info.local ? m.turn : me;
      const at = places(me);
      const last = m.last;
      const canMove = info.canMove && phase.done;
      const playing = v.status === 'playing';
      // Whose row is lit: the player sowing while a move plays out, then the player to move.
      const lit = phase.done ? (playing ? m.turn : -1) : phase.mover;
      const holes = [];
      for (let i = 0; i < 14; i++) {
        const store = isStore(i);
        const owner = i < 7 ? 0 : 1;
        const n = pits[i];
        const label = h('span.mcount', { 'aria-hidden': 'true' }, String(n));
        const inner = [h('span.mstones', null, stones(i, n, phase.fadeFrom ? phase.fadeFrom[i] : Infinity)), label];
        const p = at[i];
        let node;
        if (store) {
          node = h(
            `div.mstore.seat-${owner}${v.status === 'over' && v.result && v.result.winner === owner ? '.is-won' : ''}`,
            { role: 'img', 'data-hole': i, 'aria-label': `${plain(info.names[owner])}’s store, ${n} stones` },
            h('span.mstore-mark', { 'aria-hidden': 'true' }, piece(owner, 'wicon')),
            inner,
          );
        } else {
          const mine = owner === me;
          const k = i - owner * 7;
          const live = canMove && owner === actor && n > 0;
          node = h(
            `button.mpit.seat-${owner}${mine ? '' : '.is-theirs'}${phase.done && last && pitIndex(last.seat, last.pit) === i ? '.is-from' : ''}`,
            {
              type: 'button',
              'data-key': `pit-${i}`,
              'data-hole': i,
              disabled: !live,
              'aria-label': `${mine && !info.local ? 'Your' : `${plain(info.names[owner])}’s`} pit ${k + 1}, ${n} ${n === 1 ? 'stone' : 'stones'}`,
              onclick: () => live && !busy && ctx.submit({ pit: k }),
            },
            inner,
          );
        }
        vars(node, { hc: p.hc, hr: p.hr, vc: p.vc, vr: p.vr });
        holes.push(node);
      }

      let sentence = '';
      if (last && phase.done) {
        const who = !info.local && last.seat === info.perspective ? 'You' : plain(info.names[last.seat]);
        const bits = [`${who} sowed ${last.path.length} ${last.path.length === 1 ? 'stone' : 'stones'}`];
        if (last.capture) bits.push(`captured ${last.capture.count}`);
        if (last.extra) bits.push('landed in the store and goes again');
        sentence = `${bits.join(', ')}. `;
        if (last.sweep) sentence += `One side is empty, so the stones left go to their owners’ stores: ${last.sweep[0]} to ${plain(info.names[0])}, ${last.sweep[1]} to ${plain(info.names[1])}. `;
      }
      if (playing && phase.done) {
        if (info.canMove) sentence += info.local && !info.names[1].startsWith('The house') ? `${plain(info.names[m.turn])}, your move.` : 'Your move.';
        else sentence += `Waiting for ${plain(info.names[m.turn])}…`;
      }
      const mark = (seat, where) => h(`div.mrow-mark.is-${where}${lit === seat ? '.is-turn' : ''}`, { 'aria-hidden': 'true' }, piece(seat, 'wicon'), h('span.mrow-name', null, plain(info.names[seat])));
      // While a move plays out the line shows the sower's piece; the turn's piece swaps in when it is done.
      const turnPiece = !playing ? null : phase.done ? h(`span.sturn${phase.turned ? '.is-turned' : ''}`, null, piece(m.turn, 'wicon')) : h('span.sturn-wait', null, piece(phase.mover, 'wicon'));
      el.replaceChildren(
        mark(1 - me, 'top'),
        h('div.mframe', null, h(`div.mboard${lit >= 0 ? '.is-lit' : ''}`, { role: 'group', 'aria-label': 'Board' }, holes)),
        mark(me, 'bottom'),
        h('p.sline', { 'aria-live': 'polite' }, turnPiece, sentence || ' '),
      );
    }

    document.addEventListener('keydown', (e) => {
      if (!current?.info.canMove || busy || !el.isConnected || e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
      if (/^[1-6]$/.test(e.key)) {
        e.preventDefault();
        const k = Number(e.key) - 1;
        const actor = current.info.local ? current.v.match.turn : current.info.perspective;
        if (current.v.match.pits[pitIndex(actor, k)] > 0) ctx.submit({ pit: k });
      }
    });

    return { el, render };
  },
};
