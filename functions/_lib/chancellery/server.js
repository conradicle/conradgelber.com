// Shared server code for /chancellery/api: input checks, signed practice
// runs, the teacher's session and the attempts table. No secrets live in
// this file. TEACHER_PASSWORD and CHANCELLERY_SECRET are Pages secrets, and
// CHANCELLERY_DB is the D1 database named in wrangler.jsonc. Nothing here
// touches the private hub, its PIN or its database.

import { json, sameOrigin, clientKey } from "../auth.js";
import { readVisitor } from "../../../wire-worker/src/relay.js";
import {
  newState, play, isOver, turnView, comparison, reflectionPrompt, verdict, publicInfo,
  countWords, ROLL_MAX, REFLECTION_MIN_WORDS,
} from "./engine.js";
import { WARS, WAR_BY_ID } from "./wars/index.js";

export { json, WARS, WAR_BY_ID };

const enc = new TextEncoder();
const dec = new TextDecoder();
const MAX_BODY = 20000;
const MAX_REFLECTION = 6000;
const MAX_ATTEMPTS_PER_CLASS = 800;
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no I, O, 0 or 1
export const CODE_LENGTH = 6;

export function ready(env) {
  return Boolean(env.CHANCELLERY_DB && env.CHANCELLERY_SECRET);
}

export const fail = (message, status = 400, extra = {}) => json({ error: message, ...extra }, status);
export const notReady = () => fail("Chancellery is not set up on this deployment.", 503);

// play.conradgelber.com serves the same pages from Vercel, which passes their
// requests on here with a secret and the visitor's address. { ip } for one of
// those, or null: without the right secret the address is only a claim.
const PLAY = "https://play.conradgelber.com";
async function viaPlay(request, env) {
  const visitor = await readVisitor(request, env);
  return visitor === "bad" ? null : visitor;
}

// From one of the game's own pages, on either address.
export async function gameOrigin(request, env) {
  return sameOrigin(request) || (request.headers.get("Origin") === PLAY && Boolean(await viaPlay(request, env)));
}

