/**
 * Shared by the Wire's shell and the game views: element builders and the
 * drawn pieces. Two piece sets, one per game:
 *
 *   map    (Five Fronts, Stack Four) seat A a teal circle with a diagonal
 *          hatch, seat B an amber diamond with dots.
 *   brass  (the newer games) seat A brass with an embossed ring, seat B
 *          ivory with an embossed star: one dark and one light, and the mark
 *          differs in shape, so nothing depends on telling hues apart.
 */

/** Text stand-ins for the two seats, for plain text. */
export const MARKS = ['●', '◆'];

const SVG = 'http://www.w3.org/2000/svg';

/** Tiny element builder: h('p.note', { onclick }, 'text', child). */
export function h(tag, props, ...kids) {
  const [name, ...classes] = tag.split('.');
  const el = document.createElement(name || 'div');
  if (classes.length) el.className = classes.join(' ');
  if (props) {
    for (const [k, v] of Object.entries(props)) {
      if (v === null || v === undefined || v === false) continue;
      if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'text') el.textContent = v;
      else if (k in el && k !== 'list' && typeof v !== 'string') el[k] = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
  }
  for (const kid of kids.flat()) if (kid !== null && kid !== undefined && kid !== false) el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  return el;
}

/** The same for SVG: s('circle', { cx: 12, cy: 12, r: 10 }). */
export function s(tag, attrs, ...kids) {
  const el = document.createElementNS(SVG, tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) if (v !== null && v !== undefined && v !== false) el.setAttribute(k, String(v));
  for (const kid of kids.flat()) if (kid) el.append(kid);
  return el;
}

/** Set CSS custom properties (the CSP allows the CSSOM, not style attributes). */
export function vars(el, map) {
  for (const [k, v] of Object.entries(map)) el.style.setProperty(`--${k}`, String(v));
  return el;
}

/**
 * The hatch and dot patterns, defined once in a hidden SVG that outlives
 * re-renders, so every piece can fill with url(#wire-hatch) or url(#wire-dots).
 */
