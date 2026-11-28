// /governments/: the globe, tooltips, the country panel, lenses, search,
// compare and the plain list. Data comes from governments/data/, built
// nightly by scripts/governments/build.mjs; nothing here calls an outside API.
import {LENSES, SYSTEMS, daysUntil} from './lenses.js?v=1';
import {h, renderPanel, paintSwatches, electionLine, fmtDate} from './panel.js?v=1';

const $ = id => document.getElementById(id);
const phone = matchMedia('(max-width:700px)').matches;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const DATA = '/governments/data/';

let index, byCode, globe = null, lens = LENSES[0], current = null;
const files = new Map();
const pins = [];
let tapped = null;
let ttKey = '', ttSize = [0, 0, 0, 0];

const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
};

async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return res.json();
}
const loadCountry = code => {
  if (!files.has(code)) files.set(code, getJson(`${DATA}c/${code}.json?v=${index.meta.updated}`).catch(e => { files.delete(code); throw e; }));
  return files.get(code);
};

// ---------- lenses and legend ----------

function colorsFor(l) {
  const map = {};
  for (const c of index.countries) map[c.c] = l.color(c);
  return map;
}
function drawLegend() {
  const ul = h('ul', {});
  for (const item of lens.legend()) ul.append(h('li', {}, h('span', {class: 'sw', 'data-color': item.color}), item.label));
  $('legend').replaceChildren(h('p', {text: lens.label}), ul);
  paintSwatches($('legend'));
}
function setLens(id) {
  lens = LENSES.find(l => l.id === id) || LENSES[0];
  store.set('governments-lens', lens.id);
  drawLegend();
  globe?.setColors(colorsFor(lens));
  for (const r of document.querySelectorAll('input[name="lens"]')) r.checked = r.value === lens.id;
}

// ---------- tooltip ----------

function tooltipContent(code, featureName, tap) {
  const c = byCode[code];
  if (!c) return null;
  const terr = featureName && featureName !== c.ne && index.territories[featureName] === code;
  return [
    h('strong', {text: terr ? `${featureName}` : c.n}),
    terr ? h('span', {class: 'tt-sys', text: `Part of ${c.n}`}) : h('span', {class: 'tt-sys', text: SYSTEMS[c.s]?.label || ''}),
    c.l ? h('span', {}, h('br'), `${c.lt ? c.lt + ': ' : ''}${c.l}`) : null,
    c.st ? h('span', {class: 'tt-status', text: 'Disputed or partially recognized'}) : null,
    tap ? h('span', {class: 'tt-open', text: 'Tap again to open ›'}) : null,
  ];
}
function showTooltip(code, x, y, featureName, tap = false) {
  const tt = $('tooltip');
  if (!code || !byCode[code]) { tt.hidden = true; ttKey = ''; return; }
  // Rebuild only when the country changes; otherwise just move it.
  const key = `${code}|${featureName}|${tap}`;
  if (key !== ttKey || tt.hidden) {
    ttKey = key;
    tt.replaceChildren(...tooltipContent(code, featureName, tap).filter(Boolean));
    tt.classList.toggle('tap', tap);
    tt.hidden = false;
    ttSize = [tt.offsetWidth, tt.offsetHeight, tt.parentElement.clientWidth, tt.parentElement.clientHeight];
  }
  const [w, hgt, sw, sh] = ttSize;
  const stage = {width: sw, height: sh};
  tt.style.left = Math.max(8, Math.min(stage.width - w - 8, x + 14)) + 'px';
  tt.style.top = Math.max(8, Math.min(stage.height - hgt - 8, y + 14)) + 'px';
}

// ---------- panel ----------

