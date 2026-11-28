// The country panel: everything below the flag. All text goes in with
// textContent, never as HTML, since it comes from open data.
import {OKABE_ITO, daysUntil} from './lenses.js?v=1';

const SVG = 'http://www.w3.org/2000/svg';

export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(String(c)));
  return el;
}
function s(tag, attrs = {}, ...children) {
  const el = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) el.setAttribute(k, v);
  for (const c of children.flat()) if (c != null) el.append(c);
  return el;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function fmtDate(iso, {month = false} = {}) {
  if (!iso) return null;
  const [y, m, d] = iso.split('-').map(Number);
  if (!m) return String(y);
  return month ? `${MONTHS[m - 1]} ${y}` : `${d} ${MONTHS[m - 1]} ${y}`;
}

export function countdown(iso) {
  const d = daysUntil(iso);
  if (d == null) return '';
  if (d <= 0) return 'today';
  if (d === 1) return 'in 1 day';
  if (d < 60) return `in ${d} days`;
  const months = Math.round(d / 30.44);
  if (months < 24) return `in ${months} months`;
  const y = Math.floor(months / 12), mo = months % 12;
  return `in ${y} years${mo ? `, ${mo} month${mo > 1 ? 's' : ''}` : ''}`;
}

export function electionLine(e) {
  if (!e) return null;
  const date = e.kind === 'scheduled' ? fmtDate(e.date) : fmtDate(e.date, {month: true});
  return {
    kind: e.kind === 'scheduled' ? 'Scheduled' : 'Due by',
    date, when: countdown(e.date), label: e.label,
  };
}

function since(iso) {
  if (!iso) return null;
  const years = (Date.now() - Date.parse(iso)) / (365.25 * 864e5);
  const span = years < 1 ? `${Math.max(1, Math.round(years * 12))} months` : `${Math.floor(years)} year${Math.floor(years) === 1 ? '' : 's'}`;
  return `${fmtDate(iso)} (${span})`;
}

function rows(pairs) {
  const dl = h('dl', {class: 'facts'});
  for (const [k, v] of pairs) {
    if (v == null || v === '') continue;
    dl.append(h('dt', {text: k}), h('dd', {}, v));
  }
  return dl;
}
const missing = text => h('span', {class: 'missing', text});

function personBlock(title, p, role) {
  if (!p) return h('section', {class: 'person'}, h('h3', {text: title}), h('p', {class: 'missing', text: 'Not in the data.'}));
  return h('section', {class: 'person'},
    h('h3', {text: title}),
    h('p', {class: 'person-name'}, p.name || missing('Name not in the data')),
    rows([
      ['Title', p.office],
      ['Party', p.party || missing('None listed')],
      ['In office since', since(p.since) || missing('Not in the data')],
      ['How chosen', p.chosen || missing('Not in the data yet')],
      ['Term', p.term || missing('Not in the data yet')],
      ['Term limits', p.limits || missing('Not in the data yet')],
    ]),
  );
}

// ---------- power diagram ----------

// [singular, plural] verb for each edge kind.
const VERB = {
  elects: ['elects', 'elect'], appoints: ['appoints', 'appoint'], nominates: ['nominates', 'nominate'],
  confirms: ['confirms', 'confirm'], vets: ['vets', 'vet'], removes: ['can remove', 'can remove'],
  dissolves: ['can dissolve', 'can dissolve'], installs: ['installed', 'installed'], forms: ['makes up', 'make up'],
  rotates: ['rotates', 'rotate'],
};
const STYLE = {removes: 'dash', dissolves: 'dash', vets: 'dot', nominates: 'dot', confirms: 'dot'};
const plural = name => /^(\S+s|Armed forces)\b/.test(name) && !/^\S+(ss|us)\b/.test(name);

export function sentence(d, e) {
  const name = id => d.nodes.find(n => n.id === id)?.label || id;
  const subj = name(e.from), obj = name(e.to);
  const note = e.note ? `, ${e.note}` : '';
  if (e.kind === 'inherits') return `The ${obj} is hereditary${note}.`;
  const verb = (VERB[e.kind] || [e.kind, e.kind])[plural(subj) ? 1 : 0];
  return `${subj} ${verb} the ${obj}${note}.`;
}

