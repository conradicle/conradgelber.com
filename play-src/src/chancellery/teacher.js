// The teacher dashboard at /chancellery/teacher/. Signs in with the teacher
// password (checked on the server), then lists classes, a class's graded
// attempts, and one attempt turn by turn. It has nothing to do with the
// private hub or its PIN.
import { $, h, fill, message } from './dom.js';
import { get, post } from './api.js';

const SCREENS = ['login', 'classes', 'class'];
let current = null; // the open class: { code, name }
let busy = false;

function go(name, focusId) {
  for (const sc of SCREENS) $('screen-' + sc).hidden = sc !== name;
  window.scrollTo(0, 0);
  if (focusId) $(focusId).focus({ preventScroll: true });
}

const when = (ms) => new Date(ms).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });

// Any call can find the session gone (12 hours, or a password change).
async function guarded(work, msgEl) {
  if (busy) return;
  busy = true;
  if (msgEl) message(msgEl, '');
  try {
    await work();
  } catch (err) {
    if (err.status === 401 && msgEl !== $('login-msg')) go('login', 'login-title');
    else if (msgEl) message(msgEl, err.message);
  }
  busy = false;
}

function table(headings, rows, empty) {
  if (!rows.length) return h('p.aside', null, empty);
  return h('table', null,
    h('thead', null, h('tr', null, headings.map(([text, cls]) => h('th' + (cls ? '.' + cls : ''), { scope: 'col' }, text)))),
    h('tbody', null, rows));
}

// ---- signing in -------------------------------------------------------------

$('login-form').addEventListener('submit', (e) => {
  e.preventDefault();
  guarded(async () => {
    await post('teacher/login', { password: $('login-password').value });
    $('login-password').value = '';
    await showClasses();
  }, $('login-msg'));
});

$('signout-go').addEventListener('click', () => guarded(async () => {
  await post('teacher/logout');
  go('login', 'login-title');
}, $('classes-msg')));

// ---- classes ----------------------------------------------------------------

async function showClasses() {
  const { classes } = await get('teacher/classes');
  fill($('classes-table'), table(
    [['Class'], ['Code'], ['Students', 'num'], ['Finished', 'num'], ['Passed', 'num'], ['Created'], ['']],
    classes.map((c) => h('tr', null,
      h('td', null, c.name),
      h('td', null, h('span.code', null, c.code)),
      h('td.num', null, String(c.students)),
      h('td.num', null, String(c.finished)),
      h('td.num', null, String(c.passed)),
      h('td', null, when(c.created_at)),
      h('td', null, h('button.row-button', { type: 'button', on: { click: () => guarded(() => showClass(c.code), $('classes-msg')) } }, 'Open')))),
    'No classes yet. Make one above.'));
  current = null;
  go('classes', 'classes-title');
}

$('class-form').addEventListener('submit', (e) => {
  e.preventDefault();
  guarded(async () => {
    const name = $('class-name').value.trim();
    if (!name) throw new Error('Give the class a name first.');
    await post('teacher/classes', { name });
    $('class-name').value = '';
    await showClasses();
  }, $('classes-msg'));
});

// ---- one class --------------------------------------------------------------

function resultTag(result) {
  const cls = result === 'PASS' ? '.tag-pass' : '.tag-notyet';
  return h('span.tag' + cls, null, result);
}

function reflectionCell(text) {
  if (!text) return h('td', null, '');
  const body = h('div.td-reflection.is-clipped', null, text);
  if (text.length < 160) return h('td', null, body);
  const toggle = h('button.link-button', { type: 'button', 'aria-expanded': 'false', on: { click: () => {
    const open = body.classList.toggle('is-clipped') === false;
    toggle.textContent = open ? 'Show less' : 'Show all';
    toggle.setAttribute('aria-expanded', String(open));
  } } }, 'Show all');
  return h('td', null, body, toggle);
}

