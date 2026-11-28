#!/usr/bin/env node
// Nightly data build for /governments/. Pulls from Wikidata (SPARQL) and the
// IPU Parline API and writes static JSON the page reads:
//
//   governments/data/index.json      every country, small: globe, tooltips, lenses, search
//   governments/data/c/XX.json       one per country, loaded on click
//   governments/data/changes.json    leader changes seen by past runs (newest first)
//   governments/data/run.json        what the last run did: counts, kept values, changes
//   governments/flags/XX.png         flags from Wikimedia Commons, fetched when they change
//
// The browser never calls Wikidata or the IPU. Guardrails:
//   - fewer than MIN_COUNTRIES countries with leader data: abort, write nothing
//   - a field that had a value and comes back empty keeps the old value and
//     is flagged (in run.json and on the country's page)
//   - party seats are shown only when the last election renewed the whole
//     chamber and the parties add up to 90-100% of its seats
//   - a member roster is kept only when it holds 90-100% of the official seats
//
// Usage: node scripts/governments/build.mjs [--no-rosters] [--no-flags]
// Needs Node 20+ (global fetch). See governments/README.md.

import {readFile, writeFile, mkdir, rm} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {COUNTRIES, FEDERAL, STATUS, NOTES, TERRITORIES} from './countries.mjs';
import {FACTS} from './facts.mjs';
import {buildDiagram} from './diagrams.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const OUT = ROOT + 'governments/data/';
const FLAGS = ROOT + 'governments/flags/';
const MIN_COUNTRIES = 190;
const TODAY = new Date().toISOString().slice(0, 10);
const ARGS = new Set(process.argv.slice(2));
// Wikimedia's User-Agent policy: say who we are and how to reach us.
const UA = 'conradgelber.com-governments/1.0 (https://conradgelber.com/governments/; https://github.com/conradicle/conradgelber.com/issues) Node.js';

const log = (...a) => console.log(...a);
const sleep = ms => new Promise(r => setTimeout(r, ms));

// ---------- HTTP ----------

async function request(url, init = {}, tries = 5) {
  let wait = 4000;
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, {...init, headers: {'User-Agent': UA, ...init.headers}, signal: AbortSignal.timeout(120000)});
      if (res.ok) return res;
      if (i >= tries || ![429, 500, 502, 503, 504].includes(res.status)) throw new Error(`${res.status} ${res.statusText} for ${url.slice(0, 120)}`);
      console.log(`    retry ${i}: ${res.status} ${url.slice(0, 60)}`);
      const after = Number(res.headers.get('retry-after'));
      await sleep(after ? after * 1000 : wait);
    } catch (e) {
      if (i >= tries || e.message?.match(/^\d{3} /)) throw e;
      await sleep(wait);
    }
    wait *= 2;
  }
}

async function sparql(query) {
  const res = await request('https://query.wikidata.org/sparql', {
    method: 'POST',
    headers: {'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/sparql-results+json'},
    body: new URLSearchParams({query}),
  });
  const text = await res.text();
  if (!text.startsWith('{')) throw new Error('Wikidata returned a non-JSON answer (often a timeout): ' + text.slice(0, 80));
  return JSON.parse(text).results.bindings;
}

const ipu = async path => (await request('https://api.data.ipu.org/v1/' + path, {headers: {Accept: 'application/json'}})).json();

const qid = uri => uri?.split('/').pop();
const val = (b, k) => b[k]?.value;
const values = ids => ids.map(q => 'wd:' + q).join(' ');
const chunk = (a, n) => Array.from({length: Math.ceil(a.length / n)}, (_, i) => a.slice(i * n, i * n + n));

async function sparqlChunks(ids, make, size = 40) {
  const out = [];
  for (const part of chunk([...new Set(ids)], size)) {
    out.push(...await sparql(make(values(part))));
    await sleep(500);
  }
  return out;
}

const LABEL = 'SERVICE wikibase:label { bd:serviceParam wikibase:language "en,mul". }';
const isQid = s => /^Q\d+$/.test(s || '');

// ---------- Wikidata ----------

async function wdLeaders(qids) {
  const rows = await sparqlChunks(qids, v => `
    SELECT ?c ?role ?person ?personLabel ?start ?rank ?died WHERE {
      VALUES ?c { ${v} }
      { ?c p:P35 ?st . ?st ps:P35 ?person ; wikibase:rank ?rank . BIND("hos" AS ?role) }
      UNION { ?c p:P6 ?st . ?st ps:P6 ?person ; wikibase:rank ?rank . BIND("hog" AS ?role) }
      FILTER NOT EXISTS { ?st pq:P582 ?end }
      OPTIONAL { ?st pq:P580 ?start }
      OPTIONAL { ?person wdt:P570 ?died }
      ${LABEL}
    }`);
  // Several open-ended statements can survive (old holders whose end date was
  // never entered). Preferred rank wins, then the latest start date. The dead
  // are dropped.
  const by = {};
  for (const b of rows) {
    if (val(b, 'died') || val(b, 'rank')?.endsWith('DeprecatedRank')) continue;
    const k = qid(val(b, 'c')) + ':' + val(b, 'role');
    (by[k] ??= []).push({qid: qid(val(b, 'person')), name: val(b, 'personLabel'), since: val(b, 'start')?.slice(0, 10) || null,
      preferred: val(b, 'rank')?.endsWith('PreferredRank')});
  }
  const pick = list => {
    const pref = list.filter(x => x.preferred);
    const pool = pref.length ? pref : list;
    return [...pool].sort((a, b) => (b.since || '').localeCompare(a.since || ''))[0];
  };
  const out = {};
  for (const [k, list] of Object.entries(by)) out[k] = pick(list);
  return out;
}

// The office's side of the record: people whose "position held" (P39) is the
// office, with no end date. A country's P35/P6 is sometimes left stale after
// a change while the new holder's own item is updated; the newer start wins.
async function wdOfficeHolders(offices) {
  if (!offices.length) return {};
  const rows = await sparqlChunks(offices, v => `
    SELECT ?office ?person ?personLabel ?start WHERE {
      VALUES ?office { ${v} }
      ?person p:P39 ?st . ?st ps:P39 ?office ; pq:P580 ?start ; wikibase:rank ?rank .
      FILTER(?rank != wikibase:DeprecatedRank)
      FILTER NOT EXISTS { ?st pq:P582 ?end }
      FILTER NOT EXISTS { ?person wdt:P570 ?died }
      ${LABEL}
    }`, 30);
  const out = {};
  for (const b of rows) {
    const o = qid(val(b, 'office')), since = val(b, 'start').slice(0, 10);
    if (since > TODAY) continue;
    if (!out[o] || since > out[o].since) out[o] = {qid: qid(val(b, 'person')), name: val(b, 'personLabel'), since};
  }
  return out;
}