export function ensureDefs() {
  if (document.getElementById('wire-defs')) return;
  const defs = s(
    'svg',
    { id: 'wire-defs', class: 'wire-defs', width: 0, height: 0, 'aria-hidden': 'true', focusable: 'false' },
    s(
      'defs',
      null,
      s(
        'pattern',
        { id: 'wire-hatch', width: 4, height: 4, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' },
        s('rect', { width: 1.3, height: 4, fill: '#0E1722', 'fill-opacity': 0.42 }),
      ),
      s('pattern', { id: 'wire-dots', width: 4.5, height: 4.5, patternUnits: 'userSpaceOnUse' }, s('circle', { cx: 2.25, cy: 2.25, r: 0.95, fill: '#0E1722', 'fill-opacity': 0.5 })),
      s(
        'radialGradient',
        { id: 'wire-brass', cx: 0.38, cy: 0.32, r: 0.75 },
        s('stop', { offset: 0, 'stop-color': '#F1DEA6' }),
        s('stop', { offset: 0.45, 'stop-color': '#C9A253' }),
        s('stop', { offset: 1, 'stop-color': '#8A6A2C' }),
      ),
      s(
        'radialGradient',
        { id: 'wire-ivory', cx: 0.38, cy: 0.32, r: 0.78 },
        s('stop', { offset: 0, 'stop-color': '#FFFFFB' }),
        s('stop', { offset: 0.55, 'stop-color': '#F3ECDC' }),
        s('stop', { offset: 1, 'stop-color': '#CFC3A8' }),
      ),
      // A soft contact shadow: dark under the piece's edge, gone a little way out.
      s(
        'radialGradient',
        { id: 'wire-shadow', cx: 0.5, cy: 0.5, r: 0.5 },
        s('stop', { offset: 0.7, 'stop-color': '#05090D', 'stop-opacity': 0.5 }),
        s('stop', { offset: 0.88, 'stop-color': '#05090D', 'stop-opacity': 0.28 }),
        s('stop', { offset: 1, 'stop-color': '#05090D', 'stop-opacity': 0 }),
      ),
      // A bevel for a piece's edge: lit from the top left, shaded bottom right.
      s(
        'linearGradient',
        { id: 'wire-bevel', x1: 0.15, y1: 0.15, x2: 0.85, y2: 0.85 },
        s('stop', { offset: 0, 'stop-color': '#FFFFFF', 'stop-opacity': 0.75 }),
        s('stop', { offset: 0.42, 'stop-color': '#FFFFFF', 'stop-opacity': 0 }),
        s('stop', { offset: 0.58, 'stop-color': '#0E1722', 'stop-opacity': 0 }),
        s('stop', { offset: 1, 'stop-color': '#0E1722', 'stop-opacity': 0.42 }),
      ),
      // Navy enamel for a ship's hull, lit from the top left of the screen:
      // one gradient for hulls that run across, one for hulls turned to run down.
      s('linearGradient', { id: 'wire-hull', x1: 0, y1: 0, x2: 0.12, y2: 1 }, s('stop', { offset: 0, 'stop-color': '#34507A' }), s('stop', { offset: 0.5, 'stop-color': '#1F3555' }), s('stop', { offset: 1, 'stop-color': '#14243B' })),
      s('linearGradient', { id: 'wire-hull-v', x1: 0, y1: 1, x2: 0.12, y2: 0 }, s('stop', { offset: 0, 'stop-color': '#34507A' }), s('stop', { offset: 0.5, 'stop-color': '#1F3555' }), s('stop', { offset: 1, 'stop-color': '#14243B' })),
    ),
  );
  document.body.append(defs);
}

let pieceStyle = 'map';
/** Which piece set seatIcon draws: 'map' or 'brass'. Set once per page. */
export function setPieces(style) {
  pieceStyle = style === 'brass' ? 'brass' : 'map';
  document.documentElement.dataset.pieces = pieceStyle;
}

/** Points of a five-pointed star, top point up. */
export function starPath(cx, cy, R, r) {
  const pts = [];
  for (let k = 0; k < 10; k++) {
    const a = -Math.PI / 2 + (k * Math.PI) / 5;
    const rad = k % 2 ? r : R;
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(2)} ${(cy + rad * Math.sin(a)).toFixed(2)}`);
  }
  return `M${pts.join(' ')}Z`;
}

const STAR = starPath(25, 25.6, 12.5, 5.2);

/**
 * A brass or ivory piece, 50 units across: seat 0 brass with an embossed
 * ring, seat 1 ivory with an embossed star. Each mark is drawn twice, a dark
 * copy below right and a light one above left, so it reads as pressed in.
 * The light comes from the top left: a bevel on the edge, and a soft shadow
 * where the piece meets the board, below and to the right.
 */
export function piece(seat, cls = 'wpiece') {
  const mark =
    seat === 0
      ? [
          s('circle', { cx: 25.8, cy: 25.8, r: 12.5, fill: 'none', stroke: '#4E3A12', 'stroke-opacity': 0.55, 'stroke-width': 3 }),
          s('circle', { cx: 24.4, cy: 24.4, r: 12.5, fill: 'none', stroke: '#FFF4CF', 'stroke-opacity': 0.75, 'stroke-width': 2 }),
        ]
      : [
          s('path', { d: STAR, transform: 'translate(0.9 0.9)', fill: 'none', stroke: '#6F6249', 'stroke-opacity': 0.6, 'stroke-width': 2.6, 'stroke-linejoin': 'round' }),
          s('path', { d: STAR, fill: '#E4D9C0', stroke: '#FFFFFF', 'stroke-width': 1.6, 'stroke-linejoin': 'round' }),
        ];
  return s(
    'svg',
    { class: `${cls} seat-${seat}`, viewBox: '0 0 50 50', 'aria-hidden': 'true', focusable: 'false' },
    s('circle', { cx: 26.3, cy: 27.4, r: 24.6, fill: 'url(#wire-shadow)' }),
    s('circle', { cx: 25, cy: 25, r: 22.5, fill: seat === 0 ? 'url(#wire-brass)' : 'url(#wire-ivory)' }),
    mark,
    s('circle', { cx: 25, cy: 25, r: 21.2, fill: 'none', stroke: 'url(#wire-bevel)', 'stroke-width': 1.5 }),
    s('circle', { cx: 25, cy: 25, r: 22.5, fill: 'none', stroke: '#0E1722', 'stroke-opacity': seat === 0 ? 0.55 : 0.6, 'stroke-width': 1.6 }),
  );
}

const TEAL = '#19A7B5';
const AMBER = '#F6A821';
const DIAMOND = 'M12 1.5 22.5 12 12 22.5 1.5 12Z';

/** A seat's piece in the page's set: teal hatched circle or amber dotted diamond, or brass ring or ivory star. */
export function seatIcon(seat, cls = 'wicon') {
  if (pieceStyle === 'brass') return piece(seat, cls);
  const shape =
    seat === 0
      ? [
          s('circle', { cx: 12, cy: 12, r: 10, fill: TEAL }),
          s('circle', { cx: 12, cy: 12, r: 10, fill: 'url(#wire-hatch)' }),
          s('circle', { cx: 12, cy: 12, r: 10, fill: 'none', stroke: '#0E1722', 'stroke-opacity': 0.55, 'stroke-width': 1.2 }),
        ]
      : [
          s('path', { d: DIAMOND, fill: AMBER }),
          s('path', { d: DIAMOND, fill: 'url(#wire-dots)' }),
          s('path', { d: DIAMOND, fill: 'none', stroke: '#0E1722', 'stroke-opacity': 0.55, 'stroke-width': 1.2, 'stroke-linejoin': 'round' }),
        ];
  return s('svg', { class: `${cls} seat-${seat}`, viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' }, shape);
}

/**
 * A Stack Four disc: both are round, but teal carries an embossed ring and
 * a hatch, amber an embossed diamond and dots.
 */
export function disc(seat) {
  const emboss =
    seat === 0
      ? [
          s('circle', { cx: 25.6, cy: 25.6, r: 13, fill: 'none', stroke: '#0E1722', 'stroke-opacity': 0.35, 'stroke-width': 3 }),
          s('circle', { cx: 24.4, cy: 24.4, r: 13, fill: 'none', stroke: '#FFFFFF', 'stroke-opacity': 0.55, 'stroke-width': 2.2 }),
        ]
      : [
          s('path', { d: 'M25.5 11.5 39.5 25.5 25.5 39.5 11.5 25.5Z', fill: 'none', stroke: '#0E1722', 'stroke-opacity': 0.35, 'stroke-width': 3, 'stroke-linejoin': 'round' }),
          s('path', { d: 'M24.5 10.5 38.5 24.5 24.5 38.5 10.5 24.5Z', fill: 'none', stroke: '#FFFFFF', 'stroke-opacity': 0.6, 'stroke-width': 2.2, 'stroke-linejoin': 'round' }),
        ];
  return s(
    'svg',
    { class: `sdisc seat-${seat}`, viewBox: '0 0 50 50', 'aria-hidden': 'true', focusable: 'false' },
    s('circle', { cx: 25, cy: 25, r: 23, fill: seat === 0 ? TEAL : AMBER }),
    s('circle', { cx: 25, cy: 25, r: 23, fill: seat === 0 ? 'url(#wire-hatch)' : 'url(#wire-dots)' }),
    emboss,
    s('circle', { cx: 25, cy: 25, r: 23, fill: 'none', stroke: '#0E1722', 'stroke-opacity': 0.5, 'stroke-width': 1.5 }),
  );
}

/** Thin line icons for the three ways to play. */
export function modeIcon(kind) {
  const line = { fill: 'none', stroke: 'currentColor', 'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  let parts;
  if (kind === 'online') {
    // Two links of a chain.
    parts = [s('path', { ...line, d: 'M13.5 10.5a4 4 0 0 1 0 5.6l-3 3a4 4 0 0 1-5.6-5.6l1.5-1.5' }), s('path', { ...line, d: 'M10.5 13.5a4 4 0 0 1 0-5.6l3-3a4 4 0 0 1 5.6 5.6l-1.5 1.5' })];
  } else if (kind === 'local') {
    // A phone with a pass-across arrow either side.
    parts = [s('rect', { ...line, x: 7, y: 3, width: 10, height: 18, rx: 2 }), s('path', { ...line, d: 'M11 18h2' }), s('path', { ...line, d: 'M1.5 9h3.5M1.5 9 3 7.5M1.5 9 3 10.5M22.5 15H19M22.5 15 21 13.5M22.5 15 21 16.5' })];
  } else {
    // The house.
    parts = [s('path', { ...line, d: 'M3.5 11 12 4l8.5 7' }), s('path', { ...line, d: 'M6 9.5V20h12V9.5' }), s('path', { ...line, d: 'M10 20v-5h4v5' })];
  }
  return s('svg', { class: 'wmode-icon', viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' }, parts);
}

/** The sealed-orders envelope on the pass screen. */
export function envelope(label = 'ORDERS') {
  const ink = { fill: 'none', stroke: '#0E1722', 'stroke-opacity': 0.55, 'stroke-width': 1.5, 'stroke-linejoin': 'round' };
  return s(
    'svg',
    { class: 'wenvelope', viewBox: '0 0 160 110', 'aria-hidden': 'true', focusable: 'false' },
    s('rect', { x: 8, y: 14, width: 144, height: 88, rx: 4, fill: '#EFE6D2' }),
    s('path', { d: 'M8 102 66 58M152 102 94 58', ...ink }),
    s('path', { d: 'M8 18 80 66 152 18', fill: '#E3D7BD' }),
    s('path', { d: 'M8 18 80 66 152 18', ...ink }),
    s('rect', { x: 8, y: 14, width: 144, height: 88, rx: 4, ...ink }),
    s('circle', { cx: 80, cy: 64, r: 15, fill: '#BFB08A' }),
    s('circle', { cx: 80, cy: 64, r: 10.5, fill: 'none', stroke: '#14202E', 'stroke-opacity': 0.45, 'stroke-width': 1.4 }),
    s('path', { d: 'M74.5 64h11M80 58.5v11', stroke: '#14202E', 'stroke-opacity': 0.45, 'stroke-width': 1.4, 'stroke-linecap': 'round' }),
    s('text', { x: 80, y: 38, 'text-anchor': 'middle', class: 'wenvelope-text' }, document.createTextNode(label)),
  );
}