function wrap(text, max) {
  const words = String(text).split(' ');
  const lines = [''];
  for (const w of words) {
    const cur = lines.at(-1);
    if ((cur + ' ' + w).trim().length > max && cur) lines.push(w);
    else lines[lines.length - 1] = (cur + ' ' + w).trim();
  }
  return lines;
}

export function diagramSvg(d) {
  const W = 360, BOX_H = 46, ROW_GAP = 40, PAD = 6;
  const rowsUsed = [...new Set(d.nodes.map(n => n.row))].sort((a, b) => a - b);
  const pos = {};
  rowsUsed.forEach((r, ri) => {
    const inRow = d.nodes.filter(n => n.row === r);
    const bw = Math.min(150, (W - PAD * 2) / inRow.length - 10);
    inRow.forEach((n, i) => {
      const slot = (W - PAD * 2) / inRow.length;
      const x = PAD + slot * i + (slot - bw) / 2;
      pos[n.id] = {x, y: 8 + ri * (BOX_H + ROW_GAP), w: bw, h: BOX_H};
    });
  });
  const H = 8 + rowsUsed.length * (BOX_H + ROW_GAP) - ROW_GAP + 8;
  const svg = s('svg', {viewBox: `0 0 ${W} ${H}`, class: 'diagram', 'aria-hidden': 'true', focusable: 'false'});
  svg.append(s('defs', {},
    s('marker', {id: 'arrow', viewBox: '0 0 10 10', refX: '9', refY: '5', markerWidth: '7', markerHeight: '7', orient: 'auto-start-reverse'},
      s('path', {d: 'M0,0 L10,5 L0,10 z', class: 'arrowhead'}))));
  const pairCount = {};
  for (const e of d.edges) {
    const a = pos[e.from], b = pos[e.to];
    if (!a || !b) continue;
    const key = [e.from, e.to].sort().join('|');
    const k = (pairCount[key] = (pairCount[key] || 0) + 1) - 1;
    const ax = a.x + a.w / 2, bx = b.x + b.w / 2;
    let x1, y1, x2, y2;
    if (Math.abs(a.y - b.y) < 1) { // same row: go out the side
      const left = ax > bx;
      x1 = left ? a.x : a.x + a.w; x2 = left ? b.x + b.w : b.x; y1 = a.y + a.h / 2 + (k - 0.5) * 10; y2 = b.y + b.h / 2 + (k - 0.5) * 10;
    } else {
      const down = b.y > a.y;
      x1 = ax + (k ? 12 : -4) * (down ? 1 : -1); y1 = down ? a.y + a.h : a.y;
      x2 = bx + (k ? 12 : -4) * (down ? 1 : -1); y2 = down ? b.y : b.y + b.h;
    }
    const mx = (x1 + x2) / 2 + (k ? 18 : 0) * (x2 >= x1 ? 1 : -1), my = (y1 + y2) / 2;
    svg.append(s('path', {d: `M${x1},${y1} Q${mx},${my} ${x2},${y2}`, class: `edge edge-${STYLE[e.kind] || 'solid'}`, 'marker-end': 'url(#arrow)'}));
  }
  for (const n of d.nodes) {
    const p = pos[n.id];
    const g = s('g', {class: 'node'});
    g.append(s('rect', {x: p.x, y: p.y, width: p.w, height: p.h, rx: 4}));
    const max = Math.max(10, Math.floor(p.w / 6.4));
    const lines = wrap(n.label, max).slice(0, 2);
    const sub = n.sub ? wrap(n.sub, Math.floor(p.w / 5.2))[0] + (wrap(n.sub, Math.floor(p.w / 5.2)).length > 1 ? '…' : '') : null;
    const total = lines.length + (sub ? 1 : 0);
    let y = p.y + p.h / 2 - (total - 1) * 6.5 + 4;
    for (const line of lines) { g.append(s('text', {x: p.x + p.w / 2, y, class: 'node-label'}, line)); y += 13; }
    if (sub) g.append(s('text', {x: p.x + p.w / 2, y, class: 'node-sub'}, sub));
    svg.append(g);
  }
  return svg;
}

