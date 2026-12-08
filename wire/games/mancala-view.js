/**
 * Mancala in the browser: a long navy enamel board with a brass rim, paper
 * showing through the pits and stores, and neutral glass stones that differ
 * only in lightness. Your pits run along the bottom toward your store on the
 * right (on a phone the board stands up: your pits down the left, your store
 * at the bottom). Each row carries its owner's mark, the brass ring or the
 * ivory star. A move replays stone by stone: the pit empties, then one stone
 * drops into each pit along the way with a small bounce.
 * Game rules live in mancala.js; this file only draws.
 */
import { h, vars, piece } from '../dom.js';
import { PITS, STORE, pitIndex } from './mancala.js';

const STEP_MS = 150;
/** Stones drawn per pit; past that the count says the rest. */
const SHOWN = 14;

/** Scatter positions inside a pit, as fractions, filled from the middle outward. */
const SPOTS = (() => {
  const out = [[0.5, 0.5]];
  const rings = [[0.2, 6], [0.34, 10]];
  for (const [rad, n] of rings) for (let k = 0; k < n; k++) out.push([0.5 + rad * Math.cos((k / n) * 2 * Math.PI + rad * 7), 0.5 + rad * 0.92 * Math.sin((k / n) * 2 * Math.PI + rad * 7)]);
  return out;
})();

/** A stone's look comes from its pit and place, so it keeps its look across renders. */
const tone = (i, k) => (i * 7 + k * 5 + (k >> 1)) % 3;

const plain = (n) => n.replace(' (you)', '');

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

function stones(i, n, newFrom = Infinity, cap = SHOWN) {
  const shown = Math.min(n, cap);
  const out = [];
  for (let k = 0; k < shown; k++) {
    const [x, y] = SPOTS[k % SPOTS.length];
    out.push(vars(h(`span.mstone.tone-${tone(i, k)}${k >= newFrom ? '.is-new' : ''}`), { x: `${(x * 100).toFixed(1)}%`, y: `${(y * 100).toFixed(1)}%` }));
  }
  return out;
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
    return last ? 400 + last.path.length * STEP_MS + (last.capture || last.sweep ? 300 : 0) : 550;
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

    function render(v, info) {
      current = { v, info };
      const m = v.match;
      const fresh = m.moves !== shownMoves;
      const replay = fresh && m.last && shownPits && m.moves === shownMoves + 1 && !ctx.reduced.matches;
      const before = shownPits;
      shownMoves = m.moves;
      shownPits = m.pits.slice();
      stop();
      if (!replay) return draw(v, info, m.pits, { done: true });
      // Replay the move: lift the stones, drop one per step, then the capture or sweep.
      const last = m.last;
      const shown = before.slice();
      const from = pitIndex(last.seat, last.pit);
      shown[from] = 0;
      busy = true;
      draw(v, info, shown, { lifted: from });
      last.path.forEach((i, k) => {
        timers.push(
          setTimeout(() => {
            shown[i]++;
            draw(v, info, shown, { dropped: i, step: k });
          }, STEP_MS * (k + 1)),
        );
      });
      timers.push(
        setTimeout(
          () => {
            busy = false;
            draw(v, info, m.pits, { done: true, settle: !!(last.capture || last.sweep) });
          },
          STEP_MS * (last.path.length + 1) + (last.capture || last.sweep ? 250 : 0),
        ),
      );
    }

    function draw(v, info, pits, phase) {
      const m = v.match;
      // One screen keeps one board: seat A along the bottom, and whoever is to move gets live pits.
      const me = info.local || info.perspective < 0 ? 0 : info.perspective;
      const actor = info.local ? m.turn : me;
      const at = places(me);
      const last = m.last;
      const canMove = info.canMove && phase.done;
      const holes = [];
      for (let i = 0; i < 14; i++) {
        const isStore = i === STORE[0] || i === STORE[1];
        const owner = i < 7 ? 0 : 1;
        const n = pits[i];
        const cap = isStore ? SPOTS.length : SHOWN;
        const newFrom = phase.dropped === i ? Math.min(n, cap) - 1 : Infinity;
        const label = h('span.mcount', { 'aria-hidden': 'true' }, String(n));
        const inner = [h('span.mstones', null, stones(i, n, newFrom, cap)), label];
        const p = at[i];
        let node;
        if (isStore) {
          node = h(
            `div.mstore.seat-${owner}${phase.settle && (i === STORE[0] || i === STORE[1]) ? '.is-gain' : ''}`,
            { role: 'img', 'aria-label': `${plain(info.names[owner])}’s store, ${n} stones` },
            h('span.mstore-mark', { 'aria-hidden': 'true' }, piece(owner, 'wicon')),
            inner,
          );
        } else {
          const mine = owner === me;
          const k = i - owner * 7;
          const live = canMove && owner === actor && n > 0;
          node = h(
            `button.mpit.seat-${owner}${mine ? '' : '.is-theirs'}${phase.lifted === i || (phase.done && last && pitIndex(last.seat, last.pit) === i) ? '.is-from' : ''}${phase.dropped === i ? '.is-drop' : ''}`,
            {
              type: 'button',
              'data-key': `pit-${i}`,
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
      if (v.status === 'playing' && phase.done) {
        if (info.canMove) sentence += info.local && !info.names[1].startsWith('The house') ? `${plain(info.names[m.turn])}, your move.` : 'Your move.';
        else sentence += `Waiting for ${plain(info.names[m.turn])}…`;
      }
      el.replaceChildren(
        h('div.mrow-mark.is-top', { 'aria-hidden': 'true' }, piece(1 - me, 'wicon'), plain(info.names[1 - me])),
        h('div.mframe', null, h('div.mboard', { role: 'group', 'aria-label': 'Board' }, holes)),
        h('div.mrow-mark.is-bottom', { 'aria-hidden': 'true' }, piece(me, 'wicon'), plain(info.names[me])),
        h('p.sline', { 'aria-live': 'polite' }, v.status === 'playing' ? h('span.sturn', null, piece(m.turn, 'wicon')) : null, sentence || ' '),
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
