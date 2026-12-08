/**
 * Sea Battle in the browser. Each board is a nautical chart of Biscayne Bay:
 * the mainland down the left edge, Key Biscayne off the top right, soundings,
 * depth contours, the channel and Stiltsville. The 10 by 10 grid sits on the
 * open water. Hits are dark starbursts with a light cross, misses thin hollow
 * rings: they differ in shape and lightness, never by hue.
 * Game rules live in sea.js; this file only draws.
 */
import { h, s, piece } from '../dom.js';
import { SIZE, CELLS, FLEET, shipCells, validFleet, randomFleet, occupancy, shotsDue, cellName } from './sea.js';

const COLS = 'ABCDEFGHIJ';
/** Chart units: the grid runs from M to M + 100 on a VIEW-unit square. */
const M = 8;
const VIEW = 116;
const INK = '#0E1722';
const rng = () => crypto.getRandomValues(new Uint32Array(1))[0] / 0x100000000;

// ─── The chart art (drawn once, cloned per board) ───────────────────────

let artCache = null;

/** Soundings in feet, at chart positions inside the grid. Deeper toward the middle of the bay. */
const SOUNDINGS = [
  [17, 18, 4], [26, 31, 6], [19, 56, 5], [24, 77, 6], [16, 99, 3], [36, 14, 7], [44, 27, 9], [38, 61, 8], [47, 86, 9],
  [55, 18, 10], [63, 34, 11], [58, 52, 12], [66, 71, 11], [57, 101, 10], [75, 20, 10], [82, 40, 9], [73, 58, 11],
  [86, 76, 8], [77, 96, 7], [94, 24, 6], [101, 46, 5], [97, 66, 4], [104, 86, 3], [33, 44, 8], [70, 87, 10],
];

