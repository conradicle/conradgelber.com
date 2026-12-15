// A made-up class of 25 playing Chancellery at once from one address, with
// Cambio open beside it.
//   node scripts/class-check.mjs http://localhost:8799        graded, in a class it makes
//   node scripts/class-check.mjs <site> practice              nothing is stored
//   node scripts/class-check.mjs <site> <class code>          graded, in a class the teacher made
import { readFileSync } from 'node:fs';
import { WARS } from '../../functions/_lib/chancellery/wars/index.js';

const [site, given] = process.argv.slice(2);
const STUDENTS = 25;
let failed = 0;
const check = (name, ok, info = '') => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${info && `  (${info})`}`); };
const took = [];
const statuses = {};
async function call(path, body, cookie) {
  const from = performance.now();
  const res = await fetch(`${site}/chancellery/api/${path}`, { method: body ? 'POST' : 'GET', headers: { ...(body && { Origin: site, 'content-type': 'application/json' }), ...(cookie && { Cookie: cookie }) }, body: body && JSON.stringify(body) });
  const text = await res.text();
  took.push(performance.now() - from);
  statuses[res.status] = (statuses[res.status] ?? 0) + 1;
  return { status: res.status, headers: res.headers, text, data: text.startsWith('{') ? JSON.parse(text) : null };
}

let cookie;
let code = given;
if (!given) {
  const { TEACHER_PASSWORD } = JSON.parse(readFileSync(new URL('../.dev-secrets.json', import.meta.url), 'utf8'));
  const signed = await call('teacher/login', { password: TEACHER_PASSWORD });
  cookie = signed.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
  code = (await call('teacher/classes', { name: 'Made-up class' }, cookie)).data.code;
}
const practice = code === 'practice';

async function student(i) {
  const who = { name: `Test Student ${i + 1}`, studentId: String(9000001 + i), classCode: code };
  const war = WARS[i % WARS.length];
  if (!practice && (await call('join', who)).status !== 200) return 'could not join';
  let at = await call('start', practice ? { war: war.id, mode: 'practice' } : { ...who, war: war.id, mode: 'graded' });
  for (const t of war.turns) {
    // The choices history made, with every third student picking their own.
    const pick = (options) => (i % 3 === 2 ? (i + options.length) % options.length : options.findIndex((o) => o.historical));
    const choice = t.type === 'treaty' ? t.articles.map((a) => pick(a.options)) : pick(t.choices);
    if (at.status !== 200) return `stopped with ${at.status}: ${at.text.slice(0, 80)}`;
    at = await call('turn', practice ? { token: at.data.token, choice } : { run: at.data.run, choice });
  }
  if (at.data?.phase !== 'reflect') return `ended in ${at.data?.phase ?? at.status}`;
  const text = Array.from({ length: 45 }, (_, n) => `word${n}`).join(' ');
  at = await call('reflect', practice ? { token: at.data.token, text } : { run: at.data.run, text });
  return at.data?.verdict ? 'done' : `no verdict: ${at.status}`;
}

const from = performance.now();
const ends = await Promise.all(Array.from({ length: STUDENTS }, (_, i) => student(i)));
const seconds = Math.round((performance.now() - from) / 1000);
check(`all ${STUDENTS} students finish a war${practice ? ' (practice)' : ', graded'}`, ends.every((e) => e === 'done'), [...new Set(ends)].join('; '));
check('nobody was turned away', !statuses[429] && !statuses[403], `${took.length} requests in ${seconds} s, answers ${JSON.stringify(statuses)}`);
took.sort((a, b) => a - b);
console.log(`      middle answer ${Math.round(took[took.length >> 1])} ms, slowest 5% ${Math.round(took[Math.floor(took.length * 0.95)])} ms`);

if (cookie) {
  const rows = (await call(`teacher/class?code=${code}`, null, cookie)).data?.rows ?? [];
  check('the dashboard shows every student, graded', rows.length === STUDENTS && rows.every((r) => r.result), `${rows.length} rows`);
  const csv = await call(`teacher/csv?code=${code}`, null, cookie);
  check('so does the CSV', csv.text.trim().split('\n').length === STUDENTS + 1);
}
const doors = await Promise.all(['classes', `class?code=${practice ? 'ACDEFG' : code}`, `csv?code=${practice ? 'ACDEFG' : code}`, 'attempt?id=aaaaaaaaaaaaaaaaaaaa'].map((p) => call(`teacher/${p}`)));
check('signed out, the teacher pages stay shut', doors.every((r) => r.status === 401 && !r.text.includes('Student')));
const loads = await Promise.all(Array.from({ length: STUDENTS }, () => fetch(`${site}/cambio/`).then((r) => r.status)));
check('Cambio still opens for everyone', loads.every((s) => s === 200));
console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
process.exit(failed ? 1 : 0);