async function wdParties(people) {
  if (!people.length) return {};
  const rows = await sparqlChunks(people, v => `
    SELECT ?person ?party ?partyLabel ?start ?rank WHERE {
      VALUES ?person { ${v} }
      ?person p:P102 ?ps . ?ps ps:P102 ?party ; wikibase:rank ?rank .
      FILTER(?rank != wikibase:DeprecatedRank)
      FILTER NOT EXISTS { ?ps pq:P582 ?end }
      OPTIONAL { ?ps pq:P580 ?start }
      ${LABEL}
    }`, 60);
  const by = {};
  for (const b of rows) (by[qid(val(b, 'person'))] ??= []).push({name: val(b, 'partyLabel'), start: val(b, 'start') || '', preferred: val(b, 'rank').endsWith('PreferredRank')});
  const out = {};
  for (const [p, list] of Object.entries(by)) {
    const pref = list.filter(x => x.preferred);
    if (pref.length === 1) { out[p] = pref[0].name; continue; }
    const dated = list.filter(x => x.start).sort((a, b) => b.start.localeCompare(a.start));
    if (dated.length) out[p] = dated[0].name;
    else {
      // Several undated memberships: often a stale one never closed. Drop
      // "independent", and if more than one is left, don't guess.
      const named = [...new Set(list.map(x => x.name))].filter(n => !/^independent/i.test(n));
      if (named.length === 1) out[p] = named[0];
    }
  }
  return out;
}

async function wdStructure(qids) {
  const rows = await sparqlChunks(qids, v => `
    SELECT ?c ?k ?v ?vLabel ?rank WHERE {
      VALUES ?c { ${v} }
      ${[['leg', 'P194'], ['court', 'P209'], ['hogOffice', 'P1313'], ['hosOffice', 'P1906'], ['flag', 'P41'], ['const', 'P92'], ['official', 'P1448']]
        .map(([k, p]) => `{ ?c p:${p} ?st . ?st ps:${p} ?v ; wikibase:rank ?rank . BIND("${k}" AS ?k) }`).join(' UNION ')}
      FILTER NOT EXISTS { ?st pq:P582 ?end }
      ${LABEL}
    }`);
  const out = {};
  for (const b of rows) {
    const c = qid(val(b, 'c')), k = val(b, 'k');
    if (k === 'official' && b.v['xml:lang'] !== 'en') continue;
    if (val(b, 'rank').endsWith('DeprecatedRank')) continue;
    const item = {id: qid(val(b, 'v')), label: val(b, 'vLabel') || val(b, 'v'), preferred: val(b, 'rank').endsWith('PreferredRank')};
    if (k === 'flag') item.label = decodeURIComponent(val(b, 'v').split('FilePath/').pop());
    ((out[c] ??= {})[k] ??= []).push(item);
  }
  for (const o of Object.values(out)) for (const k of Object.keys(o)) {
    const pref = o[k].filter(x => x.preferred);
    if (pref.length) o[k] = pref;
  }
  return out;
}

// Many countries lack P209 (top court) or P92 (constitution). Fall back on
// courts and constitutions that name the country as their jurisdiction.
async function wdLegalFallback(qids) {
  const rows = await sparqlChunks(qids, v => `
    SELECT ?kind ?c ?x ?xLabel ?date ?prec WHERE {
      VALUES ?c { ${v} }
      VALUES (?kind ?cls) { ("const" wd:Q7755) ("court" wd:Q190752) ("court" wd:Q32766) }
      ?x wdt:P1001 ?c ; wdt:P31 ?cls .
      FILTER NOT EXISTS { ?x wdt:P576 ?gone }
      OPTIONAL { ?x p:P571/psv:P571 [ wikibase:timeValue ?date ; wikibase:timePrecision ?prec ] }
      ${LABEL}
    }`, 50);
  const out = {};
  const thisYear = new Date().getUTCFullYear();
  for (const b of rows) {
    const c = qid(val(b, 'c')), k = val(b, 'kind');
    if (isQid(val(b, 'xLabel'))) continue;
    const year = parseInt(val(b, 'date'), 10);
    const item = {id: qid(val(b, 'x')), label: val(b, 'xLabel'), year: Number(val(b, 'prec')) >= 9 && year > 1000 && year <= thisYear ? year : null};
    const list = ((out[c] ??= {})[k] ??= []);
    if (!list.some(x => x.id === item.id)) list.push(item);
  }
  return out;
}

async function wdCapitals(qids) {
  const rows = await sparqlChunks(qids, v => `
    SELECT ?c ?cap ?capLabel ?coord ?rank WHERE {
      VALUES ?c { ${v} }
      ?c p:P36 ?st . ?st ps:P36 ?cap ; wikibase:rank ?rank .
      FILTER(?rank != wikibase:DeprecatedRank)
      FILTER NOT EXISTS { ?st pq:P582 ?end }
      OPTIONAL { ?cap wdt:P625 ?coord }
      ${LABEL}
    }`);
  const out = {};
  for (const b of rows) {
    const c = qid(val(b, 'c'));
    const m = val(b, 'coord')?.match(/Point\(([-\d.]+) ([-\d.]+)\)/);
    const row = {name: val(b, 'capLabel'), pt: m ? [+(+m[1]).toFixed(3), +(+m[2]).toFixed(3)] : null, preferred: val(b, 'rank').endsWith('PreferredRank')};
    const prev = out[c];
    if (!prev || (row.preferred && !prev.preferred) || (!prev.pt && row.pt && row.preferred === prev.preferred)) out[c] = row;
  }
  return out;
}