async function open(code, {fly = true, focus = true} = {}) {
  if (!byCode[code]) return;
  tapped = null;
  $('tooltip').hidden = true;
  const panel = $('panel');
  panel.hidden = false;
  document.body.classList.add('has-panel');
  panel.replaceChildren(h('p', {class: 'small', text: `Loading ${byCode[code].n}…`}));
  current = code;
  if (location.hash.slice(1) !== code) history.replaceState(null, '', '#' + code);
  globe?.select(code);
  if (fly) globe?.flyTo(code, byCode[code].pt, (phone ? {offsetY: 0.45} : {offsetX: 0.18}));
  let c;
  try { c = await loadCountry(code); } catch (e) {
    panel.replaceChildren(h('p', {class: 'missing', text: `Could not load ${byCode[code].n}. ${e.message}`}));
    return;
  }
  if (current !== code) return;
  panel.replaceChildren(renderPanel(c, {
    pinned: pins.includes(code),
    onPin: () => { togglePin(code); open(code, {fly: false, focus: false}); },
    onClose: close,
  }));
  paintSwatches(panel);
  panel.scrollTop = 0;
  if (focus) $('panel-title')?.focus({preventScroll: true});
}
function close() {
  current = null;
  $('panel').hidden = true;
  document.body.classList.remove('has-panel');
  globe?.select(null);
  history.replaceState(null, '', location.pathname + location.search);
}

// ---------- compare ----------

function togglePin(code) {
  const i = pins.indexOf(code);
  if (i >= 0) pins.splice(i, 1);
  else { pins.push(code); if (pins.length > 2) pins.shift(); }
  drawPins();
}
function drawPins() {
  const box = $('pins');
  box.hidden = !pins.length;
  box.replaceChildren(
    ...pins.map(code => h('button', {type: 'button', title: 'Unpin', onclick: () => { togglePin(code); if (current === code) open(code, {fly: false, focus: false}); }}, `${byCode[code].n} ×`)),
    pins.length === 2 ? h('button', {type: 'button', onclick: openCompare}, 'Compare') : null,
  );
  $('open-compare').disabled = pins.length < 2;
  $('open-compare').textContent = pins.length < 2 ? 'Compare: pin two countries first' : 'Compare pinned countries';
}
async function openCompare() {
  if (pins.length < 2) return;
  const [a, b] = await Promise.all(pins.map(loadCountry));
  const person = p => p ? `${p.name || '—'}${p.party ? ` (${p.party})` : ''}` : '—';
  const leg = c => c.legislature?.chambers?.length ? c.legislature.chambers.map(ch => `${ch.name}: ${ch.seats ?? '?'} seats`).join('; ') : '—';
  const nextE = c => { const e = electionLine(c.nextElection); return e ? `${e.kind} ${e.date} (${e.when})` : '—'; };
  const rowsDef = [
    ['System', c => c.systemLabel], ['Head of state', c => person(c.hos)],
    ['Head of government', c => c.sameHead ? 'Same as head of state' : person(c.hog)],
    ['Leader in office since', c => fmtDate((c.system === 'parl' || c.system === 'cmon') && c.hog ? c.hog.since : c.hos?.since) || '—'],
    ['Legislature', leg], ['Federal or unitary', c => c.federal ? 'Federal' : 'Unitary'],
    ['Constitution', c => c.constitution ? `${c.constitution.name}${c.constitution.year ? ', ' + c.constitution.year : ''}` : '—'],
    ['Top court', c => c.court || '—'], ['Next election', nextE], ['Capital', c => c.capital || '—'],
  ];
  const table = h('table', {},
    h('thead', {}, h('tr', {}, h('td'), h('th', {scope: 'col', text: a.name}), h('th', {scope: 'col', text: b.name}))),
    h('tbody', {}, ...rowsDef.map(([k, f]) => h('tr', {}, h('th', {scope: 'row', text: k}), h('td', {text: f(a)}), h('td', {text: f(b)})))));
  $('compare-body').replaceChildren(table);
  closeMenu();
  $('compare').showModal();
}

// ---------- search ----------

