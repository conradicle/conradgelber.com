/**
 * Reversi in the browser: an 8x8 navy enamel board ruled in thin brass,
 * inside a brass rim, with file and rank letters on the paper margin. Discs
 * are the shared pieces: brass with a ring, ivory with a star. Legal moves
 * show as faint dots; a new disc drops in, and the discs it turns flip one
 * after another, nearest first.
 * Game rules live in reversi.js; this file only draws.
 */
import { h, piece } from '../dom.js';
import { N, legalMoves, flipsFor, cellName, count } from './reversi.js';

const plain = (n) => n.replace(' (you)', '');
const FLIP_STEP = 70;

export default {
  pieces: 'brass',
  intro: 'Place a disc to trap a line of the other player’s discs between two of yours, and they all turn to your side. Most discs when the board fills wins.',

  rules() {
    return h(
      'ul',
      null,
      h('li', null, 'Each move places one disc. It must close off at least one straight line (across, up and down, or diagonal) of the other player’s discs with another of yours at the far end.'),
      h('li', null, 'Every disc in every line you close off turns to your side. Faint dots mark the squares where you can play.'),
      h('li', null, 'If you have no legal move, you pass and the other player goes again. When neither player can move, the game ends.'),
      h('li', null, 'More discs wins; equal is a draw. Corners can never be turned back, so they are worth fighting for.'),
      h('li', null, 'A rematch swaps who moves first. Keys: arrows move between squares, Enter or Space plays.'),
    );
  },

  score(v) {
    const m = v.match;
    return { points: m ? [count(m.board, 0), count(m.board, 1)] : null, pips: v.series.wins, pipMax: 4, pipLabel: 'matches won', label: m ? `Move ${m.moves + (v.status === 'over' ? 0 : 1)}` : '' };
  },

  reason(v) {
    const m = v.match;
    const a = count(m.board, 0);
    const b = count(m.board, 1);
    return v.result.winner === null ? `${a} discs each.` : `${Math.max(a, b)} discs to ${Math.min(a, b)}.`;
  },

  /** The house waits for the flips to finish. */
  houseDelay(v) {
    const last = v.match && v.match.last;
    return last ? 650 + last.flips.length * FLIP_STEP : 550;
  },

  mount(ctx) {
    const el = h('div.reversi');
    let current = null;
    let shownMoves = -1;
    let focusAt = 27;

    function render(v, info) {
      current = { v, info };
      const m = v.match;
      const last = m.last;
      const fresh = m.moves !== shownMoves && last && m.moves === shownMoves + 1 && !ctx.reduced.matches;
      shownMoves = m.moves;
      const moves = info.canMove ? legalMoves(m.board, m.turn) : [];
      if (moves.length && !moves.includes(focusAt)) focusAt = moves[0];

      // Distance from the new disc, for the order of the flips.
      const dist = (i) => (last ? Math.max(Math.abs((i % N) - (last.at % N)), Math.abs(Math.floor(i / N) - Math.floor(last.at / N))) : 0);
      const flipped = new Set(fresh ? last.flips : []);

      const cells = [];
      for (let i = 0; i < N * N; i++) {
        const ch = m.board[i];
        const legal = moves.includes(i);
        const isNew = fresh && i === last.at;
        const isLast = last && i === last.at;
        let disc = null;
        if (ch !== '.') {
          const seat = Number(ch);
          if (flipped.has(i)) {
            const wrap = h('span.rflip', null, h('span.rface.is-old', null, piece(1 - seat, 'rdisc')), h('span.rface.is-new', null, piece(seat, 'rdisc')));
            wrap.style.setProperty('--d', `${120 + (dist(i) - 1) * FLIP_STEP}ms`);
            disc = wrap;
          } else disc = h(`span.rface${isNew ? '.is-drop' : ''}`, null, piece(seat, 'rdisc'));
        }
        const label = `${cellName(i)}, ${ch === '.' ? (legal ? `legal move, turns ${flipsFor(m.board, m.turn, i).length}` : 'empty') : `${plain(info.names[Number(ch)])}’s disc`}`;
        cells.push(
          h(
            `button.rcell${legal ? '.is-legal' : ''}${isLast ? '.is-last' : ''}`,
            {
              type: 'button',
              'data-key': `cell-${i}`,
              'data-i': i,
              tabindex: i === focusAt && moves.length ? '0' : '-1',
              'aria-label': label,
              'aria-disabled': legal ? 'false' : 'true',
              onclick: () => legal && ctx.submit({ at: i }),
            },
            disc,
            legal ? h('span.rdot', { 'aria-hidden': 'true' }) : null,
          ),
        );
      }

      const files = h('div.rfiles', { 'aria-hidden': 'true' }, [...'abcdefgh'].map((f) => h('span', null, f)));
      const ranks = h('div.rranks', { 'aria-hidden': 'true' }, Array.from({ length: N }, (_, k) => h('span', null, String(N - k))));
      const board = h('div.rboard', { role: 'grid', 'aria-label': 'Board' }, cells);
      board.addEventListener('keydown', (e) => {
        const i = Number(e.target?.dataset?.i);
        if (!Number.isInteger(i)) return;
        const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -N, ArrowDown: N }[e.key];
        if (step === undefined) return;
        e.preventDefault();
        const r = Math.floor(i / N);
        const c = i % N;
        const nr = r + (step === -N ? -1 : step === N ? 1 : 0);
        const nc = c + (step === -1 ? -1 : step === 1 ? 1 : 0);
        if (nr < 0 || nr >= N || nc < 0 || nc >= N) return;
        const next = nr * N + nc;
        focusAt = next;
        board.querySelectorAll('.rcell').forEach((b) => b.setAttribute('tabindex', Number(b.dataset.i) === next ? '0' : '-1'));
        board.querySelector(`[data-i="${next}"]`)?.focus();
      });

      let sentence = '';
      if (last) {
        const who = !info.local && last.seat === info.perspective ? 'You' : plain(info.names[last.seat]);
        sentence = `${who} played ${cellName(last.at)} and turned ${last.flips.length} ${last.flips.length === 1 ? 'disc' : 'discs'}. `;
        if (last.passed !== null && last.passed !== undefined && v.status === 'playing') {
          const p = !info.local && last.passed === info.perspective ? 'You have' : `${plain(info.names[last.passed])} has`;
          sentence += `${p} no move and must pass. `;
        }
      }
      if (v.status === 'playing') {
        if (info.canMove) sentence += info.local && !info.names[1].startsWith('The house') ? `${plain(info.names[m.turn])}, your move.` : 'Your move.';
        else sentence += `Waiting for ${plain(info.names[m.turn])}…`;
      }
      const hadFocus = el.contains(document.activeElement) && document.activeElement.classList.contains('rcell');
      el.replaceChildren(
        h('div.rframe', null, h('div.rpaper', null, files, ranks, board)),
        h('p.sline', { 'aria-live': 'polite' }, v.status === 'playing' ? h('span.sturn', null, piece(m.turn, 'wicon')) : null, sentence || ' '),
      );
      if (hadFocus) board.querySelector('[tabindex="0"]')?.focus();
    }

    return { el, render };
  },
};