async function wdOffices(ids) {
  if (!ids.length) return {};
  const rows = await sparqlChunks(ids, v => `
    SELECT ?o ?amt ?unitLabel ?by ?byLabel WHERE {
      VALUES ?o { ${v} }
      OPTIONAL { ?o p:P2097/psv:P2097 [ wikibase:quantityAmount ?amt ; wikibase:quantityUnit ?unit ] }
      OPTIONAL { ?o wdt:P748 ?by }
      ${LABEL}
    }`, 60);
  const out = {};
  for (const b of rows) {
    const o = (out[qid(val(b, 'o'))] ??= {});
    const amt = Number(val(b, 'amt'));
    if (amt && !o.term) o.term = `${amt} ${val(b, 'unitLabel') || ''}`.trim().replace(/^1 years$/, '1 year');
    if (val(b, 'byLabel') && isQid(qid(val(b, 'by')))) (o.by ??= new Set()).add(val(b, 'byLabel'));
  }
  for (const o of Object.values(out)) if (o.by) o.by = [...o.by].slice(0, 2).join(' and ');
  return out;
}

async function wdConstitutionDates(ids) {
  if (!ids.length) return {};
  const rows = await sparqlChunks(ids, v => `
    SELECT ?k ?date ?prec WHERE {
      VALUES ?k { ${v} }
      { ?k p:P571/psv:P571 [ wikibase:timeValue ?date ; wikibase:timePrecision ?prec ] }
      UNION { ?k p:P577/psv:P577 [ wikibase:timeValue ?date ; wikibase:timePrecision ?prec ] }
      UNION { ?k p:P7588/psv:P7588 [ wikibase:timeValue ?date ; wikibase:timePrecision ?prec ] }
    }`, 60);
  const out = {};
  const thisYear = new Date().getUTCFullYear();
  for (const b of rows) {
    const year = parseInt(val(b, 'date'), 10);
    if (Number(val(b, 'prec')) < 9 || !(year > 1000 && year <= thisYear)) continue;
    const k = qid(val(b, 'k'));
    out[k] = Math.min(out[k] ?? Infinity, year);
  }
  return out;
}

async function wdChambers(qids) {
  const rows = await sparqlChunks(qids, v => `
    SELECT ?c ?body ?bodyLabel ?seats ?part ?partLabel ?pseats WHERE {
      VALUES ?c { ${v} }
      ?c wdt:P194 ?body .
      OPTIONAL { ?body wdt:P1342 ?seats }
      OPTIONAL { ?body wdt:P527 ?part . ?part wdt:P1342 ?pseats }
      ${LABEL}
    }`);
  const out = {};
  for (const b of rows) {
    const c = qid(val(b, 'c'));
    const o = (out[c] ??= {bodies: {}, parts: {}});
    o.bodies[qid(val(b, 'body'))] = {id: qid(val(b, 'body')), name: val(b, 'bodyLabel'), seats: Number(val(b, 'seats')) || null};
    if (val(b, 'part')) o.parts[qid(val(b, 'part'))] = {id: qid(val(b, 'part')), name: val(b, 'partLabel'), seats: Number(val(b, 'pseats')) || null, of: qid(val(b, 'body'))};
  }
  // A country's chambers: the seated parts of its legislature, or the
  // legislature itself when it has no seated parts (a single chamber).
  const result = {};
  for (const [c, o] of Object.entries(out)) {
    const list = [];
    for (const body of Object.values(o.bodies)) {
      const parts = Object.values(o.parts).filter(p => p.of === body.id && p.seats);
      const uniq = Object.values(Object.fromEntries(parts.map(p => [p.id, p])));
      if (uniq.length) list.push(...uniq);
      else if (body.seats) list.push(body);
    }
    result[c] = {bodies: Object.values(o.bodies), chambers: Object.values(Object.fromEntries(list.map(x => [x.id, x])))};
  }
  return result;
}

const NATIONAL = /(general|presidential|parliamentary|legislative|federal|senate|house of|chamber of|national assembly|congressional|national council|lok sabha|diet|bundestag|majlis|duma)/i;
const SUBNATIONAL = /(state (election|assembly|legislative|parliament)|local|municipal|regional|mayoral|council election|provincial|city|county|opinion polling|primar|by-election|gubernatorial|cantonal|prefectural|parish|district|referendum|autonomous|leadership election|party)/i;

async function wdUpcomingElections(qids) {
  // Starts from election types, not countries: filtering every item tagged
  // with a big country (P17) by date times out.
  const rows = await sparql(`
    SELECT ?c ?e ?label ?date ?prec ?jur WHERE {
      VALUES ?base { wd:Q858439 wd:Q1076105 wd:Q2618461 wd:Q106145581 wd:Q107394349 wd:Q112520701 wd:Q40231 }
      { ?e wdt:P31 ?base } UNION { ?cls wdt:P279 ?base . ?e wdt:P31 ?cls }
      ?e wdt:P585 ?d . FILTER(?d > NOW())
      ?e wdt:P17 ?c .
      OPTIONAL { ?e wdt:P1001 ?jur }
      ?e p:P585/psv:P585 [ wikibase:timeValue ?date ; wikibase:timePrecision ?prec ] .
      ?e rdfs:label ?label . FILTER(LANG(?label) = "en")
    }`);
  const wanted = new Set(qids);
  const out = {};
  for (const b of rows) {
    const c = qid(val(b, 'c')), label = val(b, 'label');
    if (!wanted.has(c)) continue;
    if (val(b, 'jur') && qid(val(b, 'jur')) !== c) continue;
    if (!NATIONAL.test(label) || SUBNATIONAL.test(label)) continue;
    const prec = Number(val(b, 'prec'));
    const date = val(b, 'date').slice(0, 10);
    // Day precision is a scheduled date. Month or year precision is only
    // "due by" the end of that month or year.
    const item = prec >= 11 ? {date, kind: 'scheduled'} : {date: endOf(date, prec), kind: 'due'};
    item.label = label.replace(/^\d{4}\s+/, '').replace(/^next\s+/i, '');
    item.label = item.label[0].toUpperCase() + item.label.slice(1);
    item.source = 'Wikidata';
    item.url = val(b, 'e');
    if (!(out[c] ??= []).some(x => x.url === item.url)) out[c].push(item);
  }
  return out;
}

function endOf(date, prec) {
  const [y, m] = date.split('-').map(Number);
  if (prec === 10) return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
  return `${y}-12-31`;
}