const fold = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
function searchResults(q) {
  const f = fold(q.trim());
  if (!f) return index.countries.slice(0, 8).map(c => ({c, why: c.cap}));
  const out = [];
  for (const c of index.countries) {
    const name = fold(c.n);
    let score = 0, why = c.cap;
    if (name.startsWith(f)) score = 4;
    else if (name.includes(f) || fold(c.c) === f) score = 3;
    else if (fold(c.cap).includes(f)) { score = 2; why = `Capital: ${c.cap}`; }
    else if (fold(c.hos).includes(f) || fold(c.hog).includes(f)) { score = 1; why = fold(c.hos).includes(f) ? c.hos : c.hog; }
    if (score) out.push({c, why, score});
  }
  return out.sort((a, b) => b.score - a.score || a.c.n.localeCompare(b.c.n)).slice(0, 10);
}
let sel = 0;
function drawSearch() {
  const list = $('search-results');
  const res = searchResults($('search-input').value);
  sel = Math.min(sel, Math.max(0, res.length - 1));
  list.replaceChildren(...res.map((r, i) => h('li', {
    role: 'option', id: `sr-${r.c.c}`, 'aria-selected': i === sel ? 'true' : 'false',
    onclick: () => { $('search').close(); open(r.c.c); },
  }, h('span', {class: 'r-name', text: r.c.n}), h('span', {class: 'r-sub', text: [r.why, r.c.l && r.why !== r.c.l ? r.c.l : null].filter(Boolean).join(' · ')}))));
  if (!res.length) list.append(h('li', {class: 'small', text: 'No match.'}));
  $('search-input').setAttribute('aria-activedescendant', res[sel] ? `sr-${res[sel].c.c}` : '');
  return res;
}
function openSearch() {
  closeMenu();
  const d = $('search');
  if (d.open) return;
  $('search-input').value = '';
  sel = 0;
  drawSearch();
  d.showModal();
  $('search-input').focus();
}

// ---------- menu, hint, keys ----------

function closeMenu() { $('menu').hidden = true; $('menu-button').setAttribute('aria-expanded', 'false'); }
function toggleMenu() {
  const m = $('menu');
  m.hidden = !m.hidden;
  $('menu-button').setAttribute('aria-expanded', String(!m.hidden));
  if (!m.hidden) m.querySelector('input:checked')?.focus();
}
function hint() {
  if (store.get('governments-hint')) return;
  store.set('governments-hint', '1');
  const el = $('hint');
  el.hidden = false;
  setTimeout(() => el.classList.add('fade'), reduced ? 9000 : 6000);
  setTimeout(() => { el.hidden = true; }, reduced ? 9100 : 7400);
}

document.addEventListener('keydown', e => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
  if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); openSearch(); return; }
  if (e.key === 'Escape') {
    if ($('search').open || $('compare').open) return; // dialogs close themselves
    if (!$('menu').hidden) { closeMenu(); $('menu-button').focus(); return; }
    if (current) close();
  }
});
$('search-input').addEventListener('input', () => { sel = 0; drawSearch(); });
$('search-input').addEventListener('keydown', e => {
  const res = searchResults($('search-input').value);
  if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(res.length - 1, sel + 1); drawSearch(); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); drawSearch(); }
  else if (e.key === 'Enter') { e.preventDefault(); if (res[sel]) { $('search').close(); open(res[sel].c.c); } }
});
$('menu-button').addEventListener('click', toggleMenu);
$('open-search').addEventListener('click', openSearch);
$('open-compare').addEventListener('click', openCompare);
$('compare-close').addEventListener('click', () => $('compare').close());
document.addEventListener('click', e => {
  if (!$('menu').hidden && !e.target.closest('#menu, #menu-button')) closeMenu();
});
$('tooltip').addEventListener('click', () => { if (tapped) open(tapped); });
window.addEventListener('hashchange', () => {
  const code = location.hash.slice(1).toUpperCase();
  if (byCode?.[code] && code !== current) open(code);
});

// ---------- the list ----------