function diagramSection(c) {
  const d = c.diagram;
  if (!d) return null;
  const list = h('ul', {class: 'relations'});
  for (const e of d.edges) list.append(h('li', {class: `rel rel-${STYLE[e.kind] || 'solid'}`, text: sentence(d, e)}));
  return h('section', {class: 'block'},
    h('h3', {}, 'Who chooses whom ', h('span', {class: 'tag', text: 'simplified'})),
    h('figure', {class: 'diagram-wrap'}, diagramSvg(d),
      h('figcaption', {class: 'key'},
        h('span', {class: 'k k-solid', text: 'elects or appoints'}),
        h('span', {class: 'k k-dash', text: 'can remove or dissolve'}),
        h('span', {class: 'k k-dot', text: 'nominates, confirms or vets'}))),
    list,
    ...(d.gaps || []).map(g => h('p', {class: 'missing', text: g})),
  );
}

// ---------- hemicycle ----------

const PARTY_COLORS = [OKABE_ITO.blue, OKABE_ITO.orange, OKABE_ITO.green, OKABE_ITO.purple, OKABE_ITO.sky, OKABE_ITO.vermillion, OKABE_ITO.yellow];
const OTHER = '#9aa3ad';

export function seatPositions(n) {
  if (n <= 0) return [];
  const rows = Math.max(1, Math.min(24, Math.round(Math.sqrt(n / 3.2))));
  const inner = rows === 1 ? 0.7 : 0.38;
  const radii = Array.from({length: rows}, (_, i) => rows === 1 ? 0.85 : inner + (1 - inner) * i / (rows - 1));
  const total = radii.reduce((a, b) => a + b, 0);
  const counts = radii.map(r => Math.floor(n * r / total));
  let rest = n - counts.reduce((a, b) => a + b, 0);
  for (let i = rows - 1; rest > 0; i = (i - 1 + rows) % rows, rest--) counts[i]++;
  const seats = [];
  radii.forEach((r, i) => {
    const k = counts[i];
    for (let j = 0; j < k; j++) {
      const a = k === 1 ? Math.PI / 2 : Math.PI * (1 - j / (k - 1));
      seats.push({a, r, x: Math.cos(a) * r, y: Math.sin(a) * r});
    }
  });
  seats.sort((p, q) => q.a - p.a || p.r - q.r);
  const spacing = Math.min((1 - inner) / Math.max(1, rows - 1 || 1), Math.PI * radii[0] / Math.max(1, counts[0] - 1 || 1));
  return {seats, dot: Math.min(0.06, spacing * 0.42)};
}

function hemicycle(chart, total) {
  const {seats, dot} = seatPositions(total);
  const W = 300, R = 140, cx = W / 2, cy = R + 6;
  const svg = s('svg', {viewBox: `0 0 ${W} ${R + 14}`, class: 'hemicycle', 'aria-hidden': 'true', focusable: 'false'});
  let i = 0;
  const colored = chart.parties.map((p, idx) => ({...p, color: idx < PARTY_COLORS.length ? PARTY_COLORS[idx] : OTHER}));
  const govSeats = colored.filter(p => p.gov).reduce((a, p) => a + p.seats, 0);
  for (const p of colored) {
    for (let k = 0; k < p.seats && i < seats.length; k++, i++) {
      const st = seats[i];
      svg.append(s('circle', {cx: cx + st.x * R, cy: cy - st.y * R, r: dot * R, fill: p.color, class: p.gov ? 'seat gov' : 'seat'}));
    }
  }
  for (; i < seats.length; i++) {
    const st = seats[i];
    svg.append(s('circle', {cx: cx + st.x * R, cy: cy - st.y * R, r: dot * R, class: 'seat empty'}));
  }
  if (govSeats && govSeats < total) {
    // A bracket arc over the governing seats, so they read without colour.
    const end = seats[govSeats - 1].a, r = R * 1.0 + dot * R * 2.4;
    const x2 = cx + Math.cos(end) * r, y2 = cy - Math.sin(end) * r;
    svg.append(s('path', {d: `M${cx - r},${cy} A${r},${r} 0 0 1 ${x2},${y2}`, class: 'gov-arc'}));
  }
  return {svg, colored};
}

