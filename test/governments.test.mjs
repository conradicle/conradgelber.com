import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {COUNTRIES, FEDERAL, STATUS, TERRITORIES} from '../scripts/governments/countries.mjs';
import {TEMPLATES, OVERRIDES, buildDiagram} from '../scripts/governments/diagrams.mjs';
import {FACTS} from '../scripts/governments/facts.mjs';
import {LENSES, SYSTEMS, OKABE_ITO} from '../governments/lenses.js';
import {seatPositions, sentence} from '../governments/panel.js';
import {onRequest} from '../functions/governments/_middleware.js';

const codes = COUNTRIES.map(r => r[0]);

test('every country has a unique code and Wikidata item and a known system type', () => {
  assert.equal(new Set(codes).size, codes.length);
  assert.equal(new Set(COUNTRIES.map(r => r[1])).size, codes.length);
  assert.ok(codes.length >= 195);
  for (const [code, q, , system] of COUNTRIES) {
    assert.match(code, /^[A-Z]{2}$/);
    assert.match(q, /^Q\d+$/);
    assert.ok(SYSTEMS[system], `${code}: ${system}`);
    assert.ok(TEMPLATES[system], `${code}: no template for ${system}`);
  }
});

test('the disputed places named in the brief are present with a status line', () => {
  for (const code of ['TW', 'XK', 'PS', 'EH', 'XS', 'XN']) {
    assert.ok(codes.includes(code), code);
    assert.ok(STATUS[code]?.length > 40, code);
  }
});

test('federal list and territories only name listed countries', () => {
  for (const c of FEDERAL) assert.ok(codes.includes(c), c);
  for (const c of Object.values(TERRITORIES)) assert.ok(codes.includes(c), c);
  for (const c of Object.keys(FACTS)) assert.ok(codes.includes(c), c);
});

test('Natural Earth names match the shapes the page draws', async () => {
  const topo = JSON.parse(await readFile(new URL('../flight-path/countries-50m.json', import.meta.url)));
  const names = new Set(topo.objects.countries.geometries.map(g => g.properties.name));
  // Microstates missing from 1:50m get point markers; everything else must match.
  const markerOnly = new Set(['TV']);
  for (const [code, , name, , ne] of COUNTRIES) if (!markerOnly.has(code)) assert.ok(names.has(ne || name), `${code}: ${ne || name}`);
  for (const t of Object.keys(TERRITORIES)) assert.ok(names.has(t), t);
});

test('the required overrides exist and every edge joins two nodes', () => {
  for (const code of ['IR', 'CN', 'CH', 'BA', 'AE', 'SM']) assert.ok(OVERRIDES[code], code);
  const ctx = {hosOffice: 'President of Testland', hogOffice: 'Prime Minister of Testland', legislature: 'Parliament', chambers: 2, court: 'Supreme Court', hosChosen: 'Direct popular vote'};
  const all = [...Object.values(OVERRIDES), ...Object.keys(TEMPLATES).map(k => TEMPLATES[k](ctx)), TEMPLATES.parl({...ctx, sameHead: true}), TEMPLATES.cmon({...ctx, realm: true})];
  for (const d of all) {
    const ids = new Set(d.nodes.map(n => n.id));
    assert.equal(ids.size, d.nodes.length);
    for (const e of d.edges) { assert.ok(ids.has(e.from), e.from); assert.ok(ids.has(e.to), e.to); }
  }
  const d = buildDiagram('FR', 'semi', ctx);
  assert.equal(d.simplified, true);
  assert.equal(d.nodes.find(n => n.id === 'hos').label, 'President');
  assert.equal(buildDiagram('CH', 'directorial', ctx).source, 'override');
});

test('a parliamentary template says so when it cannot tell how the president is chosen', () => {
  const d = TEMPLATES.parl({hosOffice: 'President of X', hogOffice: 'Prime Minister of X'});
  assert.equal(d.gaps.length, 1);
  const known = TEMPLATES.parl({hosOffice: 'President of X', hogOffice: 'Prime Minister of X', hosChosen: 'Elected by parliament'});
  assert.ok(known.edges.some(e => e.from === 'leg' && e.to === 'hos' && e.kind === 'elects'));
});

test('diagram edges read as sentences with the right verb', () => {
  const d = {nodes: [{id: 'v', label: 'Voters'}, {id: 'p', label: 'President'}, {id: 'l', label: 'Parliament'}, {id: 'm', label: 'Monarch'}, {id: 'r', label: 'Royal family'}],
    edges: []};
  assert.equal(sentence(d, {from: 'v', to: 'p', kind: 'elects'}), 'Voters elect the President.');
  assert.equal(sentence(d, {from: 'l', to: 'p', kind: 'removes', note: 'by impeachment'}), 'Parliament can remove the President, by impeachment.');
  assert.equal(sentence(d, {from: 'r', to: 'm', kind: 'inherits'}), 'The Monarch is hereditary.');
});

test('hemicycle places exactly one dot per seat, left to right', () => {
  for (const n of [1, 7, 60, 100, 577, 650, 2977]) {
    const {seats, dot} = seatPositions(n);
    assert.equal(seats.length, n, String(n));
    assert.ok(dot > 0);
    for (let i = 1; i < seats.length; i++) assert.ok(seats[i - 1].a >= seats[i].a);
  }
});

test('lenses use Okabe-Ito categories and give every colour a legend entry', () => {
  const palette = new Set(Object.values(OKABE_ITO));
  for (const s of Object.values(SYSTEMS)) assert.ok(palette.has(s.color), s.label);
  for (const l of LENSES) {
    const legend = l.legend();
    assert.ok(legend.length >= 2, l.id);
    for (const item of legend) assert.ok(item.label && item.color, l.id);
  }
  const sample = {s: 'parl', f: 1, ch: 2, ls: '2020-01-01', e: {d: '2099-01-01', k: 's'}};
  for (const l of LENSES) assert.ok(l.legend().some(i => i.color === l.color(sample)), l.id);
});

test('the page takes the Cesium policy, replacing the site CSP rather than adding one', async () => {
  const res = await onRequest({next: async () => new Response('x', {headers: {'Content-Security-Policy': "default-src 'none'"}})});
  const policy = res.headers.get('Content-Security-Policy');
  assert.equal(policy.match(/default-src/g).length, 1);
  assert.ok(policy.includes('https://cesium.com'));
});

test('built data, when present, keeps the promised shape', async () => {
  const url = new URL('../governments/data/index.json', import.meta.url);
  if (!existsSync(url)) return;
  const index = JSON.parse(await readFile(url));
  assert.ok(index.countries.length >= 190);
  for (const c of index.countries) {
    assert.ok(codes.includes(c.c));
    const file = new URL(`../governments/data/c/${c.c}.json`, import.meta.url);
    assert.ok(existsSync(file), c.c);
  }
  for (const code of ['US', 'GB', 'FR', 'DE']) {
    const c = JSON.parse(await readFile(new URL(`../governments/data/c/${code}.json`, import.meta.url)));
    for (const ch of c.legislature?.chambers || []) {
      if (ch.roster) assert.ok(ch.roster.members.length >= 0.9 * ch.seats && ch.roster.members.length <= ch.seats, `${code} roster`);
      if (ch.chart?.available) {
        const sum = ch.chart.parties.reduce((a, p) => a + p.seats, 0);
        assert.ok(sum >= 0.9 * ch.seats && sum <= ch.seats, `${code} seats`);
      }
    }
  }
});