function drawList() {
  const q = fold($('list-filter').value.trim());
  const bySoonest = $('sort-elections').checked;
  let rows = index.countries.filter(c => !q || [c.n, c.cap, c.hos, c.hog].some(v => fold(v).includes(q)));
  if (bySoonest) rows = rows.filter(c => c.e && daysUntil(c.e.d) >= 0).sort((a, b) => a.e.d.localeCompare(b.e.d));
  else rows = [...rows].sort((a, b) => a.n.localeCompare(b.n));
  const body = document.querySelector('#table tbody');
  body.replaceChildren(...rows.map(c => {
    const e = c.e && electionLine({date: c.e.d, kind: c.e.k === 's' ? 'scheduled' : 'due', label: c.e.t});
    return h('tr', {},
      h('td', {}, h('a', {href: '#' + c.c, text: c.n}), c.st ? h('span', {class: 'small', text: ' · disputed'}) : null),
      h('td', {text: SYSTEMS[c.s]?.label || ''}),
      h('td', {text: c.hos || '—'}),
      h('td', {text: c.hog === c.hos ? 'Same' : c.hog || '—'}),
      h('td', {}, e ? [`${e.date} · ${e.when}`, h('span', {class: 'e-kind', text: `${e.kind} · ${e.label}`})] : '—'));
  }));
  $('list-note').textContent = `${rows.length} of ${index.countries.length} countries and disputed places. Data updated ${fmtDate(index.meta.updated)}.`;
}
$('list-filter').addEventListener('input', drawList);
$('sort-elections').addEventListener('change', drawList);
document.querySelector('#table').addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  e.preventDefault();
  open(a.getAttribute('href').slice(1));
  $('main').scrollIntoView({behavior: reduced ? 'auto' : 'smooth'});
});

// ---------- start ----------

// Start the heavy downloads (Cesium, the shapes) at once, in parallel with
// the country data, instead of one after another.
const SHAPES = phone ? '/governments/countries-110m.json' : '/flight-path/countries-50m.json';
let early = Promise.all([
  import('./globe.js?v=2').then(async m => { await (await import('../aspen/viewer.js?v=10')).loadCesium(); return m; }),
  getJson(SHAPES),
]);
early.catch(() => {});

async function startGlobe() {
  $('error').hidden = true;
  $('status').hidden = false;
  $('status').textContent = 'Loading the globe…';
  try {
    const pending = early || Promise.all([import('./globe.js?v=2'), getJson(SHAPES)]);
    early = null; // a retry fetches afresh
    const [{createGlobe}, topology] = await pending;
    globe = await createGlobe($('cesium'), {
      topology, countries: index.countries, territories: index.territories, phone, reduced,
      onHover(code, x, y, featureName) {
        globe.hover(code);
        showTooltip(code, x, y, featureName);
      },
      onPick(code, x, y, pointerType, featureName) {
        if (!code) { tapped = null; $('tooltip').hidden = true; return; }
        if (pointerType === 'touch' && tapped !== code && current !== code) {
          // First tap: highlight and show the tooltip. Second tap opens.
          tapped = code;
          globe.hover(code);
          showTooltip(code, x, y, featureName, true);
          return;
        }
        open(code);
      },
    });
    globe.setColors(colorsFor(lens));
    $('status').textContent = 'Drawing the countries…';
    await Promise.race([globe.ready, new Promise(r => setTimeout(r, 15000))]);
    $('status').hidden = true;
    if (current) { globe.select(current); globe.flyTo(current, byCode[current].pt, (phone ? {offsetY: 0.45} : {offsetX: 0.18})); }
    hint();
  } catch (e) {
    console.error(e);
    globe?.destroy?.();
    globe = null;
    $('status').hidden = true;
    $('error-text').textContent = e.message || 'The 3D engine could not start.';
    $('error').hidden = false;
  }
}
$('retry').addEventListener('click', startGlobe);
$('cesium').addEventListener('globe-lost', () => {
  globe?.destroy();
  globe = null;
  $('error-text').textContent = 'The 3D graphics context was lost. Close other graphics-heavy tabs and try again.';
  $('error').hidden = false;
});

async function start() {
  try {
    index = await getJson(`${DATA}index.json?h=${Math.floor(Date.now() / 36e5)}`);
  } catch (e) {
    $('status').textContent = 'The data could not load. Check your connection and reload.';
    return;
  }
  byCode = Object.fromEntries(index.countries.map(c => [c.c, c]));
  $('updated').textContent = `Updated ${fmtDate(index.meta.updated)}`;
  $('lens-options').replaceChildren(...LENSES.map(l => h('label', {},
    h('input', {type: 'radio', name: 'lens', value: l.id, onchange: () => setLens(l.id)}), l.label)));
  setLens(store.get('governments-lens') || 'system');
  drawPins();
  drawList();
  const code = location.hash.slice(1).toUpperCase();
  if (byCode[code]) open(code, {fly: false, focus: false});
  startGlobe();
}
start();
