// Chancellery, the game page. This file only shows what the server sends
// and sends back which seal was pressed. The rules, the dice, the objectives
// and the history all live on the server (functions/_lib/chancellery/), so
// nothing here can be read to find the right answers.
import { $, h, s, fill, message, signed } from './dom.js';
import { get, post } from './api.js';
import { loadMap, buildMap, buildKey } from './map.js';

const METERS = [['army', 'Army'], ['treasury', 'Treasury'], ['homeFront', 'Home Front'], ['diplomacy', 'Diplomacy']];
const SCREENS = ['join', 'wars', 'brief', 'play', 'end', 'verdict'];
const STORE_KEY = 'chancellery.student';

let student = null; // { name, studentId, classCode, className } once joined
let run = null; // { mode, id: {run} | {token}, data: the server's last answer }
let showMap = null;
let mapFor = null;
let busy = false;

// Kept for the tab only, so a shared Chromebook forgets the last student.
const store = {
  get() { try { return JSON.parse(sessionStorage.getItem(STORE_KEY)); } catch { return null; } },
  set(v) { try { v ? sessionStorage.setItem(STORE_KEY, JSON.stringify(v)) : sessionStorage.removeItem(STORE_KEY); } catch { /* private mode */ } },
};

function go(name, focusId) {
  for (const sc of SCREENS) $('screen-' + sc).hidden = sc !== name;
  window.scrollTo(0, 0);
  const target = focusId && $(focusId);
  if (target) target.focus({ preventScroll: true });
}

const words = (text) => text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

function ribbon(el, mode) {
  el.textContent = mode === 'graded' ? 'Graded attempt. Recorded for your teacher.' : 'Practice run. Not recorded.';
  el.className = 'ribbon ribbon-' + mode;
}

// ---- joining ---------------------------------------------------------------

async function join(details, quiet) {
  const data = await post('join', details);
  student = { ...data.student, classCode: data.classCode, className: data.className };
  store.set(student);
  renderWars(data.wars);
  go('wars', quiet ? null : 'wars-title');
}

$('join-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (busy) return;
  const details = { name: $('join-name').value, studentId: $('join-id').value, classCode: $('join-code').value };
  if (!details.name.trim() || !details.studentId.trim() || !details.classCode.trim()) {
    return message($('join-msg'), 'Fill in your full name, your student ID and the class code.');
  }
  busy = true;
  $('join-go').disabled = true;
  message($('join-msg'), '');
  try {
    await join(details);
  } catch (err) {
    message($('join-msg'), err.message);
  }
  busy = false;
  $('join-go').disabled = false;
});

$('visitor-go').addEventListener('click', async () => {
  if (busy) return;
  busy = true;
  message($('join-msg'), '');
  try {
    student = null;
    renderWars((await get('wars')).wars);
    go('wars', 'wars-title');
  } catch (err) {
    message($('join-msg'), err.message);
  }
  busy = false;
});

$('leave-go').addEventListener('click', () => {
  student = null;
  run = null;
  store.set(null);
  $('join-form').reset();
  go('join', 'join-title');
});

// ---- the war picker --------------------------------------------------------

function gradedLine(war) {
  const g = war.graded;
  if (!g || g.status === 'none') return [null, 'Begin graded attempt'];
  if (g.status === 'done') {
    const tag = h('span.tag' + (g.passed ? '.tag-pass' : '.tag-notyet'), null, g.passed ? 'PASS' : 'NOT YET');
    return [h('p.war-status', null, 'Graded attempt: ', tag, ` ${g.met} of 4 objectives met.`), 'See your result'];
  }
  return [h('p.war-status', null, 'Graded attempt: in progress.'), 'Continue graded attempt'];
}

