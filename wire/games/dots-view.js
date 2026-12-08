/**
 * Dots and Boxes in the browser: a paper card in a navy enamel frame with a
 * brass rim, brass studs for the dots, and ink lines. A closed box takes a
 * wash and drops in its owner's piece: the brass ring or the ivory star.
 * Each line has a wide invisible tap strip, so it is easy to hit on a phone.
 * Game rules live in dots.js; this file only draws.
 */
import { h, s, piece } from '../dom.js';
import { N, LINES, H_LINES, BOXES } from './dots.js';

const STEP = 20;
const PAD = 5;
const VIEW = PAD * 2 + STEP * N;
const ROWS = 'ABCDEF';

/** A line's two end dots as [x1, y1, x2, y2] in chart units, and its name. */
function geom(l) {
  if (l < H_LINES) {
    const r = Math.floor(l / N);
    const c = l % N;
    return { x1: PAD + c * STEP, y1: PAD + r * STEP, x2: PAD + (c + 1) * STEP, y2: PAD + r * STEP, h: true, name: `${ROWS[c]}${r + 1} to ${ROWS[c + 1]}${r + 1}` };
  }
  const k = l - H_LINES;
  const r = Math.floor(k / (N + 1));
  const c = k % (N + 1);
  return { x1: PAD + c * STEP, y1: PAD + r * STEP, x2: PAD + c * STEP, y2: PAD + (r + 1) * STEP, h: false, name: `${ROWS[c]}${r + 1} to ${ROWS[c]}${r + 2}` };
}
const GEOM = Array.from({ length: LINES }, (_, l) => geom(l));
const pct = (u) => `${((u / VIEW) * 100).toFixed(3)}%`;

const plain = (n) => n.replace(' (you)', '');