// Rosters: the members currently holding a chamber's member position.
// Wikidata models this two ways: one position with a "parliamentary term"
// qualifier (P2937) per statement, or one position item per term (a subclass
// carrying P2937 itself). Both are tried; the result is kept only when it
// holds 90-100% of the official seats.
async function wdRosters(chambers) {
  const ids = chambers.map(c => c.id);
  if (!ids.length) return {};
  const posRows = await sparqlChunks(ids, v => `
    SELECT ?chamber ?pos ?label WHERE {
      VALUES ?chamber { ${v} }
      { ?pos wdt:P361 ?chamber } UNION { ?chamber wdt:P527 ?pos }
      ?pos wdt:P31 wd:Q4164871 .
      ?pos rdfs:label ?label . FILTER(LANG(?label) = "en")
    }`, 50);
  const MEMBER = /(member|deputy|deputies|senator|representative|councillor|councilor|\bmp\b|legislator|delegate to)/i;
  const NOT_MEMBER = /(speaker|president|leader|chief|clerk|dean|chair|secretary|whip|commissioner|serjeant|librar|staff|vice|deputy speaker|delegate of|resident commissioner)/i;
  const positions = {};
  for (const b of posRows) {
    const label = val(b, 'label');
    if (!MEMBER.test(label) || NOT_MEMBER.test(label)) continue;
    (positions[qid(val(b, 'chamber'))] ??= new Set()).add(qid(val(b, 'pos')));
  }
  const allPos = [...new Set(Object.values(positions).flatMap(s => [...s]))];
  if (!allPos.length) return {};
  const subRows = await sparqlChunks(allPos, v => `
    SELECT ?parent ?sub ?ts WHERE {
      VALUES ?parent { ${v} }
      ?sub wdt:P279 ?parent ; wdt:P2937 ?term .
      ?term wdt:P580 ?ts .
    }`, 50);
  const latestSub = {};
  for (const b of subRows) {
    const p = qid(val(b, 'parent')), ts = val(b, 'ts');
    if (!latestSub[p] || ts > latestSub[p].ts) latestSub[p] = {id: qid(val(b, 'sub')), ts};
  }
  const result = {};
  const todo = chambers.filter(ch => positions[ch.id]?.size && ch.seats);
  log(`  ${todo.length} chambers have a member position to check`);
  let done = 0;
  for (const ch of todo) {
    if (++done % 20 === 0) log(`  rosters: ${done}/${todo.length}`);
    const cand = [...(positions[ch.id] || [])];
    if (!cand.length || !ch.seats) continue;
    const query = [...cand, ...cand.map(p => latestSub[p]?.id).filter(Boolean)];
    let rows;
    try {
      rows = await sparql(`
        SELECT ?pos ?person ?personLabel ?term ?termStart ?groupLabel WHERE {
          VALUES ?pos { ${values(query)} }
          ?person p:P39 ?st . ?st ps:P39 ?pos .
          FILTER NOT EXISTS { ?st pq:P582 ?end }
          FILTER NOT EXISTS { ?person wdt:P570 ?died }
          OPTIONAL { ?st pq:P2937 ?term . OPTIONAL { ?term wdt:P580 ?termStart } }
          OPTIONAL { ?st pq:P4100 ?group }
          ${LABEL}
        }`);
    } catch (e) {
      log(`  roster query failed for ${ch.name}: ${e.message}`);
      continue;
    }
    await sleep(500);
    const byPos = {};
    for (const b of rows) (byPos[qid(val(b, 'pos'))] ??= []).push(b);
    const sets = [];
    for (const p of cand) {
      const own = byPos[p] || [];
      const termed = own.filter(b => val(b, 'termStart'));
      if (termed.length) {
        const latest = termed.reduce((m, b) => val(b, 'termStart') > m ? val(b, 'termStart') : m, '');
        sets.push({rows: own.filter(b => val(b, 'termStart') === latest), how: 'term qualifier'});
      }
      const sub = latestSub[p];
      if (sub && byPos[sub.id]) sets.push({rows: byPos[sub.id], how: 'per-term position'});
    }
    let best = null;
    for (const s of sets) {
      const people = {};
      for (const b of s.rows) {
        const id = qid(val(b, 'person'));
        people[id] ??= {n: val(b, 'personLabel'), p: val(b, 'groupLabel') || null, q: id};
      }
      const list = Object.values(people).filter(x => !isQid(x.n));
      const n = list.length;
      if (n >= 0.9 * ch.seats && n <= ch.seats && (!best || n > best.list.length)) best = {list, how: s.how};
    }
    result[ch.id] = best
      ? {members: best.list.sort((a, b) => a.n.localeCompare(b.n)), how: best.how}
      : null;
  }
  return result;
}

// ---------- IPU Parline ----------

// IPU values are either one {value} or a dated list of them. The current one
// is the entry with no end date, else the latest.
function current(field) {
  if (!field) return null;
  if (!Array.isArray(field)) return field.missing_reason ? null : field.value ?? null;
  const open = field.filter(f => !f.date_to && !f.missing_reason);
  const pool = open.length ? open : field.filter(f => !f.missing_reason);
  if (!pool.length) return null;
  return pool.sort((a, b) => (b.date_from || '').localeCompare(a.date_from || ''))[0].value ?? null;
}
const en = v => (v && typeof v === 'object' ? v.en : v) || null;
const firstUrl = v => (Array.isArray(v) ? v.find(x => x?.url)?.url : null) || null;

async function ipuAll(resource, size) {
  const first = await ipu(`${resource}?page[size]=${size}&page[number]=1`);
  const data = [...first.data];
  const pages = Math.ceil(first.meta.total / size);
  for (let p = 2; p <= pages; p++) {
    data.push(...(await ipu(`${resource}?page[size]=${size}&page[number]=${p}`)).data);
    await sleep(300);
  }
  return data;
}