function chamberBlock(ch, code) {
  const box = h('div', {class: 'chamber'});
  box.append(h('h4', {}, ch.name || 'Chamber', ch.localName ? h('span', {class: 'local', text: ` · ${ch.localName}`}) : null));
  box.append(rows([
    ['Seats', ch.seats ? ch.seats.toLocaleString('en') : missing('Not in the data')],
    ['Members now', ch.current && ch.current !== ch.seats ? ch.current.toLocaleString('en') : null],
    ['Term', ch.term ? `${ch.term} years` : null],
    ['Last election', ch.lastElection ? fmtDate(ch.lastElection.date) + (ch.lastElection.dateTo && ch.lastElection.dateTo !== ch.lastElection.date ? ` to ${fmtDate(ch.lastElection.dateTo)}` : '') : missing('Not in the data')],
    ['Next election', ch.nextElection ? `Due by ${fmtDate(ch.nextElection.date, {month: true})} (${countdown(ch.nextElection.date)})` : missing('Not in the data')],
    ['Status', ch.suspended ? 'Suspended' : null],
  ]));
  if (ch.chart?.available && ch.seats) {
    const {svg, colored} = hemicycle(ch.chart, ch.seats);
    const legend = h('ul', {class: 'party-legend'});
    for (const p of colored) legend.append(h('li', {class: p.gov ? 'gov' : ''},
      h('span', {class: 'sw', 'data-color': p.color}), h('span', {class: 'pn', text: p.name}), h('span', {class: 'ps', text: p.seats}),
      p.gov ? h('span', {class: 'gov-mark', text: ch.chart.marked === 'coalition' ? 'governing' : 'governing party'}) : null));
    if (ch.chart.unassigned > 0) legend.append(h('li', {}, h('span', {class: 'sw empty'}), h('span', {class: 'pn', text: 'Not broken down'}), h('span', {class: 'ps', text: ch.chart.unassigned})));
    box.append(h('figure', {class: 'seats'}, svg,
      h('figcaption', {}, `Seats won at the ${fmtDate(ch.chart.asOf, {month: true})} election, from the IPU. `,
        ch.chart.marked === 'none' ? 'The governing parties are not marked: the data does not say which they are.' :
          ch.chart.marked === 'party' ? 'The head of government’s party is marked; coalition partners are not identified in the data.' : 'The governing coalition is marked.'),
      legend));
  } else {
    box.append(h('p', {class: 'missing', text: `Party breakdown unavailable. ${ch.chart?.reason || ''}`.trim()}));
  }
  // Roster: only when the data holds at least 90% of the seats.
  if (ch.roster?.members?.length) {
    const input = h('input', {type: 'search', class: 'roster-search', placeholder: 'Search members', 'aria-label': `Search members of ${ch.name}`});
    const list = h('ul', {class: 'roster-list'});
    const draw = () => {
      const q = input.value.trim().toLowerCase();
      list.replaceChildren(...ch.roster.members.filter(m => !q || m.n.toLowerCase().includes(q) || (m.p || '').toLowerCase().includes(q)).slice(0, 800)
        .map(m => h('li', {}, h('span', {text: m.n}), m.p ? h('span', {class: 'roster-party', text: m.p}) : null)));
    };
    input.addEventListener('input', draw);
    const det = h('details', {class: 'roster'}, h('summary', {text: `Members (${ch.roster.members.length} of ${ch.seats})`}), input, list,
      h('p', {class: 'small', text: 'From Wikidata. Shown because it lists at least 90% of the seats.'}));
    det.addEventListener('toggle', () => { if (det.open && !list.children.length) draw(); }, {once: true});
    box.append(det);
  } else if (ch.membersUrl || ch.website) {
    box.append(h('p', {class: 'small'}, 'Members: ', h('a', {href: ch.membersUrl || ch.website, rel: 'noopener', text: 'official list'}), ' (the open data does not list enough of them yet).'));
  }
  return box;
}