function chartArt() {
  if (artCache) return artCache.cloneNode(true);
  const faint = { fill: 'none', stroke: INK, 'stroke-opacity': 0.22, 'stroke-width': 0.35 };
  const g = s(
    'g',
    { class: 'sart' },
    // Paper and the neat line.
    s('rect', { x: 0, y: 0, width: VIEW, height: VIEW, fill: '#EFE6D2' }),
    // Shallows along both shores: a pale wash, lighter than the land.
    s('path', { d: `M${M} ${M} C ${M + 16} 30, ${M + 9} 62, ${M + 19} ${M + 100} L ${M} ${M + 100} Z`, fill: '#E2DED0' }),
    s('path', { d: `M${M + 100} ${M} C ${M + 84} 34, ${M + 95} 70, ${M + 86} ${M + 100} L ${M + 100} ${M + 100} Z`, fill: '#E2DED0' }),
    // Featherbed Bank: a dotted shoal in the lower middle.
    s('path', { d: 'M48 98 C 54 92, 68 93, 72 99 C 70 104, 54 105, 48 98 Z', fill: '#E6E1D2', stroke: INK, 'stroke-opacity': 0.3, 'stroke-width': 0.35, 'stroke-dasharray': '0.6 1.2' }),
    // Depth contours.
    s('path', { ...faint, d: `M${M + 13} ${M} C ${M + 25} 34, ${M + 14} 64, ${M + 24} ${M + 100}`, 'stroke-dasharray': '2 1.4' }),
    s('path', { ...faint, d: `M${M + 31} ${M} C ${M + 42} 30, ${M + 30} 70, ${M + 40} ${M + 100}`, 'stroke-dasharray': '4 1.6' }),
    s('path', { ...faint, d: `M${M + 89} ${M} C ${M + 76} 36, ${M + 90} 72, ${M + 80} ${M + 100}`, 'stroke-dasharray': '2 1.4' }),
    // The channel: a dotted line with alternating triangle and square markers.
    s('path', { d: `M${M + 2} ${M + 70} C 40 66, 66 44, ${M + 100} ${M + 30}`, fill: 'none', stroke: INK, 'stroke-opacity': 0.28, 'stroke-width': 0.4, 'stroke-dasharray': '0.5 1.5' }),
    ...[[26, 75], [45, 66], [64, 52], [84, 42], [100, 38]].map(([x, y], k) =>
      k % 2
        ? s('rect', { x: x - 0.9, y: y - 0.9, width: 1.8, height: 1.8, fill: INK, 'fill-opacity': 0.35 })
        : s('path', { d: `M${x} ${y - 1.2} L ${x + 1.1} ${y + 0.8} L ${x - 1.1} ${y + 0.8} Z`, fill: INK, 'fill-opacity': 0.35 }),
    ),
    // Soundings.
    ...SOUNDINGS.map(([x, y, d]) => s('text', { x, y, class: 'ssound' }, document.createTextNode(String(d)))),
    // Stiltsville: houses on stilts at the south end.
    ...[[88, 101], [91, 98.5], [93.5, 102], [96, 99.5]].map(([x, y]) => s('g', null, s('rect', { x: x - 0.8, y: y - 0.8, width: 1.6, height: 1.6, fill: INK, 'fill-opacity': 0.42 }), s('path', { d: `M${x} ${y + 0.8}v1.1`, stroke: INK, 'stroke-opacity': 0.42, 'stroke-width': 0.3 }))),
    s('text', { x: 92, y: 95.4, class: 'splabel' }, document.createTextNode('Stiltsville')),
    s('text', { x: 60, y: 108.6 - 7.5, class: 'splabel' }, document.createTextNode('Featherbed Bank')),
    // Compass rose, lower left.
    s(
      'g',
      { class: 'srose', transform: `translate(${M + 14} ${M + 80})` },
      s('circle', { r: 7, fill: 'none', stroke: INK, 'stroke-opacity': 0.25, 'stroke-width': 0.35 }),
      s('circle', { r: 5.6, fill: 'none', stroke: INK, 'stroke-opacity': 0.18, 'stroke-width': 0.25, 'stroke-dasharray': '0.4 0.8' }),
      s('path', { d: 'M0 -7.6 L1.3 -1.3 L7.6 0 L1.3 1.3 L0 7.6 L-1.3 1.3 L-7.6 0 L-1.3 -1.3 Z', fill: INK, 'fill-opacity': 0.2 }),
      s('path', { d: 'M0 -7.6 L1.3 -1.3 L0 0 Z M7.6 0 L1.3 1.3 L0 0 Z M0 7.6 L-1.3 1.3 L0 0 Z M-7.6 0 L-1.3 -1.3 L0 0 Z', fill: INK, 'fill-opacity': 0.25 }),
      s('text', { x: 0, y: -8.6, class: 'snorth' }, document.createTextNode('N')),
    ),
    s('text', { x: M + 50, y: M + 37, class: 'sbay' }, document.createTextNode('BISCAYNE BAY')),
    // The grid.
    ...Array.from({ length: SIZE + 1 }, (_, k) => s('path', { d: `M${M + k * 10} ${M}V${M + 100}M${M} ${M + k * 10}H${M + 100}`, stroke: INK, 'stroke-opacity': k % 10 ? 0.13 : 0.38, 'stroke-width': k % 10 ? 0.28 : 0.45 })),
    // The mainland down the left edge, Key Biscayne and the barrier shoals on the right.
    s('path', { d: `M0 0 H${M - 1.4} C ${M - 0.2} 14, ${M - 2.6} 26, ${M - 1} 40 C ${M + 0.4} 55, ${M - 2.8} 70, ${M - 1.2} 86 C ${M} 98, ${M - 2.2} 108, ${M - 1.6} ${VIEW} H0 Z`, class: 'sland' }),
    s('path', { d: `M${VIEW} ${M + 1} C ${M + 100.8} ${M + 3}, ${M + 100.6} ${M + 18}, ${M + 101.6} ${M + 30} C ${M + 102.4} ${M + 36}, ${VIEW - 1.6} ${M + 38}, ${VIEW} ${M + 38} Z`, class: 'sland' }),
    s('path', { d: `M${M + 102.2} ${M + 46} C ${M + 101.2} 70, ${M + 103} 90, ${M + 102} ${M + 106}`, fill: 'none', stroke: INK, 'stroke-opacity': 0.4, 'stroke-width': 0.5, 'stroke-dasharray': '0.4 1' }),
    s('text', { x: 3.1, y: 62, class: 'sshore', transform: 'rotate(-90 3.1 62)' }, document.createTextNode('MIAMI · COCONUT GROVE')),
    s('text', { x: VIEW - 3, y: M + 19, class: 'sshore', transform: `rotate(90 ${VIEW - 3} ${M + 19})` }, document.createTextNode('KEY BISCAYNE')),
    s('text', { x: VIEW - 3, y: M + 75, class: 'sshore is-faint', transform: `rotate(90 ${VIEW - 3} ${M + 75})` }, document.createTextNode('SAFETY VALVE')),
    // Coordinates.
    ...[...COLS].map((ch, k) => s('text', { x: M + 5 + k * 10, y: M - 2.4, class: 'scoord' }, document.createTextNode(ch))),
    ...Array.from({ length: SIZE }, (_, k) => s('text', { x: M + 101.6, y: M + 6.6 + k * 10, class: 'scoord is-row' }, document.createTextNode(String(k + 1)))),
    s('rect', { x: 0.6, y: 0.6, width: VIEW - 1.2, height: VIEW - 1.2, fill: 'none', stroke: INK, 'stroke-opacity': 0.5, 'stroke-width': 0.5 }),
  );
  artCache = g;
  return g.cloneNode(true);
}