async function ipuData() {
  log('IPU: parliaments');
  const parliaments = {};
  for (const d of await ipuAll('parliaments', 100)) {
    const a = d.attributes;
    parliaments[d.id] = {
      name: en(current(a.parliament_name)),
      structure: current(a.structure_of_parliament)?.term || null,
      chambers: (current(a.chambers_states) || []).filter(x => !x.is_hidden).map(x => ({code: x.chamber_code, suspended: !!x.is_suspended})),
    };
  }
  log('IPU: chambers');
  const chambers = {};
  for (const d of await ipuAll('chambers', 50)) {
    const a = d.attributes;
    if (current(a.is_abolished_chamber)) continue;
    chambers[d.id] = {
      code: d.id,
      parliament: current(a.parliament),
      name: en(current(a.chamber_name)),
      localName: en(current(a.chamber_name_local)),
      status: current(a.struct_parl_status)?.term || null,
      seats: current(a.statutory_members_number),
      current: current(a.current_members_number),
      term: current(a.parliamentary_term),
      website: firstUrl(current(a.parliamentary_website_url)),
      membersUrl: firstUrl(current(a.members_list_url)),
      suspended: !!current(a.is_suspended_chamber),
    };
  }
  log('IPU: parties');
  const parties = {};
  for (const d of await ipuAll('political_parties', 1000)) {
    const a = d.attributes || d;
    const code = a.political_party_code || d.id;
    if (code) parties[code] = en(a.party_name);
  }
  log('IPU: election list');
  const latest = {};
  for (const d of await ipuAll('elections', 1000)) {
    const m = d.id.match(/^(.+)-E(\d{4})(\d{2})(\d{2})/);
    if (!m) continue;
    const date = `${m[2]}-${m[3]}-${m[4]}`;
    if (date > TODAY) continue;
    if (!latest[m[1]] || date > latest[m[1]].date) latest[m[1]] = {id: d.id, date};
  }
  log(`IPU: ${Object.keys(latest).length} latest elections`);
  const elections = {};
  const queue = Object.entries(latest).filter(([code]) => chambers[code]);
  await Promise.all(Array.from({length: 4}, async () => {
    while (queue.length) {
      const [code, {id}] = queue.shift();
      try {
        const a = (await ipu('elections/' + encodeURIComponent(id))).data.attributes;
        elections[code] = {
          id,
          title: en(a.election_title?.value),
          date: a.election_date?.value?.from?.slice(0, 10) || null,
          dateTo: a.election_date?.value?.to?.slice(0, 10) || null,
          next: a.expect_date_next_election?.value?.slice(0, 10) || null,
          scope: a.scope_of_elections?.value?.term || null,
          atStake: a.number_of_seats_at_stake?.value ?? null,
          seats: (a.seats_per_parties?.value || []).filter(s => s.party && Number.isFinite(s.total_number_of_seats))
            .map(s => ({code: s.party, seats: s.total_number_of_seats})),
        };
      } catch (e) {
        log(`  IPU election ${id}: ${e.message}`);
      }
      await sleep(200);
    }
  }));
  return {parliaments, chambers, parties, elections};
}

// ---------- assembling ----------

const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/\(.*?\)/g, ' ').replace(/[^a-z0-9 ]/g, ' ').replace(/\b(the|party|of|and)\b/g, ' ').replace(/\s+/g, ' ').trim();
const acronym = s => (s || '').match(/\(([A-Z][A-Za-z-]{1,8})\)/)?.[1]?.toLowerCase();

function partyMatches(ipuName, wdName) {
  if (!ipuName || !wdName) return false;
  const a = norm(ipuName), b = norm(wdName);
  if (!a || !b) return false;
  if (a === b || (b.length > 5 && a.includes(b)) || (a.length > 5 && b.includes(a))) return true;
  const ac = acronym(ipuName);
  return !!ac && ac.length > 1 && norm(wdName).split(' ').map(w => w[0]).join('') === ac;
}

function prettyParty(code) {
  return code.replace(/^[a-z]{2}-/, '').replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/^./, c => c.toUpperCase());
}

function seatChart(ch, election, partyNames, govParty, facts) {
  if (!election || !election.seats.length) return {available: false, reason: 'No party breakdown in the IPU data.'};
  if (election.scope && election.scope !== 'full_renewal') return {available: false, reason: 'The last election renewed only part of this chamber, so its result is not a breakdown of the whole chamber.'};
  const total = ch.seats || election.atStake;
  const sum = election.seats.reduce((s, p) => s + p.seats, 0);
  if (!total || sum < 0.9 * total || sum > total) return {available: false, reason: 'The party figures do not add up to the chamber’s seats.'};
  const patterns = facts?.coalition?.map(p => new RegExp(p, 'i'));
  let marked = 'none';
  const parties = election.seats.map(p => {
    const name = partyNames[p.code] || prettyParty(p.code);
    let gov = false;
    if (patterns) { gov = patterns.some(r => r.test(name)); if (gov) marked = 'coalition'; }
    else if (facts?.govParty ? new RegExp(facts.govParty, 'i').test(name) : govParty && partyMatches(name, govParty)) { gov = true; marked = 'party'; }
    return {name, seats: p.seats, gov};
  }).sort((a, b) => (b.gov - a.gov) || (b.seats - a.seats));
  return {available: true, parties, unassigned: total - sum, marked, asOf: election.date};
}

function topCourt(items) {
  if (!items?.length) return null;
  const score = s => /constitutional/i.test(s) ? 3 : /supreme|high court|federal court/i.test(s) ? 2 : /court|tribunal/i.test(s) ? 1 : 0;
  const best = [...items].filter(x => score(x.label) > 0).sort((a, b) => score(b.label) - score(a.label));
  return (best[0] || items[0]).label;
}

function pickConstitution(items) {
  if (!items?.length) return null;
  const good = items.filter(x => /constitution|basic law|fundamental law/i.test(x.label) && !/provisional|additional|amendment/i.test(x.label));
  return (good[0] || items[0]);
}

const LEADER_ROLE = {presidential: 'hos', semi: 'hos', parl: 'hog', cmon: 'hog', amon: 'hos', oneparty: 'hos', military: 'hos', directorial: 'hos', theocratic: 'hos'};
const SYSTEM_LABEL = {
  presidential: 'Presidential republic', semi: 'Semi-presidential republic', parl: 'Parliamentary republic',
  cmon: 'Constitutional monarchy', amon: 'Absolute monarchy', oneparty: 'One-party state',
  military: 'Military government', directorial: 'Directorial republic', theocratic: 'Theocratic state',
};
const SYSTEM_LINE = {
  presidential: 'An elected president leads both the state and the government.',
  semi: 'An elected president shares power with a prime minister answerable to parliament.',
  parl: 'The government answers to parliament; the head of state has a mostly ceremonial role.',
  cmon: 'A hereditary monarch reigns; an elected parliament and its government rule.',
  amon: 'The monarch holds executive, legislative and judicial power.',
  oneparty: 'One party leads the state; other parties are banned or subordinate.',
  military: 'The armed forces took power and lead a transitional government.',
  directorial: 'A council, not one person, is the head of state and government.',
  theocratic: 'Religious authority holds supreme power.',
};

