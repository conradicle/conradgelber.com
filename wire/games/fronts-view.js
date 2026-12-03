/** Five Fronts in the browser: the allocation board, the round report and the log. */
import { h, MARKS } from '../dom.js';
import { FRONT_NAMES, DIVISIONS, ROUNDS, VALUE_SET } from './fronts.js';

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

function bar(n, seat, max = DIVISIONS) {
  return h('span.fbar', { 'aria-hidden': 'true' }, h(`span.fbar-on.seat-${seat}`, null, MARKS[seat].repeat(n)), h('span.fbar-off', null, '·'.repeat(Math.max(0, max - n))));
}

export default {
  intro: `Five fronts, ten divisions, seven rounds. Each round you both split your divisions in secret; the bigger force on a front takes its points.`,

  rules() {
    return h(
      'ul',
      null,
      h('li', null, `Each round shows five fronts, each worth points. The values change every round (drawn from ${VALUE_SET.join(', ')}).`),
      h('li', null, `Both players secretly split exactly ${DIVISIONS} divisions across the fronts. Whole numbers; zero is fine.`),
      h('li', null, 'Orders reveal together. More divisions on a front takes its points. A tie takes nothing.'),
      h('li', null, `After ${ROUNDS} rounds the most points wins. Equal points goes to whoever took more fronts.`),
      h('li', null, 'The house watches where you stack and leans just past it.'),
    );
  },

  status(v) {
    const m = v.match;
    if (!m) return [];
    const round = Math.min(m.log.length + 1, ROUNDS);
    return [v.status === 'over' ? `final` : `round ${round}/${ROUNDS}`, `${MARKS[0]} ${m.score[0]} · ${MARKS[1]} ${m.score[1]}`];
  },

  reason(v, nm) {
    const m = v.match;
    const short = (i) => nm[i].replace(' (you)', '');
    if (v.result.reason === 'points') return `${m.score[0]} to ${m.score[1]} on points.`;
    if (v.result.reason === 'fronts') return `Level on ${m.score[0]} points; ${short(v.result.winner)} took more fronts, ${Math.max(...m.fronts)} to ${Math.min(...m.fronts)}.`;
    return `Level on ${m.score[0]} points and ${m.fronts[0]} fronts each.`;
  },

  mount(ctx) {
    const el = h('div.fronts');
    let draft = [0, 0, 0, 0, 0];
    let draftRound = 0;
    let shownLog = 0;

    function render(v, info) {
      const m = v.match;
      const seat = info.perspective >= 0 ? info.perspective : 0;
      const round = m.log.length + 1;
      if (draftRound !== round) {
        draft = [0, 0, 0, 0, 0];
        draftRound = round;
      }
      const kids = [];

      if (v.status === 'playing') {
        const left = DIVISIONS - draft.reduce((a, b) => a + b, 0);
        const locked = info.mine ? info.mine.alloc : null;
        const waitingOn = v.toMove.filter((i) => !v.submitted[i]).map((i) => info.names[i].replace(' (you)', ''));
        kids.push(
          h('h2.wh2', null, `Round ${round} of ${ROUNDS}`, info.local && info.canMove ? h('span.fwho', null, ` · ${MARKS[seat]} ${info.names[seat]}'s orders`) : null),
        );
        const rows = m.values.map((value, i) => {
          const n = locked ? locked[i] : draft[i];
          const set = (d) => {
            draft[i] = Math.max(0, Math.min(DIVISIONS, draft[i] + d));
            render(v, info);
            el.querySelector(`[data-key="${d < 0 ? 'minus' : 'plus'}-${i}"]`)?.focus();
          };
          return h(
            'div.frow',
            { role: 'group', 'aria-label': `${FRONT_NAMES[i]}, worth ${value}` },
            h('span.fname', null, h('span.fletter', null, LETTERS[i]), ' ', FRONT_NAMES[i]),
            h('span.fvalue', null, `${value} pt`),
            info.canMove
              ? h(
                  'span.fctl',
                  null,
                  h('button.fstep', { type: 'button', 'data-key': `minus-${i}`, 'aria-label': `One fewer on ${FRONT_NAMES[i]}`, disabled: draft[i] === 0, onclick: () => set(-1) }, '−'),
                  h('output.fcount', { 'aria-live': 'polite' }, String(n)),
                  h('button.fstep', { type: 'button', 'data-key': `plus-${i}`, 'aria-label': `One more on ${FRONT_NAMES[i]}`, disabled: left === 0, onclick: () => set(1) }, '+'),
                )
              : h('span.fctl', null, h('output.fcount', null, locked ? String(n) : '?')),
            bar(locked || info.canMove ? n : 0, seat),
          );
        });
        kids.push(h('div.fboard', null, rows));
        if (info.canMove) {
          const lock = h(
            'button.wbtn',
            {
              type: 'button',
              'data-key': 'lock',
              disabled: left !== 0,
              onclick: async () => {
                const r = await ctx.submit({ alloc: draft.slice() });
                if (r.ok) draft = [0, 0, 0, 0, 0];
              },
            },
            'Lock in orders',
          );
          kids.push(
            h(
              'div.ffoot',
              null,
              h('span.fleft', { 'aria-live': 'polite' }, left === 0 ? 'All ten divisions placed.' : `${left} division${left === 1 ? '' : 's'} left to place.`),
              h('span.fbtns', null, button('Clear', () => ((draft = [0, 0, 0, 0, 0]), render(v, info))), lock),
            ),
          );
        } else if (waitingOn.length) {
          kids.push(h('p.fwait', null, locked ? 'Orders locked. ' : '', `Waiting for ${waitingOn.join(' and ')}`, h('span.wcursor', { 'aria-hidden': 'true' }, '_')));
        }
      }

      const last = m.log[m.log.length - 1];
      if (last) {
        const fresh = m.log.length !== shownLog;
        shownLog = m.log.length;
        const nm = info.names.map((n) => n.replace(' (you)', ''));
        kids.push(
          h(
            `div.freport${fresh && !ctx.reduced.matches ? '.is-fresh' : ''}`,
            { 'aria-label': `Round ${last.round} report` },
            h('h3.wh3', null, `Round ${last.round} report`),
            last.values.map((value, i) => {
              const w = last.won[i];
              return h(
                'div.frep',
                null,
                h('span.fname', null, FRONT_NAMES[i]),
                h('span.fvalue', null, `${value}`),
                h('span.fside.seat-0', null, h('span.fnum', null, String(last.alloc[0][i])), ' ', MARKS[0].repeat(last.alloc[0][i])),
                h('span.fvs', { 'aria-hidden': 'true' }, '│'),
                h('span.fside.seat-1', null, MARKS[1].repeat(last.alloc[1][i]), ' ', h('span.fnum', null, String(last.alloc[1][i]))),
                h(`span.fwin${w === null ? '' : '.seat-' + w}`, null, w === null ? 'tie' : `${MARKS[w]} +${value}`),
              );
            }),
            h('p.fsum', null, `${MARKS[0]} ${nm[0]} +${last.points[0]}   ${MARKS[1]} ${nm[1]} +${last.points[1]}`),
          ),
        );
      }

      if (m.log.length) {
        kids.push(
          h(
            'details.flog',
            { open: v.status === 'over' },
            h('summary', null, 'All rounds'),
            h(
              'table.ftable',
              null,
              h('thead', null, h('tr', null, h('th', null, 'Rd'), h('th', null, 'Values'), h('th', null, MARKS[0]), h('th', null, MARKS[1]))),
              h(
                'tbody',
                null,
                m.log.map((r) => h('tr', null, h('td', null, String(r.round)), h('td', null, r.values.join(' ')), h('td.seat-0', null, `+${r.points[0]}`), h('td.seat-1', null, `+${r.points[1]}`))),
              ),
              h('tfoot', null, h('tr', null, h('td', null, ''), h('td', null, `fronts ${m.fronts[0]}–${m.fronts[1]}`), h('td.seat-0', null, String(m.score[0])), h('td.seat-1', null, String(m.score[1])))),
            ),
          ),
        );
      }
      el.replaceChildren(...kids);
    }

    function button(label, onclick) {
      return h('button.wbtn.quiet', { type: 'button', onclick }, label);
    }

    // Keyboard: up and down move between fronts, left and right change the count.
    el.addEventListener('keydown', (e) => {
      const key = e.target?.dataset?.key || '';
      const m = key.match(/^(minus|plus)-(\d)$/);
      if (!m) return;
      const i = Number(m[2]);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const j = (i + (e.key === 'ArrowDown' ? 1 : 4)) % 5;
        el.querySelector(`[data-key="${m[1]}-${j}"]`)?.focus();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        const b = el.querySelector(`[data-key="${e.key === 'ArrowLeft' ? 'minus' : 'plus'}-${i}"]`);
        if (b && !b.disabled) b.click();
      }
    });

    return { el, render };
  },
};