// ─── Marks ──────────────────────────────────────────────────────────────

const center = (i) => [M + (i % SIZE) * 10 + 5, M + Math.floor(i / SIZE) * 10 + 5];

/** A ship as a hull: rounded stern, pointed bow at its first cell. */
function hull(ship, k, kind, selected) {
  const [r, c, dir] = ship;
  const len = FLEET[k].len;
  const x0 = M + c * 10;
  const y0 = M + r * 10;
  const L = len * 10;
  // Drawn running right; turned for ships that run down.
  const d = `M${1.6} 5 L 6.4 1.6 H ${L - 3.6} Q ${L - 1.2} 1.6, ${L - 1.2} 5 Q ${L - 1.2} 8.4, ${L - 3.6} 8.4 H 6.4 Z`;
  const turrets = Array.from({ length: len - 1 }, (_, t) => s('circle', { cx: 10 + t * 10, cy: 5, r: 1.15, class: 'sturret' }));
  return s(
    'g',
    { class: `ship is-${kind}${selected ? ' is-selected' : ''}`, transform: dir ? `translate(${x0 + 10} ${y0}) rotate(90)` : `translate(${x0} ${y0})` },
    s('path', { d, class: 'shull' }),
    kind === 'ghost' ? null : turrets,
  );
}

function missMark(i, fresh) {
  const [x, y] = center(i);
  // The animated group sits inside a positioned one: a CSS transform would replace an SVG translate.
  return s('g', { transform: `translate(${x} ${y})` }, s('g', { class: `smark smiss${fresh ? ' is-fresh' : ''}` }, s('circle', { r: 2.5, class: 'smiss-ring' }), s('circle', { r: 0.55, class: 'smiss-dot' })));
}

const BURST = (() => {
  const pts = [];
  for (let k = 0; k < 16; k++) {
    const a = (k * Math.PI) / 8;
    const r = k % 2 ? 2.1 : 4.1;
    pts.push(`${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`);
  }
  return `M${pts.join(' ')}Z`;
})();

function hitMark(i, fresh) {
  const [x, y] = center(i);
  return s(
    'g',
    { transform: `translate(${x} ${y})` },
    s('g', { class: `smark shit${fresh ? ' is-fresh' : ''}` }, s('path', { d: BURST, class: 'shit-burst' }), s('path', { d: 'M-1.6 -1.6 L1.6 1.6 M1.6 -1.6 L-1.6 1.6', class: 'shit-x' })),
  );
}

function aimMark(i, n) {
  const [x, y] = center(i);
  return s(
    'g',
    { class: 'smark saim', transform: `translate(${x} ${y})` },
    s('circle', { r: 3.4, class: 'saim-ring' }),
    s('path', { d: 'M0 -4.6V-2.2M0 2.2V4.6M-4.6 0H-2.2M2.2 0H4.6', class: 'saim-tick' }),
    n ? s('text', { y: 1.1, class: 'saim-n' }, document.createTextNode(String(n))) : null,
  );
}

/**
 * One chart. ships: [{ ship, k, kind: 'own' | 'sunk' | 'ghost' }]; shots: the
 * 100-character string of shots fired into these waters; fresh: cells to
 * animate; aim: cells aimed; onCell(i) when a cell is tapped, if live.
 */