async function showClass(code) {
  const data = await get('teacher/class?code=' + encodeURIComponent(code));
  current = data.class;
  $('class-code').textContent = current.code;
  $('class-title').textContent = current.name;
  $('class-csv').href = '/chancellery/api/teacher/csv?code=' + encodeURIComponent(current.code);
  const done = data.rows.filter((r) => r.result !== 'IN PROGRESS');
  $('class-summary').textContent = data.rows.length
    ? `${data.rows.length} graded attempt${data.rows.length === 1 ? '' : 's'}: ${done.filter((r) => r.result === 'PASS').length} pass, ${done.filter((r) => r.result === 'NOT YET').length} not yet, ${data.rows.length - done.length} in progress.`
    : '';
  $('detail').hidden = true;
  fill($('class-table'), table(
    [['Name'], ['Student ID'], ['War'], ['Result'], ['Objectives', 'num'], ['Date'], ['Reflection'], ['']],
    data.rows.map((r) => h('tr', null,
      h('td', null, r.name),
      h('td', null, r.studentId),
      h('td', null, r.war),
      h('td', null, resultTag(r.result), r.result === 'IN PROGRESS' ? ` turn ${Math.min(r.turn + 1, 8)} of 8` : ''),
      h('td.num', null, r.objectivesMet == null ? '' : `${r.objectivesMet} of 4`),
      h('td', null, when(r.date)),
      reflectionCell(r.reflection),
      h('td', null,
        h('button.row-button', { type: 'button', on: { click: () => guarded(() => showAttempt(r.id), $('class-msg')) } }, 'Choices'),
        ' ',
        h('button.row-button', { type: 'button', on: { click: () => resetAttempt(r) } }, 'Reset')))),
    'No graded attempts yet. Students appear here as soon as they begin one.'));
  go('class', 'class-title');
}

$('class-back').addEventListener('click', () => guarded(showClasses, $('class-msg')));
$('class-refresh').addEventListener('click', () => guarded(() => showClass(current.code), $('class-msg')));

async function showAttempt(id) {
  const a = await get('teacher/attempt?id=' + encodeURIComponent(id));
  const close = h('button.row-button', { type: 'button', on: { click: () => { $('detail').hidden = true; } } }, 'Close');
  fill($('detail'),
    h('h3', { tabindex: '-1', id: 'detail-title' }, `${a.name} (${a.studentId}): ${a.war}`),
    h('p', null, resultTag(a.result), ' Started ', when(a.started), a.finished ? ', finished ' + when(a.finished) : '', '.'),
    a.objectives ? h('ul.checks', null, a.objectives.map((o) => h('li.check', null, h('span.check-mark', { 'aria-hidden': 'true' }, o.met ? '◆' : '◇'), (o.met ? 'Met: ' : 'Not met: ') + o.title))) : null,
    a.turns.length ? null : h('p', null, 'No turns played yet.'),
    a.turns.map((t) => h('div.detail-turn', null,
      h('p.stamp', null, `Turn ${t.turn} · ${t.date} · ${t.title}`),
      h('p', null, h('strong', null, 'Chose: '), t.chose + '. ', h('span.tag' + (t.matchedHistory ? '.tag-match' : '.tag-differ'), null, t.matchedHistory ? '◆ Matched history' : '◇ Differed from history')),
      t.events.map((e) => h('p', null, h('strong', null, e.name + ': '), e.text, e.roll !== undefined ? ` (Fortune ${e.roll > 0 ? '+' : ''}${e.roll}, ${e.success ? 'in their favor' : 'against them'}.)` : '')),
      h('p.detail-meters', null, a.meterNames.map((n, i) => `${n} ${t.meters[i]}`).join('  ·  ')))),
    a.prompt ? h('div.detail-turn', null, h('p.stamp', null, 'Closing question'), h('p', null, a.prompt), h('p.td-reflection', null, a.reflection || 'Not answered yet.')) : null,
    h('p', null, close));
  $('detail').hidden = false;
  $('detail-title').focus({ preventScroll: true });
  $('detail').scrollIntoView({ block: 'start' });
}

function resetAttempt(row) {
  const sure = window.confirm(`Reset ${row.name}'s graded attempt at ${row.war}?\n\nTheir choices and reflection will be deleted and they can play this war again. This cannot be undone.`);
  if (!sure) return;
  guarded(async () => {
    await post('teacher/reset', { id: row.id });
    await showClass(current.code);
  }, $('class-msg'));
}

// ---- start ------------------------------------------------------------------

guarded(async () => {
  const { signedIn } = await get('teacher/session');
  if (signedIn) await showClasses();
  else go('login', 'login-title');
}, $('login-msg')).then(() => {
  if (SCREENS.every((sc) => $('screen-' + sc).hidden)) go('login', 'login-title');
});
