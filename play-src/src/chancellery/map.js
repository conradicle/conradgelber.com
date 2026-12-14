// Draws a war's map as one SVG from the pre-built file in /chancellery/maps/.
// Countries are told apart by pattern as well as colour: solid teal for the
// player, navy lines, ochre lines the other way, and grey crosshatch. Never
// red against green.
import { s, h, fill } from './dom.js';

const INK = '#13233c';
const TEAL = '#1c7c7a';
const OCHRE = '#a9781c';
const GRAY = '#6d7480';
const LAND = '#e6dcc2';
const PAPER = '#f3ecd9';

const cache = new Map();
export function loadMap(id) {
  if (!cache.has(id)) {
    cache.set(id, fetch('/chancellery/maps/' + id + '.json').then((r) => {
      if (!r.ok) throw new Error('map');
      return r.json();
    }));
  }
  return cache.get(id);
}

function lines(id, color, angle, gap, width, backing) {
  return s('pattern', { id, width: gap, height: gap, patternUnits: 'userSpaceOnUse', patternTransform: `rotate(${angle})` },
    s('rect', { width: gap, height: gap, fill: backing }),
    s('line', { x1: 0, y1: 0, x2: 0, y2: gap, stroke: color, 'stroke-width': width }));
}

function defs() {
  return s('defs', null,
    s('pattern', { id: 'chy-sea', width: 8, height: 5, patternUnits: 'userSpaceOnUse' },
      s('line', { x1: 0, y1: 2.5, x2: 8, y2: 2.5, stroke: INK, 'stroke-width': 0.5, 'stroke-opacity': 0.22 })),
    lines('chy-navy', INK, 45, 4.5, 1.9, '#d3d0c8'),
    lines('chy-ochre', OCHRE, -45, 5.5, 2.2, '#efdfb4'),
    s('pattern', { id: 'chy-gray', width: 6, height: 6, patternUnits: 'userSpaceOnUse' },
      s('rect', { width: 6, height: 6, fill: '#e2ddd0' }),
      s('path', { d: 'M0 0L6 6M6 0L0 6', stroke: GRAY, 'stroke-width': 0.9 })),
    s('pattern', { id: 'chy-mark', width: 5, height: 5, patternUnits: 'userSpaceOnUse' },
      s('rect', { width: 5, height: 5, fill: PAPER }),
      s('circle', { cx: 2.5, cy: 2.5, r: 1.1, fill: INK })));
}

const FILL = { player: TEAL, navy: 'url(#chy-navy)', ochre: 'url(#chy-ochre)', gray: 'url(#chy-gray)', plain: LAND, mark: 'url(#chy-mark)' };

function toneOf(region, config) {
  if (region.overlay) return 'mark';
  if (region.id === config.player) return 'player';
  return (config.tones && config.tones[region.id]) || 'plain';
}

const ANCHOR = {
  e: { dx: 7, dy: 4.5, anchor: 'start' },
  w: { dx: -7, dy: 4.5, anchor: 'end' },
  n: { dx: 0, dy: -8, anchor: 'middle' },
  s: { dx: 0, dy: 17, anchor: 'middle' },
};

// Builds the map once for a war; returns show(turnMap) to move the
// highlight and pins from turn to turn.
export function buildMap(frame, data, config) {
  const names = config.labels || {};
  const nameOf = (r) => names[r.id] || r.name;
  const regions = s('g', { class: 'map-regions' });
  const labels = s('g', { class: 'map-labels' });
  const pins = s('g', { class: 'map-pins' });
  const parts = new Map();

  for (const r of data.regions) {
    const tone = toneOf(r, config);
    const path = s('path', { d: r.d, fill: FILL[tone], class: 'rg rg-' + tone + (r.overlay ? ' rg-overlay' : '') });
    const words = nameOf(r).split(' ');
    const half = Math.ceil(words.length / 2);
    const rows = words.length > 2 ? [words.slice(0, half).join(' '), words.slice(half).join(' ')] : [nameOf(r)];
    const label = s('text', { x: r.x, y: r.y, class: 'rg-label' + (tone === 'player' ? ' rg-label-player' : '') },
      rows.map((row, i) => s('tspan', { x: r.x, dy: i === 0 ? (rows.length > 1 ? -6 : 0) : 14 }, row)));
    parts.set(r.id, { region: r, path, label });
    regions.append(path);
    labels.append(label);
  }

  const svg = s('svg', { viewBox: `0 0 ${data.width} ${data.height}`, role: 'img', class: 'map-svg' },
    defs(),
    s('rect', { width: data.width, height: data.height, fill: PAPER }),
    s('rect', { width: data.width, height: data.height, fill: 'url(#chy-sea)' }),
    s('path', { d: data.graticule, class: 'map-graticule' }),
    regions, labels, pins,
    s('rect', { x: 1, y: 1, width: data.width - 2, height: data.height - 2, class: 'map-border' }));
  fill(frame, svg);

  return function show(turnMap) {
    const focus = new Set((turnMap && turnMap.focus) || []);
    const shown = [];
    for (const [id, { region, path, label }] of parts) {
      const on = focus.has(id);
      path.classList.toggle('is-focus', on);
      path.classList.toggle('is-dim', focus.size > 0 && !on);
      const hidden = Boolean(region.overlay) && !on;
      path.toggleAttribute('hidden', hidden);
      label.toggleAttribute('hidden', hidden || !(on || region.label));
      label.classList.toggle('is-focus', on);
      if (on) shown.push(nameOf(region));
    }
    const places = [];
    fill(pins, ((turnMap && turnMap.pins) || []).map((id) => {
      const p = data.pins[id];
      if (!p) return null;
      places.push(p.name);
      const a = ANCHOR[p.anchor] || ANCHOR.e;
      return s('g', { class: 'pin' },
        s('circle', { cx: p.x, cy: p.y, r: 4.6, class: 'pin-ring' }),
        s('circle', { cx: p.x, cy: p.y, r: 1.9, class: 'pin-dot' }),
        s('text', { x: p.x + a.dx, y: p.y + a.dy, 'text-anchor': a.anchor, class: 'pin-label' }, p.name));
    }));
    svg.setAttribute('aria-label', 'Map of Europe. Highlighted: ' + (shown.join(', ') || 'none') + '. Places marked: ' + (places.join(', ') || 'none') + '.');
  };
}

// The key under the map: a swatch and a name for each pattern in use.
export function buildKey(el, config) {
  fill(el, (config.key || []).map(([tone, name]) =>
    h('span.key-item', null,
      s('svg', { viewBox: '0 0 22 14', class: 'key-swatch', 'aria-hidden': 'true' },
        s('rect', { x: 0.5, y: 0.5, width: 21, height: 13, fill: FILL[tone], stroke: INK, 'stroke-width': 1 })),
      name)));
}
