/**
 * Five Fronts in the browser, Map Room style: five territory tiles on a
 * paper map, a brass medallion with each front's value, division tokens that
 * stack on the tiles, a tray of ten at the bottom, and a front-by-front
 * reveal. Game rules live in fronts.js; this file only draws.
 */
import { h, s, vars, seatIcon } from '../dom.js';
import { FRONT_NAMES, DIVISIONS, ROUNDS, VALUE_SET } from './fronts.js';

/** One front resolves every STEP ms during a reveal. */
const STEP = 600;
const STEP_REDUCED = 300;

/** Fictional territories: an outline and a few terrain marks each (viewBox 0 0 120 90). */
const LAND = [
  {
    outline: 'M14 30C20 12 48 8 62 14C78 6 104 14 108 32C116 48 104 70 86 74C70 84 40 82 28 72C10 64 6 44 14 30Z',
    marks: 'M34 54l8-12 8 12M52 52l9-14 9 14M73 56l7-10 7 10',
  },
  {
    outline: 'M10 22C30 10 56 18 72 12C92 6 112 20 110 40C108 56 96 60 100 74C84 84 58 76 40 82C20 86 8 68 12 52C14 40 4 32 10 22Z',
    marks: 'M26 60q6-5 12 0t12 0M62 66q6-5 12 0t12 0M42 34q6-5 12 0t12 0',
  },
  {
    outline: 'M18 16C38 6 70 14 88 10C108 8 114 34 104 48C98 60 112 72 96 80C76 88 50 78 32 82C14 84 10 62 16 48C20 36 8 26 18 16Z',
    marks: 'M60 14C58 36 62 46 56 60M56 60C48 68 40 72 34 80M56 60C62 70 70 74 80 80M58 40C70 44 80 46 92 50',
  },
  {
    outline: 'M12 34C14 16 36 10 52 16C66 22 76 8 94 12C112 16 114 40 106 54C100 66 106 80 86 82C66 84 52 74 36 80C16 84 8 66 14 54C18 46 10 42 12 34Z',
    marks: 'M24 64 40 44 52 58 66 34 80 50 96 30',
  },
  {
    outline: 'M16 20C34 8 62 12 80 10C100 8 112 24 108 42C106 58 112 68 98 78C80 88 52 80 34 84C16 86 6 70 10 54C12 42 6 30 16 20Z',
    marks: 'M30 40l2-5 2 5M50 58l2-5 2 5M74 36l2-5 2 5M86 62l2-5 2 5M40 70l2-5 2 5',
  },
];

