// Chancellery on the local copy (scripts/dev.mjs), over real HTTP: a student's
// graded attempt, the teacher's sign-in and dashboard, and the locked doors.
//   node scripts/chancellery-check.mjs
import { readFileSync } from 'node:fs';
import { WARS } from '../../functions/_lib/chancellery/wars/index.js';

const SITE = 'http://localhost:8799';
const { TEACHER_PASSWORD } = JSON.parse(readFileSync(new URL('../.dev-secrets.json', import.meta.url), 'utf8'));
let failed = 0;
const check = (name, ok, info = '') => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${info && `  (${info})`}`); };
async function call(path, body, { cookie = '', base = SITE, origin = SITE } = {}) {
  const res = await fetch(`${base}/chancellery/api/${path}`, { method: body ? 'POST' : 'GET', headers: { ...(body ? { Origin: origin, 'content-type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}) }, body: body && JSON.stringify(body) });
  const text = await res.text();
  return { status: res.status, headers: res.headers, text, data: text.startsWith('{') ? JSON.parse(text) : null };
}
const war = WARS[0];
const best = war.turns.map((t) => (t.type === 'treaty' ? t.articles.map((a) => a.options.findIndex((o) => o.historical)) : t.choices.findIndex((o) => o.historical)));

const signed = await call('teacher/login', { password: TEACHER_PASSWORD });
const set = signed.headers.getSetCookie();
check('the teacher signs in, with both cookies coming back whole', signed.status === 200 && set.length === 2 && set.every((c) => /HttpOnly; Secure; SameSite=Strict$/.test(c) && !/domain/i.test(c)));
const cookie = set.map((c) => c.split(';')[0]).join('; ');
const { data: made } = await call('teacher/classes', { name: 'Test period' }, { cookie });
const student = { name: 'Test Student', studentId: '1234567', classCode: made.code };
check('a student joins the class', (await call('join', student)).data?.className === 'Test period');
const opened = (await call('start', { ...student, war: war.id, mode: 'graded' })).data;
let last = opened;
for (const choice of best) last = (await call('turn', { run: opened.run, choice })).data;
const done = (await call('reflect', { run: opened.run, text: Array.from({ length: 45 }, (_, i) => `word${i}`).join(' ') })).data;
check('the graded attempt plays through and is graded', last.phase === 'reflect' && done.verdict?.passed === true);
const table = await call(`teacher/class?code=${made.code}`, null, { cookie });
check('the dashboard shows it', table.data?.rows?.[0]?.name === 'Test Student' && table.data.rows[0].result === 'PASS');
check('no answer may be kept', /private, no-store/.test(table.headers.get('cache-control')));
const csv = await call(`teacher/csv?code=${made.code}`, null, { cookie });
check('the CSV downloads', /attachment/.test(csv.headers.get('content-disposition')) && csv.text.includes('Test Student'));
for (const base of [SITE, 'http://localhost:8802']) {
  const doors = await Promise.all(['classes', `class?code=${made.code}`, `attempt?id=${opened.run}`, `csv?code=${made.code}`].map((p) => call(`teacher/${p}`, null, { base })));
  check(`signed out, every teacher address is shut at ${base}`, doors.every((r) => r.status === 401 && !r.text.includes('Test Student')));
}
check('play.conradgelber.com without the secret is refused', (await call('join', student, { base: 'http://localhost:8802', origin: 'https://play.conradgelber.com' })).status === 400);
check('another site is refused', (await call('join', student, { origin: 'https://example.com' })).status === 400);
check('any other address is a 404', (await call('teacher/other', null, { cookie })).status === 404);
check('the attempt can be reset', (await call('teacher/reset', { id: opened.run }, { cookie })).data?.reset === true);
check('the teacher signs out', /Max-Age=0/.test((await call('teacher/logout', {}, { cookie })).headers.get('set-cookie') ?? ''));
console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
process.exit(failed ? 1 : 0);