function chart({ id, title, caption, ships, shots, fresh = new Set(), aim = [], selected = -1, live = false, onCell, describe, small = false }) {
  const marks = [];
  for (let i = 0; i < CELLS; i++) {
    if (shots[i] === 'o') marks.push(missMark(i, fresh.has(i)));
    else if (shots[i] === 'x') marks.push(hitMark(i, fresh.has(i)));
  }
  aim.forEach((i, n) => marks.push(aimMark(i, aim.length > 1 ? n + 1 : 0)));
  const svg = s(
    'svg',
    { class: 'schart-svg', viewBox: `0 0 ${VIEW} ${VIEW}`, 'aria-hidden': 'true', focusable: 'false' },
    chartArt(),
    s('g', { class: 'sships' }, ships.map((x) => hull(x.ship, x.k, x.kind, x.k === selected))),
    s('g', { class: 'smarks' }, marks),
  );
  const cells = [];
  for (let i = 0; i < CELLS; i++) {
    cells.push(
      h('button.scell', {
        type: 'button',
        'data-key': `${id}-${i}`,
        'data-cell': String(i),
        tabindex: i === 0 ? '0' : '-1',
        'aria-disabled': live ? null : 'true',
        'aria-label': describe(i),
        onclick: () => live && onCell(i),
      }),
    );
  }
  const grid = h('div.sgrid', { role: 'grid', 'aria-label': title }, cells);
  // Arrow keys move between cells; one cell in the tab order at a time.
  grid.addEventListener('keydown', (e) => {
    const at = Number(e.target.dataset?.cell);
    if (Number.isNaN(at)) return;
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -SIZE, ArrowDown: SIZE }[e.key];
    if (step === undefined) return;
    const next = at + step;
    if (next < 0 || next >= CELLS || (Math.abs(step) === 1 && Math.floor(next / SIZE) !== Math.floor(at / SIZE))) return;
    e.preventDefault();
    e.target.tabIndex = -1;
    const btn = grid.children[next];
    btn.tabIndex = 0;
    btn.focus();
  });
  return h(
    `div.seab${small ? '.is-small' : ''}${live ? '.is-live' : ''}`,
    { role: 'region', 'aria-label': title },
    h('div.seab-head', null, h('h3.seab-title', null, title), caption ? h('span.seab-cap', null, caption) : null),
    h('div.schart', null, svg, grid),
  );
}

/** The roster: each ship's name and a bar of its length, struck through once sunk. */
function roster(title, sunk, seat) {
  return h(
    'div.sroster',
    null,
    h('p.sroster-title', null, piece(seat, 'wicon'), title),
    h(
      'ul',
      null,
      FLEET.map((f, k) =>
        h(
          `li${sunk[k] ? '.is-sunk' : ''}`,
          null,
          h('span.sroster-bar', { 'aria-hidden': 'true' }, Array.from({ length: f.len }, () => h('span'))),
          h('span.sroster-name', null, f.name),
          sunk[k] ? h('span.sroster-state', null, 'sunk') : null,
        ),
      ),
    ),
  );
}

const plain = (n) => n.replace(' (you)', '');

function shotSummary(last, nm, you) {
  const who = last.seat === you ? 'You' : plain(nm[last.seat]);
  const where = last.cells.length === 1 ? ` at ${cellName(last.cells[0])}` : ` ${last.cells.length} shots`;
  const hits = last.cells.length === 1 ? (last.hits.length ? ': hit' : ': miss') : `: ${last.hits.length} ${last.hits.length === 1 ? 'hit' : 'hits'}`;
  const sank = last.sunk.length ? `. Sank ${last.seat === you ? 'their' : 'your'} ${last.sunk.map((k) => FLEET[k].name.toLowerCase()).join(' and ')}` : '';
  return `${who} fired${where}${hits}${sank}.`;
}