function land(i) {
  const ink = { fill: 'none', stroke: '#0E1722', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  return s(
    'svg',
    { class: 'fland', viewBox: '0 0 120 90', preserveAspectRatio: 'xMidYMid meet', 'aria-hidden': 'true', focusable: 'false' },
    s('path', { d: LAND[i].outline, fill: '#E4D8BC' }),
    s('path', { d: LAND[i].outline, ...ink, 'stroke-opacity': 0.5, 'stroke-width': 1.1 }),
    s('path', { d: LAND[i].outline, ...ink, 'stroke-opacity': 0.22, 'stroke-width': 0.8, 'stroke-dasharray': '2 2.5', transform: 'translate(60 45) scale(.88) translate(-60 -45)' }),
    s('path', { d: LAND[i].marks, ...ink, 'stroke-opacity': 0.32, 'stroke-width': 1.2 }),
  );
}

/** A stack of division tokens with its count. */
function stack(seat, n, side) {
  const tokens = h('span.ftokens', { 'aria-hidden': 'true' });
  for (let k = 0; k < n; k++) tokens.append(seatIcon(seat, 'ftoken'));
  return h(`span.fstack.side-${side}`, { 'data-n': String(n) }, tokens, h('span.fcount', null, String(n)));
}

function rulesList() {
  return h(
    'ul',
    null,
    h('li', null, `Each round shows five fronts, each worth points. The values change every round (drawn from ${VALUE_SET.join(', ')}).`),
    h('li', null, `Both players secretly split exactly ${DIVISIONS} divisions across the fronts: tap a front to send one, tap minus to pull one back. Zero is fine.`),
    h('li', null, 'Orders open together. More divisions on a front takes its points. A tie is a stalemate and takes nothing.'),
    h('li', null, `After ${ROUNDS} rounds the most points wins. Equal points goes to whoever took more fronts.`),
    h('li', null, 'The pips in the top bar count rounds won (more points that round), up to four.'),
    h('li', null, 'The house watches where you stack and leans just past it.'),
  );
}

export default {
  intro: 'Five fronts, ten divisions, seven rounds. Split your forces in secret; the bigger force on each front takes its points.',

  rules: rulesList,

  /** For the top bar. Pips count rounds won, up to four. */
  score(v) {
    const m = v.match;
    if (!m) return { points: null, pips: [0, 0], pipMax: 4, pipLabel: 'rounds won', label: '' };
    const won = [0, 0];
    for (const r of m.log) if (r.points[0] !== r.points[1]) won[r.points[0] > r.points[1] ? 0 : 1]++;
    return {
      points: m.score,
      pips: won,
      pipMax: 4,
      pipLabel: 'rounds won',
      label: v.status === 'over' ? 'Final' : `Round ${Math.min(m.log.length + 1, ROUNDS)} of ${ROUNDS}`,
    };
  },

  reason(v, nm) {
    const m = v.match;
    const short = (i) => nm[i].replace(' (you)', '');
    if (v.result.reason === 'points') return `${Math.max(...m.score)} to ${Math.min(...m.score)} on points.`;
    if (v.result.reason === 'fronts') return `Level on ${m.score[0]} points; ${short(v.result.winner)} took more fronts, ${Math.max(...m.fronts)} to ${Math.min(...m.fronts)}.`;
    return `Level on ${m.score[0]} points and ${m.fronts[0]} fronts each.`;
  },

  mount(ctx) {
    const el = h('div.fronts');
    let draft = [0, 0, 0, 0, 0];
    let draftRound = 0;
    let ack = null; // rounds the player has finished watching
    let animated = null; // the last round whose reveal has played
    let revealAt = 0;
    let flipRound = 0;
    let last = null; // the latest view and info, for re-rendering locally

    const step = () => (ctx.reduced.matches ? STEP_REDUCED : STEP);

    function render(v, info) {
      last = { v, info };
      const m = v.match;
      const round = m.log.length + 1;
      // First sight of this match (a fresh page, or a rematch): nothing to replay.
      if (ack === null || m.log.length < ack || m.log.length < animated) {
        ack = m.log.length;
        animated = m.log.length;
      }
      if (draftRound !== round) {
        draft = [0, 0, 0, 0, 0];
        draftRound = round;
      }
      const latest = m.log[m.log.length - 1];
      const revealing = latest && (m.log.length > ack || v.status === 'over');
      if (revealing && m.log.length > animated) {
        animated = m.log.length;
        revealAt = performance.now();
        tickScores(latest, m.score);
      }
      el.replaceChildren(revealing ? reveal(v, info, latest) : orders(v, info));
    }

    /** During a reveal the top bar counts up front by front. */
    function tickScores(entry, totals) {
      const shown = [totals[0] - entry.points[0], totals[1] - entry.points[1]];
      requestAnimationFrame(() =>
        [0, 1].forEach((i) => {
          const target = ctx.scoreEl(i);
          if (target) target.textContent = String(shown[i]);
        }),
      );
      entry.won.forEach((w, i) => {
        if (w === null) return;
        setTimeout(() => {
          shown[w] += entry.values[i];
          const target = ctx.scoreEl(w);
          if (!target) return;
          target.textContent = String(shown[w]);
          target.classList.remove('is-pop');
          void target.offsetWidth;
          target.classList.add('is-pop');
        }, i * step() + 480);
      });
    }

    // ─── Writing orders ─────────────────────────────────────────────────

    function orders(v, info) {
      const m = v.match;
      const seat = info.perspective >= 0 ? info.perspective : 0;
      const locked = info.mine ? info.mine.alloc : null;
      const left = DIVISIONS - draft.reduce((a, b) => a + b, 0);
      const flip = flipRound !== m.log.length + 1;
      flipRound = m.log.length + 1;
      const waitingOn = v.toMove.filter((i) => !v.submitted[i]).map((i) => info.names[i].replace(' (you)', ''));

      const tiles = m.values.map((value, i) => {
        const n = locked ? locked[i] : info.canMove ? draft[i] : 0;
        const tile = h(
          `div.ftile${flip ? '.is-flip' : ''}${info.canMove ? '.is-live' : ''}`,
          { 'data-i': String(i) },
          land(i),
          h('span.fname', null, FRONT_NAMES[i]),
          h('span.fmedal', { 'aria-hidden': 'true' }, h('span.fmedal-face', null, String(value)), h('span.fmedal-unit', null, 'pts')),
          h(
            'span.ffield',
            { 'aria-hidden': 'true' },
            seat === 0 ? stack(0, n, 0) : h('span.fstack.side-0'),
            h('span.fline'),
            seat === 1 ? stack(1, n, 1) : h('span.fstack.side-1'),
          ),
        );
        vars(tile, { d: `${i * 70}ms` });
        if (info.canMove) {
          tile.append(
            h('button.ftile-hit', {
              type: 'button',
              'data-key': `tile-${i}`,
              'aria-label': `${FRONT_NAMES[i]}, worth ${value}. ${draft[i]} placed. ${left ? 'Add a division.' : 'No divisions left.'}`,
              'aria-disabled': left === 0 ? 'true' : null,
              onclick: () => change(i, +1),
            }),
            h(
              'button.ftile-minus',
              { type: 'button', 'data-key': `minus-${i}`, 'aria-label': `Pull one division back from ${FRONT_NAMES[i]}`, disabled: draft[i] === 0, onclick: () => change(i, -1) },
              '−',
            ),
          );
        }
        return tile;
      });

      const kids = [
        h(
          'div.fmap-head',
          null,
          h('h2.fround', null, `Round ${m.log.length + 1}`, h('span.fround-of', null, ` of ${ROUNDS}`)),
          info.local && info.canMove ? h(`span.fwho.seat-${seat}`, null, seatIcon(seat, 'wicon'), `${info.names[seat]}'s orders`) : null,
        ),
        h('div.ftiles', null, tiles),
      ];

      if (info.canMove) {
        const tray = h('span.ftray-tokens', { role: 'img', 'aria-label': `${left} of ${DIVISIONS} divisions left in the tray` });
        for (let k = 0; k < DIVISIONS; k++) tray.append(k < left ? seatIcon(seat, 'ftoken ftoken-tray') : h('span.fslot'));
        kids.push(
          h(
            `div.ftray${left === 0 ? '.is-empty' : ''}`,
            null,
            h('span.ftray-label', null, left === 0 ? 'All divisions deployed' : `Tap a front to send a division · ${left} left`),
            tray,
            h(
              'span.ftray-actions',
              null,
              h('button.wbtn.quiet', { type: 'button', disabled: left === DIVISIONS, onclick: () => ((draft = [0, 0, 0, 0, 0]), redraw()) }, 'Clear'),
              h(
                'button.wbtn.fcommit',
                {
                  type: 'button',
                  'data-key': 'commit',
                  disabled: left !== 0,
                  onclick: async () => {
                    const r = await ctx.submit({ alloc: draft.slice() });
                    if (r.ok) draft = [0, 0, 0, 0, 0];
                  },
                },
                'Commit orders',
              ),
            ),
          ),
        );
      } else if (waitingOn.length) {
        kids.push(h('p.fsealed', { role: 'status' }, locked ? 'Your orders are sealed. ' : '', `Waiting for ${waitingOn.join(' and ')}…`));
      }
      return h('div.fmap', null, kids);
    }

    function change(i, d) {
      const left = DIVISIONS - draft.reduce((a, b) => a + b, 0);
      if (d > 0 && left === 0) return;
      draft[i] = Math.max(0, draft[i] + d);
      redraw();
      el.querySelector(`[data-key="${d > 0 || draft[i] === 0 ? 'tile' : 'minus'}-${i}"]`)?.focus();
    }

    function redraw() {
      if (last) render(last.v, last.info);
    }

    // ─── The reveal ─────────────────────────────────────────────────────

    function reveal(v, info, entry) {
      const nm = info.names.map((n) => n.replace(' (you)', ''));
      const elapsed = performance.now() - revealAt;
      const settled = elapsed > 5 * step() + 900;
      const tiles = entry.values.map((value, i) => {
        const w = entry.won[i];
        const tile = h(
          'div.ftile.is-result',
          { 'data-i': String(i), 'data-result': w === null ? 'tie' : String(w) },
          land(i),
          h(`span.ffill${w === null ? '.is-tie' : '.seat-' + w}`, { 'aria-hidden': 'true' }),
          h('span.fname', null, FRONT_NAMES[i]),
          h('span.fmedal', { 'aria-hidden': 'true' }, h('span.fmedal-face', null, String(value)), h('span.fmedal-unit', null, 'pts')),
          h('span.ffield', { 'aria-hidden': 'true' }, stack(0, entry.alloc[0][i], 0), h('span.fline'), stack(1, entry.alloc[1][i], 1)),
          w === null ? h('span.fstamp', { 'aria-hidden': 'true' }, 'Stalemate') : h(`span.ffly.seat-${w}`, { 'aria-hidden': 'true' }, seatIcon(w, 'wicon'), `+${value}`),
          h(
            'span.visually-hidden',
            null,
            `${FRONT_NAMES[i]}, worth ${value}: ${nm[0]} ${entry.alloc[0][i]}, ${nm[1]} ${entry.alloc[1][i]}. ${w === null ? 'Stalemate.' : `${nm[w]} takes ${value}.`}`,
          ),
        );
        // A negative offset keeps the animation in step if the page redraws mid-reveal.
        vars(tile, { d: `${i * step() - elapsed}ms`, shove: w === null ? 0 : w === 0 ? 1 : -1 });
        return tile;
      });
      const more = v.status === 'playing';
      return h(
        `div.fmap.is-reveal${settled ? '.is-settled' : ''}`,
        null,
        h(
          'div.fmap-head',
          null,
          h('h2.fround', null, `Round ${entry.round} report`),
          h('span.fround-sum', null, seatIcon(0, 'wicon'), h('span', null, `${nm[0]} +${entry.points[0]}`), seatIcon(1, 'wicon'), h('span', null, `${nm[1]} +${entry.points[1]}`)),
        ),
        h('div.ftiles', null, tiles),
        more
          ? h(
              'div.fnext',
              null,
              h(
                'button.wbtn.big',
                {
                  type: 'button',
                  'data-key': 'next',
                  onclick: () => {
                    ack = entry.round;
                    redraw();
                    el.querySelector('.ftile-hit')?.focus();
                  },
                },
                `On to round ${entry.round + 1}`,
              ),
            )
          : null,
      );
    }

    // Keys on a focused tile: + or right adds, - or left pulls back, up and down move.
    el.addEventListener('keydown', (e) => {
      const m = (e.target?.dataset?.key || '').match(/^(tile|minus)-(\d)$/);
      if (!m) return;
      const i = Number(m[2]);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        el.querySelector(`[data-key="tile-${(i + (e.key === 'ArrowDown' ? 1 : 4)) % 5}"]`)?.focus();
      } else if (e.key === '+' || e.key === '=' || e.key === 'ArrowRight') {
        e.preventDefault();
        change(i, +1);
      } else if (e.key === '-' || e.key === 'ArrowLeft' || e.key === 'Backspace') {
        e.preventDefault();
        change(i, -1);
      }
    });

    return { el, render };
  },
};