function renderWars(wars) {
  $('wars-who').textContent = student ? `${student.className} · ${student.name} · ID ${student.studentId}` : 'Visitor';
  $('wars-lede').textContent = student
    ? 'You have one graded attempt at each war, and as many practice runs as you like. Practice runs are never recorded.'
    : 'You are playing without a class code, so these are practice runs. Nothing is recorded.';
  message($('wars-msg'), '');
  fill($('wars-list'), wars.map((war) => {
    const [status, gradedLabel] = student ? gradedLine(war) : [null, null];
    return h('article.war', null,
      h('p.war-years', null, war.years),
      h('h2.war-title', null, war.title),
      h('p.war-role', null, 'You are ' + war.role + '.'),
      h('p.war-blurb', null, war.blurb),
      status,
      h('div.war-actions', null,
        student && h('button.ink-button', { type: 'button', on: { click: () => start(war.id, 'graded') } }, gradedLabel),
        h('button.' + (student ? 'ghost-button' : 'ink-button'), { type: 'button', on: { click: () => start(war.id, 'practice') } }, 'Practice run')));
  }));
}

async function start(war, mode) {
  if (busy) return;
  busy = true;
  message($('wars-msg'), '');
  try {
    const data = await post('start', { war, mode, ...(student || {}) });
    run = { mode, id: data.run ? { run: data.run } : { token: data.token }, data };
    await enter();
  } catch (err) {
    message($('wars-msg'), err.message);
  }
  busy = false;
}

// Shows whichever screen the run has reached.
async function enter() {
  const d = run.data;
  if (d.phase === 'turn') {
    await prepareBoard();
    if (d.briefing) return renderBrief();
    renderTurn();
    return go('play', 'turn-title');
  }
  if (d.phase === 'reflect') return renderEnd();
  renderVerdict();
}

function renderBrief() {
  const d = run.data;
  ribbon($('brief-mode'), run.mode);
  $('brief-years').textContent = d.war.years;
  $('brief-title').textContent = d.war.title;
  $('brief-role').textContent = 'You are ' + d.war.role + '.';
  $('brief-text').textContent = d.briefing;
  go('brief', 'brief-title');
}

$('brief-go').addEventListener('click', () => {
  renderTurn();
  go('play', 'turn-title');
});

// ---- the board -------------------------------------------------------------

async function prepareBoard() {
  const war = run.data.war;
  if (mapFor === war.id) return;
  showMap = null;
  mapFor = war.id;
  fill($('map-frame'), h('p.map-wait', null, 'Unrolling the map…'));
  buildKey($('map-key'), war.map);
  try {
    showMap = buildMap($('map-frame'), await loadMap(war.id), war.map);
  } catch {
    mapFor = null;
    fill($('map-frame'), h('p.map-wait', null, 'The map could not be loaded. The game still works without it.'));
  }
}

function renderMeters(meters, deltas) {
  fill($('meters'), METERS.map(([key, name]) => {
    const value = meters[key];
    const delta = deltas ? deltas[key] : 0;
    return h('div.meter', null,
      h('span.meter-name', null, name),
      h('span.meter-value', null, String(value)),
      h('span.meter-delta' + (delta > 0 ? '.is-up' : delta < 0 ? '.is-down' : ''), null, delta ? (delta > 0 ? '▲ ' : '▼ ') + signed(delta) : ''),
      s('svg', { class: 'meter-bar', viewBox: '0 0 100 8', preserveAspectRatio: 'none', role: 'img', 'aria-label': `${name} ${value} of 100` },
        s('rect', { class: 'meter-track', x: 0, y: 0, width: 100, height: 8 }),
        s('rect', { class: 'meter-fill', x: 0, y: 0, width: value, height: 8 }),
        s('path', { class: 'meter-ticks', d: 'M25 0V8M50 0V8M75 0V8' })),
      value < 25 ? h('span.meter-low', null, 'Low') : null);
  }));
}

function sealButton(option, onClick, extra = '') {
  return h('button.choice' + extra, { type: 'button', on: { click: onClick } },
    h('span.seal', { 'aria-hidden': 'true' }, option.seal),
    h('span.choice-body', null,
      h('span.choice-label', null, option.label),
      h('span.choice-text', null, option.text)));
}

function renderTurn() {
  const d = run.data;
  const v = d.view;
  ribbon($('play-mode'), run.mode);
  $('play-war').textContent = d.war.title;
  $('play-turn').textContent = `Turn ${v.number} of ${v.of}`;
  renderMeters(d.meters, null);
  if (showMap) showMap(v.map);
  $('turn-stamp').textContent = `Dispatch No. ${v.number} · ${v.place} · ${v.date}`;
  $('turn-title').textContent = v.title;
  fill($('turn-text'), v.dispatch.map((p) => h('p', null, p)));
  message($('play-msg'), '');
  $('outcome').hidden = true;
  $('choices').hidden = false;

  if (v.type === 'treaty') return renderTreaty(v);
  fill($('choices'), h('p.choices-head', null, 'Your decision'),
    v.choices.map((c, i) => sealButton(c, () => choose(i))));
}