export default {
  pieces: 'brass',
  intro: 'Take turns drawing a line between two dots. Close the fourth side of a box to claim it and draw again. Most boxes wins.',

  rules() {
    return h(
      'ul',
      null,
      h('li', null, 'Tap the gap between two neighbouring dots to draw a line there.'),
      h('li', null, 'Draw the fourth side of a box and it is yours: it takes your mark, a brass ring or an ivory star, and you draw again.'),
      h('li', null, 'When all 60 lines are drawn, whoever holds more of the 25 boxes wins.'),
      h('li', null, 'Careful with the third side of a box: it hands that box to the other player, and often the boxes next to it too.'),
      h('li', null, 'A rematch swaps who draws first. Keys: Tab moves between lines, Enter draws.'),
    );
  },

  score(v) {
    const m = v.match;
    return { points: m ? m.score : null, pips: v.series.wins, pipMax: 4, pipLabel: 'matches won', label: m ? `${m.moves} of ${LINES} lines` : '' };
  },

  reason(v) {
    const m = v.match;
    const w = v.result.winner;
    return `${m.score[w]} boxes to ${m.score[1 - w]}.`;
  },

  mount(ctx) {
    const el = h('div.dots');
    let current = null;
    let shownMoves = -1;

    function render(v, info) {
      current = { v, info };
      const m = v.match;
      const fresh = m.moves !== shownMoves;
      shownMoves = m.moves;
      const last = m.last;
      const seat = info.perspective >= 0 ? info.perspective : m.turn;

      const boxes = [];
      for (let b = 0; b < BOXES; b++) {
        if (m.boxes[b] === '.') continue;
        const who = Number(m.boxes[b]);
        const x = PAD + (b % N) * STEP;
        const y = PAD + Math.floor(b / N) * STEP;
        const isNew = fresh && last && last.boxes.includes(b);
        const mark = piece(who, 'dstamp-piece');
        for (const [k, val] of Object.entries({ x: x + 4, y: y + 4, width: STEP - 8, height: STEP - 8 })) mark.setAttribute(k, val);
        boxes.push(
          s(
            'g',
            { class: `dbox seat-${who}${isNew ? ' is-new' : ''}` },
            s('rect', { x: x + 1.4, y: y + 1.4, width: STEP - 2.8, height: STEP - 2.8, rx: 1.6, class: 'dwash' }),
            // Positioned outside, animated inside: a CSS transform would replace the placement.
            s('g', { class: 'dstamp' }, mark),
          ),
        );
      }

      const drawn = [];
      for (let l = 0; l < LINES; l++) {
        if (m.lines[l] === '.') continue;
        const g = GEOM[l];
        const isLast = last && last.line === l;
        drawn.push(s('line', { x1: g.x1, y1: g.y1, x2: g.x2, y2: g.y2, pathLength: 1, class: `dline${isLast ? ' is-last' : ''}${isLast && fresh ? ' is-new' : ''}` }));
      }

      const dotsEls = [];
      for (let r = 0; r <= N; r++) for (let c = 0; c <= N; c++) dotsEls.push(s('circle', { cx: PAD + c * STEP, cy: PAD + r * STEP, r: 1.9, class: 'ddot' }));

      const svg = s(
        'svg',
        { class: 'dsvg', viewBox: `0 0 ${VIEW} ${VIEW}`, 'aria-hidden': 'true', focusable: 'false' },
        s('g', null, boxes),
        s('g', { class: `dghost-layer seat-${seat}` }, GEOM.map((g, l) => (m.lines[l] === '.' ? s('line', { x1: g.x1, y1: g.y1, x2: g.x2, y2: g.y2, class: 'dghost', 'data-ghost': String(l) }) : null))),
        s('g', null, drawn),
        s('g', null, dotsEls),
      );

      const hits = [];
      for (let l = 0; l < LINES; l++) {
        if (m.lines[l] !== '.') continue;
        const g = GEOM[l];
        const box = g.h
          ? { left: g.x1 + 2.5, top: g.y1 - 7, width: STEP - 5, height: 14 }
          : { left: g.x1 - 7, top: g.y1 + 2.5, width: 14, height: STEP - 5 };
        const btn = h('button.dhit', {
          type: 'button',
          'data-key': `line-${l}`,
          disabled: !info.canMove,
          'aria-label': `Line ${g.name}`,
          onclick: () => info.canMove && ctx.submit({ line: l }),
          onpointerenter: () => svg.querySelector(`[data-ghost="${l}"]`)?.classList.add('is-on'),
          onpointerleave: () => svg.querySelector(`[data-ghost="${l}"]`)?.classList.remove('is-on'),
          onfocus: () => svg.querySelector(`[data-ghost="${l}"]`)?.classList.add('is-on'),
          onblur: () => svg.querySelector(`[data-ghost="${l}"]`)?.classList.remove('is-on'),
        });
        for (const [k, val] of Object.entries({ left: pct(box.left), top: pct(box.top), width: pct(box.width), height: pct(box.height) })) btn.style.setProperty(k, val);
        hits.push(btn);
      }

      let sentence = '';
      if (last) {
        const who = info.local || last.seat !== info.perspective ? plain(info.names[last.seat]) : 'You';
        const took = last.boxes.length ? ` and took ${last.boxes.length === 1 ? 'a box' : 'two boxes'}` : '';
        sentence = `${who} drew a line${took}. `;
      }
      if (v.status === 'playing') {
        const again = last && last.boxes.length && last.seat === m.turn;
        if (info.canMove) sentence += info.local && !info.names[1].startsWith('The house') ? `${plain(info.names[seat])}, ${again ? 'draw again' : 'your move'}.` : again ? 'Draw again.' : 'Your move.';
        else sentence += `${again ? `${plain(info.names[m.turn])} draws again` : `Waiting for ${plain(info.names[m.turn])}`}…`;
      }

      el.replaceChildren(
        h(
          'div.dframe',
          null,
          h('div.dpaper', { role: 'group', 'aria-label': 'Board' }, svg, h('div.dhits', null, hits)),
        ),
        h('p.sline', { 'aria-live': 'polite' }, v.status === 'playing' ? h('span.sturn', null, piece(m.turn, 'wicon')) : null, sentence),
      );
    }

    return { el, render };
  },
};