export default {
  pieces: 'brass',
  passEveryTurn: true,
  passDelay: 1400,
  sealLabel: 'CHARTS',
  intro: 'Hide five ships on a chart of Biscayne Bay, then take turns firing at each other’s waters. Sink the whole fleet to win.',
  modes: {
    local: 'Two players, one phone. Pass it between turns; each fleet stays hidden.',
    house: 'Play the computer at the level below.',
  },

  rules() {
    return h(
      'ul',
      null,
      h('li', null, 'Each player places five ships: a carrier (5 cells), a battleship (4), a cruiser (3), a submarine (3) and a destroyer (2). Ships can touch but not overlap.'),
      h('li', null, 'To place: tap a ship, then tap where its bow should go. Rotate turns it; Shuffle scatters the whole fleet.'),
      h('li', null, 'Then take turns firing at the other player’s waters. A dark starburst is a hit, a hollow ring is a miss.'),
      h('li', null, 'A ship sinks when every cell of it is hit, and both players see where it was. Sink all five to win.'),
      h('li', null, 'Classic: one shot a turn. Salvo: one shot for each of your ships still afloat, all at once.'),
      h('li', null, 'A rematch swaps who fires first. Keys: arrows move between cells, Enter aims, F fires.'),
    );
  },

  score(v) {
    const m = v.match;
    let label = '';
    if (m) label = m.phase === 'place' ? 'Placing fleets' : `${m.variant === 'salvo' ? 'Salvo' : 'Classic'} · turn ${Math.floor(m.turns / 2) + 1}`;
    return { points: null, pips: v.series.wins, pipMax: 4, pipLabel: 'matches won', label };
  },

  playerState(v, i) {
    if (v.status !== 'playing' || !v.match) return undefined;
    if (v.match.phase === 'place') return v.submitted[i] ? 'Fleet set' : 'Placing ships';
    return v.toMove.includes(i) ? 'To fire' : '';
  },

  passText(v, seat, nm) {
    const m = v.match;
    if (m.phase === 'place') return { eyebrow: v.submitted[1 - seat] ? `${plain(nm[1 - seat])} has set their fleet` : null, note: 'Your fleet is on the next screen. Only you should look.' };
    if (!m.last) return { eyebrow: 'Fleets set', note: 'Your waters and your shots are on the next screen.' };
    return { eyebrow: shotSummary(m.last, nm, -1).replace(/\.$/, ''), note: 'Your waters and your shots are on the next screen.' };
  },

  reason(v, nm) {
    const m = v.match;
    return `${plain(nm[v.result.winner])} sank the last ship after ${[...m.shots[v.result.winner]].filter((x) => x !== '.').length} shots.`;
  },

  mount(ctx) {
    const el = h('div.sea');
    let current = null;
    let draft = null; // ships being placed
    let draftFor = '';
    let selected = 0;
    let aim = [];
    let aimFor = '';
    let shownTurns = -1;

    function render(v, info) {
      current = { v, info };
      const m = v.match;
      const p = info.perspective;
      const fresh = m.turns !== shownTurns && m.last ? new Set(m.last.cells) : new Set();
      const freshSeat = m.last ? m.last.seat : -1;
      shownTurns = m.turns;
      const kids = [];

      if (m.phase === 'place') kids.push(...placement(v, info));
      else if (p < 0) {
        // Same device, match over: both charts in full.
        kids.push(h('div.sea-boards.is-even', null, [0, 1].map((seat) => waters(v, info, seat, seat, fresh, freshSeat))));
      } else {
        const them = 1 - p;
        const key = `${v.series.wins.join()}-${v.series.draws}-${m.turns}-${p}`;
        if (aimFor !== key) {
          aim = [];
          aimFor = key;
        }
        const due = info.canMove ? shotsDue(m, p) : 0;
        const target = chart({
          id: 'enemy',
          title: info.local && !info.names[1].startsWith('The house') ? `${plain(info.names[them])}’s waters` : 'Enemy waters',
          caption: info.canMove ? (due > 1 ? `Aim ${due} shots` : 'Tap to aim') : null,
          ships: enemyShips(m, them, v.status === 'over'),
          shots: m.shots[p],
          fresh: freshSeat === p ? fresh : new Set(),
          aim,
          live: info.canMove,
          onCell: (i) => toggleAim(i, m, p),
          describe: (i) => `${cellName(i)}, ${m.shots[p][i] === 'x' ? 'hit' : m.shots[p][i] === 'o' ? 'miss' : aim.includes(i) ? 'aimed' : 'not fired at'}`,
        });
        const mine = waters(v, info, p, p, freshSeat === them ? fresh : new Set(), freshSeat, true);
        kids.push(h('div.sea-boards', null, target, mine));
        if (info.canMove) kids.push(fireTray(m, p, due));
        kids.push(h('div.srosters', null, roster(info.local ? `${plain(info.names[p])}’s fleet` : 'Your fleet', m.sunk[p], p), roster(info.local ? `${plain(info.names[them])}’s fleet` : `${plain(info.names[them])}’s fleet`, m.sunk[them], them)));
      }
      kids.push(statusLine(v, info));
      el.replaceChildren(...kids);
    }

    function enemyShips(m, them, over) {
      const out = [];
      FLEET.forEach((_, k) => {
        const sh = m.fleets[them] && m.fleets[them][k];
        if (!sh) return;
        if (m.sunk[them][k]) out.push({ ship: sh, k, kind: 'sunk' });
        else if (over) out.push({ ship: sh, k, kind: 'ghost' });
      });
      return out;
    }

    /** A seat's own waters: its fleet and the shots fired into it. */
    function waters(v, info, seat, viewer, fresh, freshSeat, small = false) {
      const m = v.match;
      const fleet = m.fleets[seat] || [];
      const ships = fleet.map((sh, k) => sh && { ship: sh, k, kind: m.sunk[seat][k] ? 'sunk' : 'own' }).filter(Boolean);
      const incoming = m.shots[1 - seat];
      const occ = occupancy(fleet.filter(Boolean).length === FLEET.length ? fleet : []);
      const title = viewer === info.perspective && info.perspective >= 0 ? 'Your waters' : `${plain(info.names[seat])}’s waters`;
      return chart({
        id: `own-${seat}`,
        title,
        caption: null,
        ships,
        shots: incoming,
        fresh: freshSeat === 1 - seat ? fresh : new Set(),
        small,
        live: false,
        describe: (i) => `${cellName(i)}${occ[i] >= 0 ? `, ${FLEET[occ[i]].name.toLowerCase()}` : ''}${incoming[i] === 'x' ? ', hit' : incoming[i] === 'o' ? ', miss' : ''}`,
      });
    }

    function toggleAim(i, m, p) {
      if (m.shots[p][i] !== '.') return ctx.flash?.(`You already fired at ${cellName(i)}.`);
      const due = shotsDue(m, p);
      if (aim.includes(i)) {
        // Tapping an aimed cell again fires, when that completes the salvo.
        if (aim.length === due) return fire();
        aim = aim.filter((x) => x !== i);
      } else if (due === 1) aim = [i];
      else if (aim.length < due) aim = [...aim, i];
      else aim = [...aim.slice(1), i];
      render(current.v, current.info);
      el.querySelector(`[data-key="enemy-${i}"]`)?.focus();
    }

    function fire() {
      const m = current.v.match;
      const due = shotsDue(m, current.info.perspective);
      if (aim.length !== due) return;
      const cells = aim;
      aim = [];
      ctx.submit({ cells });
    }

    function fireTray(m, p, due) {
      const label = aim.length === 0 ? (due > 1 ? `Pick ${due} cells to fire at.` : 'Pick a cell to fire at.') : due > 1 ? `${aim.length} of ${due} aimed: ${aim.map(cellName).join(', ')}` : `Aimed at ${cellName(aim[0])}`;
      return h(
        'div.stray',
        null,
        h('span.stray-label', { 'aria-live': 'polite' }, label),
        h('button.wbtn.big.sfire', { type: 'button', 'data-key': 'fire', disabled: aim.length !== due, onclick: fire }, due > 1 ? `Fire ${due} shots` : 'Fire'),
      );
    }

    // ─── Placing the fleet ────────────────────────────────────────────

    function placement(v, info) {
      const m = v.match;
      const p = info.perspective;
      if (!info.canMove) {
        const ships = info.mine?.ships || (p >= 0 && m.fleets[p]) || null;
        return [
          ships
            ? chart({ id: 'placed', title: 'Your fleet', caption: 'Set', ships: ships.map((sh, k) => ({ ship: sh, k, kind: 'own' })), shots: '.'.repeat(CELLS), live: false, describe: (i) => cellName(i) })
            : null,
        ].filter(Boolean);
      }
      const key = `${v.series.wins.join()}-${v.series.draws}-${p}`;
      if (draftFor !== key || !draft) {
        draft = randomFleet(rng);
        draftFor = key;
        selected = 0;
      }
      const occ = occupancy(draft);
      const board = chart({
        id: 'place',
        title: 'Your waters',
        caption: `Moving the ${FLEET[selected].name.toLowerCase()}`,
        ships: draft.map((sh, k) => ({ ship: sh, k, kind: 'own' })),
        shots: '.'.repeat(CELLS),
        selected,
        live: true,
        onCell: (i) => {
          if (occ[i] >= 0 && occ[i] !== selected) {
            selected = occ[i];
            return redraw(i);
          }
          moveSelected(Math.floor(i / SIZE), i % SIZE, draft[selected][2]);
          redraw(i);
        },
        describe: (i) => `${cellName(i)}${occ[i] >= 0 ? `, ${FLEET[occ[i]].name.toLowerCase()}${occ[i] === selected ? ', selected' : ''}` : ''}`,
      });
      return [
        h('div.sea-boards.is-single', null, board),
        h(
          'div.splace',
          null,
          h(
            'div.splace-ships',
            { role: 'radiogroup', 'aria-label': 'Ship to move' },
            FLEET.map((f, k) =>
              h(
                'button.splace-ship',
                { type: 'button', role: 'radio', 'aria-checked': k === selected ? 'true' : 'false', onclick: () => ((selected = k), redraw()) },
                h('span.sroster-bar', { 'aria-hidden': 'true' }, Array.from({ length: f.len }, () => h('span'))),
                f.name,
              ),
            ),
          ),
          h('p.splace-hint', null, 'Tap a ship, then tap where its bow should go.'),
          h(
            'div.splace-actions',
            null,
            h('button.wbtn.quiet', { type: 'button', 'data-key': 'rotate', onclick: rotate }, 'Rotate'),
            h('button.wbtn.quiet', { type: 'button', 'data-key': 'shuffle', onclick: () => ((draft = randomFleet(rng)), redraw()) }, 'Shuffle'),
            h('button.wbtn.big', { type: 'button', 'data-key': 'ready', onclick: () => ctx.submit({ ships: draft }) }, 'Ready'),
          ),
        ),
      ];
    }

    function redraw(focusCell) {
      render(current.v, current.info);
      if (focusCell !== undefined) el.querySelector(`[data-key="place-${focusCell}"]`)?.focus();
    }

    /** Put the selected ship's bow at (r, c), pulled back onto the chart if it would run off. */
    function moveSelected(r, c, dir) {
      const len = FLEET[selected].len;
      const rr = dir ? Math.min(r, SIZE - len) : r;
      const cc = dir ? c : Math.min(c, SIZE - len);
      const next = draft.map((sh, k) => (k === selected ? [rr, cc, dir] : sh));
      if (!validFleet(next)) {
        ctx.flash?.('That would overlap another ship.');
        return false;
      }
      draft = next;
      return true;
    }

    function rotate() {
      const [r, c, dir] = draft[selected];
      if (!moveSelected(r, c, dir ? 0 : 1)) return;
      redraw();
      el.querySelector('[data-key="rotate"]')?.focus();
    }

    function statusLine(v, info) {
      const m = v.match;
      const p = info.perspective;
      let text = '';
      if (v.status === 'playing') {
        if (m.phase === 'place') text = info.canMove ? (info.local ? `${plain(info.names[p])}, place your fleet.` : 'Place your fleet.') : 'Your fleet is set. Waiting for the other fleet…';
        else {
          const last = m.last ? `${shotSummary(m.last, info.names, info.local ? -1 : p)} ` : '';
          const turnName = plain(info.names[m.turn]);
          text = last + (info.canMove ? (info.local ? `${plain(info.names[p])}, your shot.` : 'Your shot.') : `Waiting for ${turnName}…`);
        }
      } else if (m.last) text = shotSummary(m.last, info.names, info.local ? -1 : p);
      return h('p.sline', { 'aria-live': 'polite' }, v.status === 'playing' && m.phase === 'fire' ? h('span.sturn', null, piece(m.turn, 'wicon')) : null, text);
    }

    document.addEventListener('keydown', (e) => {
      if (!current?.info.canMove || !el.isConnected || e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
      const m = current.v.match;
      if (m.phase === 'place' && (e.key === 'r' || e.key === 'R')) {
        e.preventDefault();
        rotate();
      } else if (m.phase === 'fire' && (e.key === 'f' || e.key === 'F')) {
        e.preventDefault();
        fire();
      }
    });

    return { el, render };
  },
};