function renderTreaty(v) {
  const picks = v.articles.map(() => null);
  const sign = h('button.ink-button.sign', { type: 'button', disabled: true, on: { click: () => choose(picks.slice()) } }, 'Sign and seal the treaty');
  fill($('choices'), h('p.choices-head', null, 'Choose one term for each article'),
    v.articles.map((article, a) => {
      const group = h('div.article', { role: 'group', 'aria-label': article.title }, h('h3.article-title', null, article.title));
      article.options.forEach((option, i) => {
        const button = sealButton(option, () => {
          picks[a] = i;
          for (const b of group.querySelectorAll('.choice')) b.classList.toggle('is-picked', b === button), b.setAttribute('aria-pressed', String(b === button));
          sign.disabled = picks.includes(null);
        }, '.choice-small');
        button.setAttribute('aria-pressed', 'false');
        group.append(button);
      });
      return group;
    }),
    sign);
}

async function choose(choice) {
  if (busy) return;
  busy = true;
  const buttons = [...$('choices').querySelectorAll('button')];
  const wasDisabled = buttons.map((b) => b.disabled);
  buttons.forEach((b) => { b.disabled = true; });
  message($('play-msg'), '');
  try {
    const data = await post('turn', { ...run.id, choice });
    if (data.token) run.id = { token: data.token };
    run.data = data;
    renderOutcome(data);
  } catch (err) {
    message($('play-msg'), err.message);
    buttons.forEach((b, i) => { b.disabled = wasDisabled[i]; });
  }
  busy = false;
}

function renderOutcome(data) {
  const r = data.result;
  renderMeters(r.meters, r.deltas);
  const nextLabel = data.phase !== 'turn' ? 'See how history went' : data.view.type === 'treaty' ? 'To the peace conference' : 'Next dispatch';
  const next = h('button.ink-button', { type: 'button', on: { click: advance } }, nextLabel);
  fill($('outcome'),
    h('p.choices-head', null, 'Sealed and sent'),
    h('p.outcome-choice', null, r.label + '.'),
    r.text.map((t) => h('p.outcome-text', null, t)),
    r.events.map((e) => h('div.event', null,
      h('p.event-head', null,
        h('span.event-name', null, e.name),
        e.roll !== undefined ? h('span.event-roll', null, 'Fortune ' + signed(e.roll)) : null,
        e.roll !== undefined ? h('span.event-mark' + (e.success ? '.is-good' : '.is-bad'), null, e.success ? '◆ In your favor' : '◇ Against you') : null),
      h('p.event-text', null, e.text))),
    h('p.outcome-deltas', null, METERS.filter(([k]) => r.deltas[k]).map(([k, name]) => `${name} ${signed(r.deltas[k])}`).join('  ·  ') || 'No change to the meters.'),
    next);
  $('choices').hidden = true;
  $('outcome').hidden = false;
  next.focus({ preventScroll: true });
}

function advance() {
  if (run.data.phase === 'turn') {
    renderTurn();
    return go('play', 'turn-title');
  }
  renderEnd();
}

// ---- the record and the closing question -----------------------------------

function renderRecord(d) {
  fill($('record'), d.comparison.map((c) => h('li.record-row', null,
    h('p.stamp', null, `Turn ${c.turn} · ${c.date}`),
    h('h3.record-title', null, c.title),
    h('p.record-line', null, h('span.record-key', null, 'You chose'), ' ', c.chose + '.'),
    c.matched
      ? h('p.record-line', null, h('span.tag.tag-match', null, '◆ Matched history'))
      : h('p.record-line', null, h('span.tag.tag-differ', null, '◇ Differed from history'), ' ', h('span.record-key', null, 'What was done'), ' ', c.really + '.'),
    h('p.record-history', null, c.history))));
}

