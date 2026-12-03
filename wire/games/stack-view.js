/** Stack Four in the browser: a 7 x 6 grid of column buttons. */
import { h, MARKS } from '../dom.js';
import { COLS, ROWS, at } from './stack.js';

export default {
  intro: 'Seven columns, six rows. Take turns dropping a disc; it falls to the lowest open space. First to line up four wins.',

  rules() {
    return h(
      'ul',
      null,
      h('li', null, 'Pick a column to drop a disc into. It falls as far as it can.'),
      h('li', null, 'Four of your discs in a row wins: across, up and down, or on a diagonal.'),
      h('li', null, 'A full board with no four is a draw.'),
      h('li', null, 'A rematch swaps who drops first.'),
      h('li', null, 'Keys: 1 to 7 drop in that column; left and right pick a column, Enter drops.'),
    );
  },

  status(v, nm) {
    const m = v.match;
    if (!m) return [];
    if (v.status === 'over') return [`${m.moves.length} discs`];
    return [`disc ${m.moves.length + 1}`, `${MARKS[m.turn]} ${nm[m.turn].replace(' (you)', '')} to move`];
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
        const cells = [];
        for (let r = ROWS - 1; r >= 0; r--) {
          const v0 = m.cells[at(c, r)];
          const isLast = lastMove && lastMove.col === c && lastMove.row === r;
          let cls = 'span.scell';
          if (v0 !== -1) cls += `.seat-${v0}.is-disc`;
          if (winSet.has(at(c, r))) cls += '.is-win';
          if (isLast) cls += '.is-last';
          if (isLast && fresh && !ctx.reduced.matches) cls += `.drop-${ROWS - r}`;
          cells.push(h(cls, { 'aria-hidden': 'true' }, v0 === -1 ? '' : MARKS[v0]));
        }
        const filled = m.cells.slice(at(c, 0), at(c, 0) + ROWS).filter((x) => x !== -1).length;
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
            h(`span.sghost.seat-${seat}`, { 'aria-hidden': 'true' }, info.canMove && !full ? MARKS[seat] : ''),
            cells,
          ),
        );
      }
      el.replaceChildren(
        h('div.sboard', { role: 'group', 'aria-label': 'Board' }, cols),
        h('div.snums', { 'aria-hidden': 'true' }, Array.from({ length: COLS }, (_, c) => h('span', null, String(c + 1)))),
        h(
          'p.sline',
          { 'aria-live': 'polite' },
          lastMove ? `${MARKS[lastMove.seat]} ${info.names[lastMove.seat].replace(' (you)', '')} dropped in column ${lastMove.col + 1}. ` : '',
          v.status === 'playing' ? (info.canMove ? (info.local ? `${MARKS[seat]} ${info.names[seat]}, your move.` : 'Your move.') : `Waiting for ${MARKS[m.turn]} ${info.names[m.turn].replace(' (you)', '')}`) : '',
          v.status === 'playing' && !info.canMove ? h('span.wcursor', { 'aria-hidden': 'true' }, '_') : null,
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