async function readJson(p, fallback) {
  try { return JSON.parse(await readFile(p, 'utf8')); } catch { return fallback; }
}

async function downloadFlags(flagNames, manifest) {
  await mkdir(FLAGS, {recursive: true});
  let n = 0;
  for (const [code, file] of Object.entries(flagNames)) {
    if (!file) continue;
    if (manifest[code] === file && existsSync(FLAGS + code + '.png')) continue;
    try {
      const res = await request(`https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=120`, {redirect: 'follow'}, 3);
      if (!res.headers.get('content-type')?.startsWith('image/png')) throw new Error('not a PNG');
      await writeFile(FLAGS + code + '.png', Buffer.from(await res.arrayBuffer()));
      manifest[code] = file;
      n++;
    } catch (e) {
      log(`  flag ${code}: ${e.message}`);
    }
    await sleep(400);
  }
  return n;
}

// Fields kept from the last run when they come back empty, and flagged.
const KEEP = ['hos', 'hog', 'capital', 'official', 'court', 'constitution', 'legislature', 'flag', 'hosOffice', 'hogOffice'];

async function main() {
  const t0 = Date.now();
  const qids = COUNTRIES.map(r => r[1]);
  const byQid = Object.fromEntries(COUNTRIES.map(r => [r[1], r]));

  log('Wikidata: leaders');
  const leaders = await wdLeaders(qids);
  const returned = new Set(Object.keys(leaders).map(k => k.split(':')[0]));
  log(`  ${returned.size} countries with leader data`);
  if (returned.size < MIN_COUNTRIES) {
    console.error(`Abort: only ${returned.size} countries came back from Wikidata (minimum ${MIN_COUNTRIES}). Nothing written.`);
    process.exit(1);
  }
  log('Wikidata: structure, office holders, parties, capitals, chambers, elections');
  const step = async (label, fn) => { const t = Date.now(); const r = await fn(); log(`  ${label}: ${((Date.now() - t) / 1000).toFixed(1)} s`); return r; };
  const structure = await step('structure', () => wdStructure(qids));
  const officeIds0 = [...new Set(Object.values(structure).flatMap(s => [...(s.hosOffice || []), ...(s.hogOffice || [])].map(x => x.id)).filter(isQid))];
  const holders = await step('office holders', () => wdOfficeHolders(officeIds0));
  const people = [...new Set([...Object.values(leaders), ...Object.values(holders)].map(l => l.qid).filter(isQid))];
  const parties = await step('parties', () => wdParties(people));
  const capitals = await step('capitals', () => wdCapitals(qids));
  const wdCh = await step('chambers', () => wdChambers(qids));
  const upcoming = await step('elections', () => wdUpcomingElections(qids));
  const legal = await step('courts and constitutions', () => wdLegalFallback(qids));
  const officeIds = [...new Set(Object.values(structure).flatMap(s => [...(s.hosOffice || []), ...(s.hogOffice || [])].map(x => x.id)).filter(isQid))];
  const offices = await wdOffices(officeIds);
  const constIds = [...new Set(Object.values(structure).map(s => pickConstitution(s.const)?.id).filter(isQid))];
  const constYears = await wdConstitutionDates(constIds);

  const I = await ipuData();

  const prevIndex = await readJson(OUT + 'index.json', {countries: []});
  const prevByCode = Object.fromEntries(prevIndex.countries.map(c => [c.c, c]));
  const changes = await readJson(OUT + 'changes.json', []);
  const manifest = await readJson(FLAGS + 'manifest.json', {});
  const flagged = [];
  const replaced = [];
  // Collective or shared offices, where "the latest holder" is not the head.
  // Also co-presidencies (NI) and rival governments (LY), where the newest
  // holder of an office may be a co-holder or a rival claimant.
  const COLLECTIVE = new Set(['CH', 'SM', 'BA', 'AD', 'NI', 'LY']);
  const runChanges = [];

  // Pair each Wikidata chamber with its IPU chamber by seat count, so the
  // roster check uses the IPU's statutory seats where it has them.
  const rosterTargets = [];
  const plan = {};
  for (const [code, q] of COUNTRIES.map(r => [r[0], r[1]])) {
    const ipuChambers = (I.parliaments[code]?.chambers || []).map(x => I.chambers[x.code]).filter(Boolean);
    const wd = wdCh[q]?.chambers || [];
    const pairs = ipuChambers.map(ic => {
      const m = wd.filter(w => w.seats && ic.seats && Math.abs(w.seats - ic.seats) <= Math.max(3, ic.seats * 0.1))
        .sort((a, b) => Math.abs(a.seats - ic.seats) - Math.abs(b.seats - ic.seats))[0];
      return {ipu: ic, wd: m || null};
    });
    plan[code] = {pairs, wdOnly: ipuChambers.length ? [] : wd};
    for (const p of pairs) if (p.wd) rosterTargets.push({id: p.wd.id, name: p.ipu.name, seats: p.ipu.seats});
    if (!ipuChambers.length) for (const w of wd) rosterTargets.push({id: w.id, name: w.name, seats: w.seats});
  }
  let rosters = {};
  if (!ARGS.has('--no-rosters')) {
    log(`Wikidata: rosters for ${rosterTargets.length} chambers`);
    rosters = await wdRosters(rosterTargets);
  }

  await mkdir(OUT + 'c', {recursive: true});
  const index = [];
  const flagNames = {};
  const counts = {countries: 0, hos: 0, hog: 0, party: 0, capital: 0, court: 0, constitution: 0, legislature: 0, seats: 0, partyBreakdown: 0, nextElection: 0, roster: 0, flag: 0, howChosen: 0};
  const rosterList = [];

  for (const [code, q, name, system, neName] of COUNTRIES) {
    const prevFile = await readJson(`${OUT}c/${code}.json`, null);
    const s = structure[q] || {};
    const facts = FACTS[code] || {};
    const hosOffice = s.hosOffice?.[0]?.label || null;
    const hogOffice = s.hogOffice?.[0]?.label || null;
    const officeInfo = id => offices[id] || {};
    const person = (role, officeLabel, officeId) => {
      let l = leaders[`${q}:${role}`];
      const alt = holders[officeId];
      // Without a start date on the country's statement, only a recent holder
      // (three years) can replace it: old holders often lack an end date too.
      const recent = alt && alt.since >= new Date(Date.now() - 3 * 365.25 * 864e5).toISOString().slice(0, 10);
      if (alt && !COLLECTIVE.has(code) && !isQid(alt.name) && (!l || (l.qid !== alt.qid && (l.since ? alt.since > l.since : recent)))) {
        replaced.push(`${code} ${role}: ${l?.name || '(none)'} -> ${alt.name} (office holder since ${alt.since})`);
        l = alt;
      }
      if (!l) return null;
      const f = facts[role] || {};
      const o = officeInfo(officeId);
      const chosen = f.chosen || (o.by ? `Appointed by the ${o.by.replace(/^the /i, '')}` : null);
      return {
        name: isQid(l.name) ? null : l.name, qid: l.qid, since: l.since,
        office: officeLabel, party: parties[l.qid] || null,
        chosen, term: f.term || o.term || null, limits: f.limits || null,
        curated: !!facts[role],
      };
    };
    let hos = person('hos', hosOffice, s.hosOffice?.[0]?.id);
    let hog = person('hog', hogOffice, s.hogOffice?.[0]?.id);
    // A presidential system with no separate head of government in the data
    // (Syria has no prime minister) has one head.
    const sameHead = !!(hos && hog && hos.qid === hog.qid) || (system === 'presidential' && hos && !hog);
    const capital = capitals[q] || null;
    const constItem = pickConstitution(s.const);
    const fbConst = legal[q]?.const?.filter(x => /constitution|basic law|fundamental law/i.test(x.label) && !/provisional|amendment|interim/i.test(x.label))
      .sort((a, b) => (b.year || 0) - (a.year || 0))[0];
    const constitution = facts.constitution || (constItem ? {name: constItem.label, year: constYears[constItem.id] ?? null}
      : fbConst ? {name: fbConst.label, year: fbConst.year} : null);
    const court = facts.court || topCourt(s.court) || topCourt(legal[q]?.court);
    const official = s.official?.[0]?.label || null;
    const flagFile = s.flag?.find(f => /^flag of/i.test(f.label))?.label || s.flag?.[0]?.label || null;
    if (flagFile) flagNames[code] = flagFile;

    // Legislature
    const pl = plan[code];
    const ipuParl = I.parliaments[code];
    const leaderRole = LEADER_ROLE[system];
    const govPerson = (leaderRole === 'hog' ? hog : hos) || hog || hos;
    const chambers = [];
    for (const {ipu: ic, wd} of pl.pairs) {
      const el = I.elections[ic.code];
      const chart = seatChart(ic, el, I.parties, govPerson?.party, facts);
      let r = wd ? rosters[wd.id] : undefined;
      // --no-rosters: carry over last run's roster for the same chamber.
      const prevRoster = prevFile?.legislature?.chambers?.find(x => x.ipu === ic.code)?.roster;
      if (ARGS.has('--no-rosters') && prevRoster) r = {members: prevRoster.members, how: prevRoster.how};
      chambers.push({
        name: ic.name, localName: ic.localName && ic.localName !== ic.name ? ic.localName : null,
        status: ic.status, seats: ic.seats, current: ic.current, term: ic.term, suspended: ic.suspended,
        website: ic.website, membersUrl: ic.membersUrl,
        lastElection: el ? {date: el.date, dateTo: el.dateTo, title: el.title} : null,
        nextElection: el?.next && el.next > TODAY ? {date: el.next, kind: 'due'} : null,
        chart,
        roster: r ? {members: r.members, source: 'Wikidata', how: r.how} : null,
        rosterNote: r ? null : 'The open data does not yet list at least 90% of this chamber’s members.',
        ipu: ic.code,
      });
      if (r) rosterList.push(`${code} ${ic.name} (${r.members.length}/${ic.seats})`);
    }
    for (const w of pl.wdOnly) {
      const r = rosters[w.id];
      chambers.push({
        name: w.name, seats: w.seats, chart: {available: false, reason: 'No party breakdown from the IPU for this legislature.'},
        roster: r ? {members: r.members, source: 'Wikidata', how: r.how} : null,
        rosterNote: r ? null : 'The open data does not yet list at least 90% of this chamber’s members.',
        wikidata: w.id,
      });
      if (r) rosterList.push(`${code} ${w.name} (${r.members.length}/${w.seats})`);
    }
    const legName = ipuParl?.name || (wdCh[q]?.bodies?.length === 1 ? wdCh[q].bodies[0].name : null) || null;
    let legislature = chambers.length || legName ? {
      name: legName,
      structure: ipuParl?.structure || (chambers.length === 2 ? 'bicameral' : chambers.length === 1 ? 'unicameral' : null),
      chambers,
    } : null;

    // Next election: the earliest of Wikidata's national elections and the
    // IPU's expected dates. Ties go to a scheduled date.
    const cands = [...(upcoming[q] || [])];
    for (const ch of chambers) if (ch.nextElection) cands.push({...ch.nextElection, label: `${ch.name} election`, source: 'IPU Parline'});
    cands.sort((a, b) => a.date.localeCompare(b.date) || (a.kind === 'scheduled' ? -1 : 1));
    const nextElection = cands[0] || null;

    const diagram = buildDiagram(code, system, {
      hosOffice, hogOffice, sameHead, legislature: legName, chambers: chambers.length,
      court, hosChosen: hos?.chosen, party: hos?.party || hog?.party,
      realm: system === 'cmon' && code !== 'GB' && /charles iii/i.test(hos?.name || ''),
    });

    const country = {
      code, name, official, system, systemLabel: SYSTEM_LABEL[system], systemLine: SYSTEM_LINE[system],
      note: NOTES[code] || null, status: STATUS[code] || null,
      flag: flagFile ? `${code}.png` : null, flagSource: flagFile ? `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(flagFile.replace(/ /g, '_'))}` : null,
      capital: capital?.name || null,
      hos, hog: sameHead ? null : hog, sameHead, hosOffice, hogOffice,
      legislature, court, constitution, federal: FEDERAL.has(code),
      nextElection, diagram,
      sources: [
        {label: 'Wikidata', url: `https://www.wikidata.org/wiki/${q}`},
        ...(ipuParl ? [{label: 'IPU Parline', url: `https://data.ipu.org/parliament/${code}/`}] : []),
        ...chambers.filter(c => c.website).map(c => ({label: c.name, url: c.website})),
        ...(facts.checked ? [{label: `Checked by hand, ${facts.checked.date}`, url: facts.checked.url}] : []),
      ],
      updated: TODAY,
      stale: [],
    };

    // Guardrail: keep last run's value for a field that went empty.
    if (prevFile) {
      for (const k of KEEP) {
        const now = country[k];
        const before = prevFile[k];
        const empty = now == null || (k === 'legislature' && !now.chambers?.length && before?.chambers?.length);
        if (empty && before != null && !(k === 'hog' && country.sameHead)) {
          country[k] = before;
          const since = prevFile.staleSince?.[k] || prevFile.updated;
          country.stale.push({field: k, since});
          flagged.push(`${code}.${k} (kept from ${since})`);
        }
      }
      country.staleSince = Object.fromEntries(country.stale.map(x => [x.field, x.since]));
      if (country.flag == null && prevFile.flag) country.flag = prevFile.flag;
    }
    hos = country.hos; hog = country.hog;

    // Leader changes since the last run.
    const prev = prevByCode[code];
    if (prev) {
      for (const role of ['hos', 'hog']) {
        const before = prev[role], after = country[role]?.name || (role === 'hog' && country.sameHead ? country.hos?.name : null);
        if (before && after && before !== after) {
          const entry = {date: TODAY, code, country: name, role: role === 'hos' ? 'Head of state' : 'Head of government', from: before, to: after};
          runChanges.push(entry);
        }
      }
    }

    const leader = (leaderRole === 'hog' ? (country.hog || country.hos) : country.hos) || country.hog;
    const leaderOffice = leader === country.hog ? hogOffice : hosOffice;
    const marker = capital?.pt || prevByCode[code]?.pt || null;
    index.push({
      c: code, n: name, s: system,
      l: leader?.name || null, lt: leaderOffice ? leaderOffice.replace(/\s+of\s+(the\s+)?.*$/i, '') : null, ls: leader?.since || null,
      hos: country.hos?.name || null, hog: country.sameHead ? country.hos?.name || null : country.hog?.name || null,
      cap: country.capital, f: country.federal ? 1 : 0,
      ch: country.legislature?.chambers?.length || null,
      e: nextElection ? {d: nextElection.date, k: nextElection.kind === 'scheduled' ? 's' : 'd', t: nextElection.label} : null,
      pt: marker, ne: neName || name, st: STATUS[code] ? 1 : 0,
    });

    counts.countries++;
    if (country.hos?.name) counts.hos++;
    if (country.hog?.name || country.sameHead) counts.hog++;
    if ((leader?.party)) counts.party++;
    if (country.capital) counts.capital++;
    if (country.court) counts.court++;
    if (country.constitution?.year || country.constitution?.name) counts.constitution++;
    if (country.legislature?.chambers?.length) counts.legislature++;
    if (country.legislature?.chambers?.some(c => c.seats)) counts.seats++;
    if (country.legislature?.chambers?.some(c => c.chart?.available)) counts.partyBreakdown++;
    if (nextElection) counts.nextElection++;
    if (country.legislature?.chambers?.some(c => c.roster)) counts.roster++;
    if (country.hos?.chosen || country.hog?.chosen) counts.howChosen++;
    // "Last updated" is the day the country's data last changed, so quiet
    // nights don't rewrite every file.
    const same = (a, b) => JSON.stringify({...a, updated: 0}) === JSON.stringify({...b, updated: 0});
    if (prevFile && same(country, prevFile)) country.updated = prevFile.updated;
    await writeFile(`${OUT}c/${code}.json`, JSON.stringify(country));
  }

  if (!ARGS.has('--no-flags')) {
    log('Commons: flags');
    const n = await downloadFlags(flagNames, manifest);
    log(`  ${n} flags downloaded`);
    await writeFile(FLAGS + 'manifest.json', JSON.stringify(manifest, null, 1));
  }
  counts.flag = Object.keys(manifest).length;

  // Territories: drawn on the map, clicking opens the sovereign country.
  const meta = {
    updated: TODAY, generated: new Date().toISOString(),
    sources: [
      {label: 'Wikidata', url: 'https://www.wikidata.org/', licence: 'CC0'},
      {label: 'IPU Parline', url: 'https://data.ipu.org/', licence: 'CC BY-NC-SA 4.0'},
      {label: 'Natural Earth', url: 'https://www.naturalearthdata.com/', licence: 'Public domain'},
    ],
    counts,
  };
  await writeFile(OUT + 'index.json', JSON.stringify({meta, territories: TERRITORIES, countries: index}));
  const allChanges = [...runChanges, ...changes].slice(0, 300);
  await writeFile(OUT + 'changes.json', JSON.stringify(allChanges, null, 1));
  await writeFile(OUT + 'run.json', JSON.stringify({date: TODAY, seconds: Math.round((Date.now() - t0) / 1000), counts, kept: flagged, changes: runChanges, rosters: rosterList, fromOfficeHolder: replaced}, null, 1));

  // Remove files for countries no longer listed.
  const keep = new Set(COUNTRIES.map(r => r[0]));
  for (const c of prevIndex.countries) if (!keep.has(c.c)) await rm(`${OUT}c/${c.c}.json`, {force: true});

  log(`\nDone in ${Math.round((Date.now() - t0) / 1000)} s.`);
  log('Counts:', JSON.stringify(counts));
  log(`Leader changes this run: ${runChanges.length}`);
  for (const c of runChanges) log(`  ${c.country}: ${c.role} ${c.from} -> ${c.to}`);
  log(`Kept from last run (empty this time): ${flagged.length}`);
  for (const f of flagged) log('  ' + f);
  log(`Rosters: ${rosterList.join(', ') || 'none'}`);
  log(`Leaders taken from the office's holder (country item older): ${replaced.length}`);
  for (const r of replaced) log('  ' + r);
}

main().catch(e => { console.error(e); process.exit(1); });
