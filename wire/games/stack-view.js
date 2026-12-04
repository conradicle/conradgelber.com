/**
 * Stack Four in the browser, Map Room style: a navy enamel board with a
 * brass rim, paper showing through the empty holes, embossed discs that drop
 * with one small bounce, and a white line through the winning four.
 * Game rules live in stack.js; this file only draws.
 */
import { h, s, vars, seatIcon, disc } from '../dom.js';
import { COLS, ROWS, at } from './stack.js';

export default {
  intro: 'Seven columns, six rows. Take turns dropping a disc; it falls to the lowest open hole. First to line up four wins.',

  rules() {
    return h(
      'ul',
      null,
      h('li', null, 'Tap a column to drop a disc into it. It falls as far as it can.'),
      h('li', null, 'Four of your discs in a row wins: across, up and down, or on a diagonal.'),
      h('li', null, 'A full board with no four is a draw.'),
      h('li', null, 'A rematch swaps who drops first. The pips in the top bar count matches won.'),
      h('li', null, 'Keys: 1 to 7 drop in that column; left and right pick a column, Enter drops.'),
    );
  },

  score(v) {
    const m = v.match;
    let label = '';
    if (m) label = v.status === 'over' ? `${m.moves.length} discs` : `Disc ${m.moves.length + 1}`;
    return { points: null, pips: v.series.wins, pipMax: 4, pipLabel: 'matches won', label };
  },

  reason(v) {
    if (v.result.reason === 'draw') return 'The board filled with no four in a row.';
    return `Four in a row after ${v.match.moves.length} discs.`;
  },

  mount(ctx) {
    const el = h('div.stack');
    let cursor = 3;
    let shownMoves = -1;
    let current = null;

    function render(v, info) {
      current = { v, info };
      const m = v.match;
      const winSet = new Set(m.win ? m.win.line : []);
      const lastMove = m.moves[m.moves.length - 1];
      const fresh = m.moves.length !== shownMoves;
      shownMoves = m.moves.length;
      const seat = info.perspective >= 0 ? info.perspective : m.turn;

      const cols = [];
      for (let c = 0; c < COLS; c++) {
        const full = m.cells[at(c, ROWS - 1)] !== -1;
        const filled = m.cells.slice(at(c, 0), at(c, 0) + ROWS).filter((x) => x !== -1).length;
        const holes = [];
        for (let r = ROWS - 1; r >= 0; r--) {
          const who = m.cells[at(c, r)];
          const hole = h('span.shole');
          if (who !== -1) {
            const d = disc(who);
            const isLast = lastMove && lastMove.col === c && lastMove.row === r;
            if (winSet.has(at(c, r))) d.classList.add('is-win');
            if (isLast && fresh) {
              d.classList.add('is-drop');
              vars(d, { fall: ROWS - r + 0.6 });
            }
            hole.append(d);
          }
          holes.push(hole);
        }
        cols.push(
          h(
            `button.scol${c === cursor && info.canMove ? '.is-cursor' : ''}`,
            {
              type: 'button',
              'data-key': `col-${c}`,
              disabled: !info.canMove || full,
              'aria-label': `Column ${c + 1}, ${filled} of ${ROWS} filled${full ? ', full' : ''}`,
              onclick: () => drop(c),
            },
            h('span.sghost', { 'aria-hidden': 'true' }, info.canMove && !full ? disc(seat) : null),
            h('span.sholes', null, holes),
          ),
        );
      }

      let line = null;
      if (m.win) {
        const pts = m.win.line.map((i) => [Math.floor(i / ROWS) + 0.5, ROWS - 1 - (i % ROWS) + 0.5]);
        const [a, b] = [pts[0], pts[pts.length - 1]];
        line = s(
          'svg',
          { class: 'swin', viewBox: `0 0 ${COLS} ${ROWS}`, preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false' },
          s('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], pathLength: 1, class: 'swin-line' }),
        );
      }

      const turnName = info.names[m.turn].replace(' (you)', '');
      let sentence = '';
      if (v.status === 'playing') {
        if (info.canMove) sentence = info.local && info.names[1] !== 'The house' ? `${info.names[seat]}, your move.` : 'Your move.';
        else sentence = `Waiting for ${turnName}…`;
      }
      const lastText = lastMove ? `${info.names[lastMove.seat].replace(' (you)', '')} dropped in column ${lastMove.col + 1}. ` : '';

      el.replaceChildren(
        h(
          `div.sframe${m.win ? '.is-won' : ''}${v.status === 'over' && !m.win ? '.is-draw' : ''}`,
          null,
          h('span.senamel', { 'aria-hidden': 'true' }),
          h('div.sboard', { role: 'group', 'aria-label': 'Board' }, cols),
          line ? h('span.swin-wrap', null, line) : null,
        ),
        h('div.snums', { 'aria-hidden': 'true' }, Array.from({ length: COLS }, (_, c) => h('span', null, String(c + 1)))),
        h(
          'p.sline',
          { 'aria-live': 'polite' },
          v.status === 'playing' ? h(`span.sturn.seat-${m.turn}`, null, seatIcon(m.turn, 'wicon')) : null,
          lastText,
          sentence,
        ),
      );
    }

    function drop(c) {
      if (!current?.info.canMove) return;
      cursor = c;
      ctx.submit({ col: c });
    }

    // Keys work anywhere on the page while it is your move.
    document.addEventListener('keydown', (e) => {
      if (!current?.info.canMove || !el.isConnected || e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
      if (/^[1-7]$/.test(e.key)) {
        e.preventDefault();
        drop(Number(e.key) - 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        cursor = (cursor + (e.key === 'ArrowLeft' ? COLS - 1 : 1)) % COLS;
        render(current.v, current.info);
        el.querySelector(`[data-key="col-${cursor}"]`)?.focus();
      }
    });

    return { el, render };
  },
};