export function renderPanel(c, {onPin, pinned, onClose}) {
  const frag = document.createDocumentFragment();
  // 1. Flag, name, official name, one line
  frag.append(h('div', {class: 'panel-head'},
    c.flag ? h('img', {class: 'flag', src: `/governments/flags/${c.flag}?v=${c.updated}`, alt: `Flag of ${c.name}`, width: 60, height: 40}) : null,
    h('div', {},
      h('h2', {id: 'panel-title', tabindex: '-1', text: c.name}),
      c.official && c.official !== c.name ? h('p', {class: 'official', text: c.official}) : null),
    h('button', {class: 'close', type: 'button', 'aria-label': 'Close panel', onclick: onClose, text: '×'})));
  frag.append(h('p', {class: 'system'}, h('strong', {text: c.systemLabel}), '. ', c.systemLine));
  if (c.note) frag.append(h('p', {class: 'note', text: c.note}));
  if (c.status) frag.append(h('p', {class: 'status-line'}, h('strong', {text: 'Status: '}), c.status));
  const e = electionLine(c.nextElection);
  frag.append(h('div', {class: 'panel-actions'},
    e ? h('p', {class: 'clock'}, h('span', {class: 'clock-kind', text: e.kind}), ` ${e.date} · ${e.when}`, h('span', {class: 'clock-label', text: e.label})) : h('p', {class: 'clock missing', text: 'Next election not in the data.'}),
    h('button', {type: 'button', class: 'quiet pin', 'aria-pressed': pinned ? 'true' : 'false', onclick: onPin, text: pinned ? 'Pinned to compare' : 'Pin to compare'})));

  // 2. Power diagram
  const dia = diagramSection(c);
  if (dia) frag.append(dia);

  // 3. Heads of state and government
  if (c.sameHead) frag.append(personBlock('Head of state and government', c.hos));
  else frag.append(h('div', {class: 'people'}, personBlock('Head of state', c.hos), personBlock('Head of government', c.hog)));

  // 4-5. Legislature and members
  const leg = h('section', {class: 'block'}, h('h3', {text: 'Legislature'}));
  if (c.legislature) {
    leg.append(h('p', {}, c.legislature.name || 'Legislature', c.legislature.structure ? ` · ${c.legislature.structure === 'bicameral' ? 'two chambers' : 'one chamber'}` : ''));
    for (const ch of c.legislature.chambers) leg.append(chamberBlock(ch, c.code));
    if (!c.legislature.chambers.length) leg.append(h('p', {class: 'missing', text: 'No chamber details in the data.'}));
  } else leg.append(h('p', {class: 'missing', text: 'No national legislature in the data.'}));
  frag.append(leg);

  // 6. Court, constitution, federal or unitary
  frag.append(h('section', {class: 'block'}, h('h3', {text: 'Constitution and courts'}), rows([
    ['Top court', c.court || missing('Not in the data')],
    ['Constitution', c.constitution ? `${c.constitution.name}${c.constitution.year ? `, ${c.constitution.year}` : ''}` : missing('Not in the data')],
    ['Federal or unitary', c.federal ? 'Federal' : 'Unitary'],
    ['Capital', c.capital],
  ])));

  // 7. Sources
  const src = h('ul', {class: 'sources'});
  for (const x of c.sources) src.append(h('li', {}, h('a', {href: x.url, rel: 'noopener', text: x.label})));
  if (c.flagSource) src.append(h('li', {}, h('a', {href: c.flagSource, rel: 'noopener', text: 'Flag: Wikimedia Commons'})));
  frag.append(h('section', {class: 'block sources-block'}, h('h3', {text: 'Sources'}), src,
    h('p', {class: 'small'}, `Last updated ${fmtDate(c.updated)}.`,
      c.stale?.length ? ` Kept from an earlier update because the source came back empty: ${c.stale.map(x => `${x.field} (since ${fmtDate(x.since)})`).join(', ')}.` : '')));
  return frag;
}

// Colour swatches can't use inline styles (CSP), so set them from script.
export function paintSwatches(root) {
  for (const el of root.querySelectorAll('[data-color]')) el.style.background = el.dataset.color;
}