function renderEnd(reviewOnly) {
  const d = run.data;
  ribbon($('end-mode'), run.mode);
  $('end-war').textContent = d.war.title;
  renderRecord(d);
  $('reflect-form').hidden = Boolean(reviewOnly);
  $('record-back-row').hidden = !reviewOnly;
  if (!reviewOnly) {
    $('reflect-prompt').textContent = d.prompt;
    $('reflect-min').textContent = d.minWords;
    $('reflect-skip').hidden = run.mode !== 'practice';
    message($('reflect-msg'), '');
    count();
  }
  go('end', 'end-title');
}

function count() {
  const n = words($('reflect-text').value);
  const min = run ? run.data.minWords : 40;
  $('reflect-count').textContent = n >= min ? `${n} words. That is enough.` : `${n} of ${min} words.`;
  $('reflect-count').classList.toggle('is-ready', n >= min);
  if (n >= min) message($('reflect-msg'), '');
}
$('reflect-text').addEventListener('input', count);

async function reflect(body) {
  if (busy) return;
  busy = true;
  $('reflect-go').disabled = true;
  message($('reflect-msg'), '');
  try {
    run.data = await post('reflect', { ...run.id, ...body });
    $('reflect-text').value = '';
    renderVerdict();
  } catch (err) {
    message($('reflect-msg'), err.message);
  }
  busy = false;
  $('reflect-go').disabled = false;
}

$('reflect-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const text = $('reflect-text').value;
  const min = run.data.minWords;
  if (words(text) < min) return message($('reflect-msg'), `Your answer has ${words(text)} words. It needs at least ${min}.`);
  reflect({ text });
});
$('reflect-skip').addEventListener('click', () => reflect({ skip: true }));

// ---- PASS or NOT YET -------------------------------------------------------

function renderVerdict() {
  const d = run.data;
  const v = d.verdict;
  ribbon($('verdict-mode'), run.mode);
  $('verdict-war').textContent = d.war.title;
  const word = v.passed ? 'PASS' : 'NOT YET';
  $('verdict-title').textContent = word;
  $('verdict-stamp').textContent = word;
  $('verdict-stamp').className = 'verdict-stamp ' + (v.passed ? 'is-pass' : 'is-notyet');
  const graded = run.mode === 'graded';
  $('verdict-lede').textContent = v.passed
    ? (graded ? 'Well done. This result is recorded for your teacher.' : 'Well done. This was a practice run, so nothing was recorded.')
    : (graded ? 'This result is recorded for your teacher. Your graded attempt at this war is used; ask your teacher if you may try again. Practice runs are always open.' : 'This was a practice run, so nothing was recorded. Try again as often as you like.');
  const check = (ok, text) => h('li.check' + (ok ? '.is-met' : '.is-unmet'), null, h('span.check-mark', { 'aria-hidden': 'true' }, ok ? '◆' : '◇'), text);
  fill($('verdict-checks'),
    check(true, 'All eight turns finished.'),
    check(v.met >= 3, `${v.met} of 4 objectives met. A pass needs 3.`),
    check(v.words >= d.minWords, v.words ? `Closing answer: ${v.words} words. A pass needs ${d.minWords}.` : `No closing answer. A pass needs ${d.minWords} words.`));
  fill($('verdict-objectives'), v.objectives.map((o) => h('li.objective' + (o.met ? '.is-met' : '.is-unmet'), null,
    h('p.objective-head', null, h('span.tag' + (o.met ? '.tag-match' : '.tag-differ'), null, o.met ? '◆ Met' : '◇ Not met'), ' ', h('span.objective-title', null, o.title)),
    h('p.objective-note', null, h('span.record-key', null, 'What really happened'), ' ', o.note))));
  go('verdict', 'verdict-title');
}

$('verdict-record').addEventListener('click', () => renderEnd(true));

$('verdict-again').addEventListener('click', async () => {
  run = null;
  try {
    if (student) await join(student, true);
    else renderWars((await get('wars')).wars);
    go('wars', 'wars-title');
  } catch {
    go('join', 'join-title');
  }
});

$('record-back').addEventListener('click', renderVerdict);

// A student who reloads the tab lands back on the war picker.
const saved = store.get();
if (saved) join(saved, true).catch(() => store.set(null));