// A JSON POST from one of the game's own pages, or null.
export async function readBody(request, env) {
  if (!(await gameOrigin(request, env))) return null;
  const text = await request.text();
  if (text.length > MAX_BODY) return null;
  try {
    const data = JSON.parse(text);
    return data && typeof data === "object" && !Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
}

// ---- students -------------------------------------------------------------

const clean = (s) => String(s ?? "").normalize("NFC").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();

export function cleanCode(raw) {
  const code = clean(raw).toUpperCase().replace(/[^A-Z0-9]/g, "");
  return code.length === CODE_LENGTH && [...code].every((c) => CODE_ALPHABET.includes(c)) ? code : null;
}

// Returns { name, studentId } or { error }.
export function cleanStudent(body) {
  const name = clean(body.name);
  const studentId = clean(body.studentId).toUpperCase().replace(/\s/g, "");
  if (name.length < 3 || name.length > 80 || !/\p{L}/u.test(name)) return { error: "Type your full name." };
  if (!/^[A-Z0-9-]{3,20}$/.test(studentId)) return { error: "Type your student ID using only letters and numbers." };
  return { name, studentId };
}

const sameName = (a, b) => a.toLowerCase() === b.toLowerCase();

export async function findClass(env, code) {
  return env.CHANCELLERY_DB.prepare("SELECT code, name FROM classes WHERE code = ?").bind(code).first();
}

// One student ID belongs to one name within a class, so a classmate's ID
// cannot be used to take their graded attempt.
export async function idTakenByOther(env, code, student) {
  const row = await env.CHANCELLERY_DB
    .prepare("SELECT student_name FROM attempts WHERE class_code = ? AND student_id = ? LIMIT 1")
    .bind(code, student.studentId)
    .first();
  return Boolean(row && !sameName(row.student_name, student.name));
}

export const ID_TAKEN = "That student ID is already in use in this class under a different name. Check your ID and the spelling of your name, or ask your teacher.";

// ---- random and signing ---------------------------------------------------

function bytesToB64url(bytes) {
  let bin = "";
  for (const b of new Uint8Array(bytes)) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function b64urlToBytes(s) {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function randomId(bytes = 16) {
  return bytesToB64url(crypto.getRandomValues(new Uint8Array(bytes)));
}

// A whole number from -ROLL_MAX to ROLL_MAX, each equally likely.
export function roll() {
  const span = 2 * ROLL_MAX + 1;
  const limit = 256 - (256 % span);
  const b = new Uint8Array(1);
  do crypto.getRandomValues(b); while (b[0] >= limit);
  return (b[0] % span) - ROLL_MAX;
}

export function newClassCode() {
  const b = crypto.getRandomValues(new Uint8Array(CODE_LENGTH));
  return Array.from(b, (x) => CODE_ALPHABET[x % CODE_ALPHABET.length]).join("");
}

function hmacKey(env, purpose) {
  return crypto.subtle.importKey("raw", enc.encode(purpose + "." + env.CHANCELLERY_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

async function sign(env, purpose, text) {
  return bytesToB64url(await crypto.subtle.sign("HMAC", await hmacKey(env, purpose), enc.encode(text)));
}

async function verify(env, purpose, text, sig) {
  let bytes;
  try { bytes = b64urlToBytes(sig); } catch { return false; }
  return crypto.subtle.verify("HMAC", await hmacKey(env, purpose), bytes, enc.encode(text));
}

// A practice run is never written anywhere. Its whole state travels with the
// browser as a signed token, so it cannot be edited there.
const PRACTICE = "chancellery-practice-v1";
const PRACTICE_MAX_AGE_MS = 24 * 60 * 60 * 1000;

export async function practiceToken(env, payload) {
  const data = bytesToB64url(enc.encode(JSON.stringify({ ...payload, at: Date.now() })));
  return data + "." + (await sign(env, PRACTICE, data));
}

export async function readPracticeToken(env, token) {
  if (typeof token !== "string" || token.length > MAX_BODY) return null;
  const [data, sig] = token.split(".");
  if (!data || !sig || !(await verify(env, PRACTICE, data, sig))) return null;
  try {
    const payload = JSON.parse(dec.decode(b64urlToBytes(data)));
    if (!payload || Date.now() - payload.at > PRACTICE_MAX_AGE_MS || !WAR_BY_ID[payload.state?.war]) return null;
    return payload;
  } catch {
    return null;
  }
}

// ---- what a run looks like to the browser ---------------------------------

const warHeader = (scenario) => { const { briefing, ...rest } = publicInfo(scenario); return rest; };

// `run` is { state, prompt, reflection } whatever its storage.
export function phaseView(scenario, run, mode) {
  const base = { mode, war: warHeader(scenario), meters: run.state.meters };
  if (!isOver(scenario, run.state)) {
    return { ...base, phase: "turn", view: turnView(scenario, run.state), briefing: run.state.turn === 0 ? scenario.briefing : undefined };
  }
  if (run.reflection == null) {
    return { ...base, phase: "reflect", comparison: comparison(scenario, run.state), prompt: run.prompt, minWords: REFLECTION_MIN_WORDS };
  }
  const v = verdict(scenario, run.state, run.reflection);
  return {
    ...base,
    phase: "done",
    comparison: comparison(scenario, run.state),
    prompt: run.prompt,
    reflection: run.reflection,
    verdict: { passed: v.passed, met: v.met, words: v.words, objectives: v.objectives.map(({ title, met, note }) => ({ title, met, note })) },
    minWords: REFLECTION_MIN_WORDS,
  };
}

// What the player is told after a turn. Scores and targets stay private;
// the roll is shown so luck is visible.
export function publicResult(entry) {
  return {
    turn: entry.turn,
    label: entry.label,
    text: entry.text,
    events: entry.events.map((e) => ({ name: e.name, text: e.text, roll: e.roll, success: e.success })),
    deltas: entry.deltas,
    meters: entry.meters,
  };
}

// Advances any run one turn. Returns the new { state, prompt } and the entry.
export function advance(scenario, run, choice) {
  const { state, result } = play(scenario, run.state, choice, roll);
  const prompt = isOver(scenario, state) ? reflectionPrompt(scenario, state).text : null;
  return { run: { state, prompt, reflection: null }, result };
}

export function checkReflection(text) {
  const reflection = String(text ?? "").replace(/\r\n/g, "\n").trim();
  if (reflection.length > MAX_REFLECTION) return { error: "That reflection is too long. Keep it under about 900 words." };
  const words = countWords(reflection);
  if (words < REFLECTION_MIN_WORDS) return { error: `Your reflection has ${words} words. It needs at least ${REFLECTION_MIN_WORDS}.`, words };
  return { reflection };
}

// ---- graded attempts (the attempts table) ---------------------------------

const rowToRun = (row) => ({ state: JSON.parse(row.state), prompt: row.reflection_prompt, reflection: row.reflection });

export async function loadAttempt(env, id) {
  if (typeof id !== "string" || !/^[A-Za-z0-9_-]{16,40}$/.test(id)) return null;
  const row = await env.CHANCELLERY_DB.prepare("SELECT * FROM attempts WHERE id = ?").bind(id).first();
  return row ? { row, run: rowToRun(row) } : null;
}

// Creates the student's one graded attempt at a war, or returns the one that
// already exists (the UNIQUE index decides, so two tabs cannot make two).
export async function openAttempt(env, code, student, scenario) {
  const db = env.CHANCELLERY_DB;
  const count = await db.prepare("SELECT COUNT(*) AS n FROM attempts WHERE class_code = ?").bind(code).first();
  const existing = () => db.prepare("SELECT * FROM attempts WHERE class_code = ? AND student_id = ? AND war = ?").bind(code, student.studentId, scenario.id).first();
  let row = await existing();
  if (!row) {
    if (count.n >= MAX_ATTEMPTS_PER_CLASS) return { error: "This class is full. Ask your teacher for a new class code." };
    await db
      .prepare(
        `INSERT INTO attempts (id, class_code, student_id, student_name, war, status, turn, state, started_at)
         VALUES (?, ?, ?, ?, ?, 'playing', 0, ?, ?)
         ON CONFLICT (class_code, student_id, war) DO NOTHING`
      )
      .bind(randomId(), code, student.studentId, student.name, scenario.id, JSON.stringify(newState(scenario)), Date.now())
      .run();
    row = await existing();
  }
  return { row, run: rowToRun(row) };
}

// Saves a played turn only if nobody else has moved the attempt on since it
// was read, so a double click or a second tab cannot play a turn twice.
export async function saveTurn(env, row, run, over) {
  const res = await env.CHANCELLERY_DB
    .prepare("UPDATE attempts SET state = ?, turn = ?, status = ?, reflection_prompt = ? WHERE id = ? AND turn = ? AND status = 'playing'")
    .bind(JSON.stringify(run.state), run.state.turn, over ? "reflecting" : "playing", run.prompt, row.id, row.turn)
    .run();
  return res.meta.changes === 1;
}

export async function saveVerdict(env, row, scenario, run) {
  const v = verdict(scenario, run.state, run.reflection);
  const res = await env.CHANCELLERY_DB
    .prepare(
      `UPDATE attempts SET status = 'done', reflection = ?, objectives = ?, objectives_met = ?, passed = ?, finished_at = ?
       WHERE id = ? AND status = 'reflecting'`
    )
    .bind(run.reflection, JSON.stringify(v.objectives.map(({ id, title, met }) => ({ id, title, met }))), v.met, v.passed ? 1 : 0, Date.now(), row.id)
    .run();
  return res.meta.changes === 1;
}

// ---- the teacher's session ------------------------------------------------

export const TEACHER_COOKIE = "__Secure-chancellery-teacher";
const TEACHER_HOURS = 12;
const TEACHER = "chancellery-teacher-v1";
const FAIL_MAX = 10;
const FAIL_WINDOW_MS = 10 * 60 * 1000;

export function teacherReady(env) {
  return ready(env) && typeof env.TEACHER_PASSWORD === "string" && env.TEACHER_PASSWORD.length >= 8;
}

// Compares keyed digests, so neither the length nor the content of the real
// password shows up in timing. The password is part of the session's signing
// purpose too: changing it signs every teacher out.
async function digest(env, text) {
  return new Uint8Array(await crypto.subtle.sign("HMAC", await hmacKey(env, TEACHER + ".pw"), enc.encode(text)));
}

export async function passwordMatches(env, given) {
  if (typeof given !== "string" || given.length > 200) return false;
  const [a, b] = await Promise.all([digest(env, given), digest(env, env.TEACHER_PASSWORD)]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

async function sessionPurpose(env) {
  return TEACHER + "." + bytesToB64url(await digest(env, env.TEACHER_PASSWORD));
}

export async function newTeacherCookie(env) {
  const payload = `${Date.now() + TEACHER_HOURS * 3600000}.${randomId(8)}`;
  const sig = await sign(env, await sessionPurpose(env), payload);
  return `${TEACHER_COOKIE}=${payload}.${sig}; Path=/chancellery; Max-Age=${TEACHER_HOURS * 3600}; HttpOnly; Secure; SameSite=Strict`;
}

export const clearTeacherCookie = `${TEACHER_COOKIE}=; Path=/chancellery; Max-Age=0; HttpOnly; Secure; SameSite=Strict`;

// A cookie made as `expiry.id.signature`: its id, or null.
async function signedCookie(request, env, name, purpose) {
  const raw = (request.headers.get("Cookie") || "").split(/;\s*/).find((c) => c.startsWith(name + "="));
  if (!raw) return null;
  const parts = raw.slice(name.length + 1).split(".");
  if (parts.length !== 3 || !/^\d{13}$/.test(parts[0]) || Number(parts[0]) < Date.now()) return null;
  return (await verify(env, purpose, `${parts[0]}.${parts[1]}`, parts[2])) ? parts[1] : null;
}

export async function isTeacher(request, env) {
  if (!teacherReady(env)) return false; // fail closed
  return Boolean(await signedCookie(request, env, TEACHER_COOKIE, await sessionPurpose(env)));
}

// A browser the teacher has signed in on before. It carries a signed cookie
// that opens nothing: it only gives that browser a count of its own, so a
// student on the same school network cannot use up the teacher's tries.
// Changing the password forgets every browser.
const DEVICE_COOKIE = "__Secure-chancellery-device";
const DEVICE = "chancellery-device-v1";
const DEVICE_DAYS = 180;

const devicePurpose = async (env) => DEVICE + "." + bytesToB64url(await digest(env, env.TEACHER_PASSWORD));

export async function newDeviceCookie(env) {
  const seconds = DEVICE_DAYS * 24 * 3600;
  const payload = `${Date.now() + seconds * 1000}.${randomId()}`;
  const sig = await sign(env, await devicePurpose(env), payload);
  return `${DEVICE_COOKIE}=${payload}.${sig}; Path=/chancellery/api/teacher; Max-Age=${seconds}; HttpOnly; Secure; SameSite=Strict`;
}

// Whose password tries these are: the browser's, if the teacher has used it
// before, or else the visitor's network address.
async function loginKey(request, env) {
  const device = await signedCookie(request, env, DEVICE_COOKIE, await devicePurpose(env));
  if (device) return sign(env, DEVICE, device);
  const visitor = await viaPlay(request, env);
  return sign(env, TEACHER + ".ip", clientKey(visitor ? { headers: new Headers({ "CF-Connecting-IP": visitor.ip }) } : request));
}

// Ten wrong passwords in ten minutes, then a wait. Each try is written down
// before the password is looked at, in the same statement that checks for
// room, so guesses sent together cannot slip past the count.
export async function reserveLogin(request, env, now = Date.now()) {
  const db = env.CHANCELLERY_DB;
  const key = await loginKey(request, env);
  const since = now - FAIL_WINDOW_MS;
  const taken = await db
    .prepare(
      `INSERT INTO teacher_login_failures (ip_hash, at)
       SELECT ?, ? WHERE (SELECT COUNT(*) FROM teacher_login_failures WHERE ip_hash = ? AND at > ?) < ?`
    )
    .bind(key, now, key, since, FAIL_MAX)
    .run();
  if (taken.meta.changes === 1) {
    await db.prepare("DELETE FROM teacher_login_failures WHERE at <= ?").bind(now - 24 * 3600000).run();
    return { allowed: true, retryMs: 0 };
  }
  const row = await db.prepare("SELECT MIN(at) AS oldest FROM teacher_login_failures WHERE ip_hash = ? AND at > ?").bind(key, since).first();
  return { allowed: false, retryMs: (row.oldest ?? now) + FAIL_WINDOW_MS - now };
}

export async function clearLoginTries(request, env) {
  await env.CHANCELLERY_DB.prepare("DELETE FROM teacher_login_failures WHERE ip_hash = ?").bind(await loginKey(request, env)).run();
}
