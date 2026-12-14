// Chancellery's server endpoints, run against a real SQLite database through
// a small stand-in for D1. Covers joining, the one graded attempt, practice
// runs that are never stored, server-side grading, and the teacher's lock.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

import { onRequestGet as getWars } from "../functions/chancellery/api/wars.js";
import { onRequestPost as join } from "../functions/chancellery/api/join.js";
import { onRequestPost as start } from "../functions/chancellery/api/start.js";
import { onRequestPost as turn } from "../functions/chancellery/api/turn.js";
import { onRequestPost as reflect } from "../functions/chancellery/api/reflect.js";
import { onRequest as teacherGate } from "../functions/chancellery/api/teacher/_middleware.js";
import { onRequestPost as login } from "../functions/chancellery/api/teacher/login.js";
import { onRequestGet as session } from "../functions/chancellery/api/teacher/session.js";
import { onRequestGet as listClasses, onRequestPost as makeClass } from "../functions/chancellery/api/teacher/classes.js";
import { onRequestGet as classTable } from "../functions/chancellery/api/teacher/class.js";
import { onRequestGet as attemptDetail } from "../functions/chancellery/api/teacher/attempt.js";
import { onRequestPost as reset } from "../functions/chancellery/api/teacher/reset.js";
import { onRequestGet as csv } from "../functions/chancellery/api/teacher/csv.js";
import { WARS } from "../functions/_lib/chancellery/wars/index.js";

const ORIGIN = "https://conradgelber.com";

// The slice of the D1 API the handlers use, over node:sqlite.
function fakeD1() {
  const db = new DatabaseSync(":memory:");
  const dir = new URL("../db/chancellery/", import.meta.url);
  for (const f of readdirSync(dir).sort()) db.exec(readFileSync(new URL(f, dir), "utf8"));
  const statement = (sql, args = []) => ({
    bind: (...a) => statement(sql, a),
    first: async () => db.prepare(sql).get(...args) ?? null,
    all: async () => ({ results: db.prepare(sql).all(...args) }),
    run: async () => ({ meta: { changes: Number(db.prepare(sql).run(...args).changes) } }),
  });
  return { prepare: (sql) => statement(sql), batch: async (list) => Promise.all(list.map((s) => s.run())), raw: db };
}

function world() {
  return { CHANCELLERY_DB: fakeD1(), CHANCELLERY_SECRET: "test-secret-not-the-real-one", TEACHER_PASSWORD: "correct horse battery" };
}

function post(path, body, { cookie, origin = ORIGIN } = {}) {
  const headers = { "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.9" };
  if (origin) headers.Origin = origin;
  if (cookie) headers.Cookie = cookie;
  return new Request(ORIGIN + path, { method: "POST", headers, body: JSON.stringify(body) });
}
const get = (path, cookie) => new Request(ORIGIN + path, { headers: cookie ? { Cookie: cookie } : {} });
const call = async (handler, request, env) => { const res = await handler({ request, env, next: () => new Response("next") }); return { res, data: res.headers.get("Content-Type")?.includes("json") ? await res.json() : await res.text() }; };

const WAR = WARS[0];
const HISTORICAL = WAR.turns.map((t) => (t.type === "treaty" ? t.articles.map((a) => a.options.findIndex((o) => o.historical)) : t.choices.findIndex((o) => o.historical)));
const WORST = WAR.turns.map((t) => (t.type === "treaty" ? [2, 0, 2] : 2));
const ESSAY = Array.from({ length: 45 }, (_, i) => "word" + i).join(" ");
const kid = { name: "Ada Lovelace", studentId: "1234567" };

async function teacherCookie(env) {
  const { res } = await call(login, post("/chancellery/api/teacher/login", { password: env.TEACHER_PASSWORD }), env);
  assert.equal(res.status, 200);
  return res.headers.get("Set-Cookie").split(";")[0];
}

async function newClass(env, name = "AP Euro, period 3") {
  const { data } = await call(makeClass, post("/chancellery/api/teacher/classes", { name }), env);
  return data.code;
}

async function playThrough(env, id, choices) {
  let last;
  for (const choice of choices) {
    last = await call(turn, post("/chancellery/api/turn", { ...id, choice }), env);
    assert.equal(last.res.status, 200, JSON.stringify(last.data));
    if (last.data.token) id = { token: last.data.token };
  }
  return { last: last.data, id };
}

test("the wars list shows titles and nothing about answers", async () => {
  const { data } = await call(getWars, get("/chancellery/api/wars"), world());
  assert.equal(data.wars.length, WARS.length);
  const text = JSON.stringify(data);
  for (const secret of ["historical", "effects", "objectives", "flags", "history"]) assert.ok(!text.includes(`"${secret}"`), secret);
});

test("joining needs a real class code, a name and an ID", async () => {
  const env = world();
  const code = await newClass(env);
  assert.equal((await call(join, post("/chancellery/api/join", { ...kid, classCode: "ZZZZZZ" }), env)).res.status, 404);
  assert.equal((await call(join, post("/chancellery/api/join", { name: "", studentId: "1", classCode: code }), env)).res.status, 400);
  const ok = await call(join, post("/chancellery/api/join", { ...kid, classCode: code.toLowerCase() }), env);
  assert.equal(ok.res.status, 200);
  assert.equal(ok.data.className, "AP Euro, period 3");
  assert.deepEqual(ok.data.wars.map((w) => w.graded.status), WARS.map(() => "none"));
  // Requests from another site are refused.
  assert.equal((await call(join, post("/chancellery/api/join", { ...kid, classCode: code }, { origin: "https://evil.example" }), env)).res.status, 400);
});

test("a turn's view never carries effects, objectives or the history", async () => {
  const env = world();
  const { data } = await call(start, post("/chancellery/api/start", { war: WAR.id, mode: "practice" }), env);
  assert.equal(data.phase, "turn");
  assert.equal(data.view.choices.length, 3);
  const text = JSON.stringify(data);
  for (const secret of ["historical", "effects", "flags", "objectives", "history", "check", "target"]) assert.ok(!text.includes(`"${secret}"`), secret);
  assert.ok(!text.includes(WAR.turns[0].history.slice(0, 30)));
  assert.ok(!text.includes(WAR.objectives[0].title));
});

test("a graded run on the historical path with a reflection is a PASS, saved once", async () => {
  const env = world();
  const code = await newClass(env);
  const opened = await call(start, post("/chancellery/api/start", { ...kid, classCode: code, war: WAR.id, mode: "graded" }), env);
  assert.equal(opened.res.status, 200);
  assert.equal(opened.data.mode, "graded");
  const id = { run: opened.data.run };

  const { last } = await playThrough(env, id, HISTORICAL);
  assert.equal(last.phase, "reflect");
  assert.equal(last.comparison.length, 8);
  assert.ok(last.comparison.every((c) => c.matched && c.history));
  assert.match(last.prompt, /^On turn \d /);
  assert.equal(last.verdict, undefined, "no verdict before the reflection");

  // Too short is refused by the server, whatever the browser allowed.
  const short = await call(reflect, post("/chancellery/api/reflect", { ...id, text: "Too short to count." }), env);
  assert.equal(short.res.status, 400);
  assert.equal(short.data.words, 4);

  const done = await call(reflect, post("/chancellery/api/reflect", { ...id, text: ESSAY }), env);
  assert.equal(done.data.phase, "done");
  assert.equal(done.data.verdict.passed, true);
  assert.equal(done.data.verdict.objectives.length, 4);
  assert.ok(done.data.verdict.met >= 3);

  // The attempt is used up: no more turns, no second reflection, and
  // starting again returns the same finished result.
  assert.equal((await call(turn, post("/chancellery/api/turn", { ...id, choice: 0 }), env)).res.status, 409);
  const again = await call(start, post("/chancellery/api/start", { ...kid, classCode: code, war: WAR.id, mode: "graded" }), env);
  assert.equal(again.data.run, id.run);
  assert.equal(again.data.phase, "done");
  assert.equal(env.CHANCELLERY_DB.raw.prepare("SELECT COUNT(*) AS n FROM attempts").get().n, 1);
  const joined = await call(join, post("/chancellery/api/join", { ...kid, classCode: code }), env);
  assert.deepEqual(joined.data.wars[0].graded, { status: "done", passed: true, met: done.data.verdict.met });
});

test("a poor graded run is NOT YET even with a reflection", async () => {
  const env = world();
  const code = await newClass(env);
  const opened = await call(start, post("/chancellery/api/start", { ...kid, classCode: code, war: WAR.id, mode: "graded" }), env);
  const id = { run: opened.data.run };
  await playThrough(env, id, WORST);
  const done = await call(reflect, post("/chancellery/api/reflect", { ...id, text: ESSAY }), env);
  assert.equal(done.data.verdict.passed, false);
  assert.ok(done.data.verdict.met < 3);
  const row = env.CHANCELLERY_DB.raw.prepare("SELECT passed, objectives_met, status FROM attempts").get();
  assert.deepEqual({ ...row }, { passed: 0, objectives_met: done.data.verdict.met, status: "done" });
});

test("a graded run can be resumed, and a turn cannot be played twice", async () => {
  const env = world();
  const code = await newClass(env);
  const opened = await call(start, post("/chancellery/api/start", { ...kid, classCode: code, war: WAR.id, mode: "graded" }), env);
  const id = { run: opened.data.run };
  await playThrough(env, id, HISTORICAL.slice(0, 3));
  const back = await call(start, post("/chancellery/api/start", { ...kid, classCode: code, war: WAR.id, mode: "graded" }), env);
  assert.equal(back.data.run, id.run);
  assert.equal(back.data.view.number, 4);

  // Two requests racing on the same turn: one wins.
  const [a, b] = await Promise.all([
    call(turn, post("/chancellery/api/turn", { ...id, choice: 0 }), env),
    call(turn, post("/chancellery/api/turn", { ...id, choice: 1 }), env),
  ]);
  assert.deepEqual([a.res.status, b.res.status].sort(), [200, 409]);
});

test("one student ID cannot be used under a second name", async () => {
  const env = world();
  const code = await newClass(env);
  await call(start, post("/chancellery/api/start", { ...kid, classCode: code, war: WAR.id, mode: "graded" }), env);
  const thief = { name: "Charles Babbage", studentId: kid.studentId, classCode: code };
  assert.equal((await call(join, post("/chancellery/api/join", thief), env)).res.status, 409);
  assert.equal((await call(start, post("/chancellery/api/start", { ...thief, war: WAR.id, mode: "graded" }), env)).res.status, 409);
  // The same student, typed with different capitals, is still themselves.
  assert.equal((await call(join, post("/chancellery/api/join", { ...kid, name: "ada lovelace", classCode: code }), env)).res.status, 200);
});

test("practice runs are never stored, and their state cannot be edited", async () => {
  const env = world();
  const opened = await call(start, post("/chancellery/api/start", { war: WAR.id, mode: "practice" }), env);
  assert.equal(opened.data.mode, "practice");
  const { last, id } = await playThrough(env, { token: opened.data.token }, HISTORICAL);
  assert.equal(last.phase, "reflect");

  const skipped = await call(reflect, post("/chancellery/api/reflect", { ...id, skip: true }), env);
  assert.equal(skipped.data.verdict.passed, false, "no reflection, no pass");
  const done = await call(reflect, post("/chancellery/api/reflect", { ...id, text: ESSAY }), env);
  assert.equal(done.data.verdict.passed, true);
  assert.equal(done.data.mode, "practice");
  assert.equal(env.CHANCELLERY_DB.raw.prepare("SELECT COUNT(*) AS n FROM attempts").get().n, 0);

  // A token with a tampered state is refused.
  const [payload, sig] = opened.data.token.split(".");
  const forged = JSON.parse(Buffer.from(payload, "base64url").toString());
  forged.state.meters.army = 100;
  const bad = Buffer.from(JSON.stringify(forged)).toString("base64url") + "." + sig;
  assert.equal((await call(turn, post("/chancellery/api/turn", { token: bad, choice: 0 }), env)).res.status, 410);
});

test("the teacher endpoints are locked without the password", async () => {
  const env = world();
  for (const path of ["classes", "class", "attempt", "reset", "csv", "logout"]) {
    const { res } = await call(teacherGate, get("/chancellery/api/teacher/" + path), env);
    assert.equal(res.status, 401, path);
  }
  assert.equal((await call(session, get("/chancellery/api/teacher/session"), env)).data.signedIn, false);
  const wrong = await call(login, post("/chancellery/api/teacher/login", { password: "guess" }), env);
  assert.equal(wrong.res.status, 401);
  assert.equal(wrong.res.headers.get("Set-Cookie"), null);

  const cookie = await teacherCookie(env);
  assert.match(cookie, /^__Secure-chancellery-teacher=/);
  assert.equal((await call(teacherGate, get("/chancellery/api/teacher/classes", cookie), env)).data, "next");
  assert.equal((await call(session, get("/chancellery/api/teacher/session", cookie), env)).data.signedIn, true);

  // A forged cookie, and a cookie from before a password change, do not work.
  assert.equal((await call(teacherGate, get("/chancellery/api/teacher/classes", cookie.slice(0, -2) + "xx"), env)).res.status, 401);
  assert.equal((await call(teacherGate, get("/chancellery/api/teacher/classes", cookie), { ...env, TEACHER_PASSWORD: "a new password" })).res.status, 401);
  // No password set at all: closed.
  assert.equal((await call(teacherGate, get("/chancellery/api/teacher/classes", cookie), { ...env, TEACHER_PASSWORD: undefined })).res.status, 503);
});

test("ten wrong passwords lock that address out for a while", async () => {
  const env = world();
  for (let i = 0; i < 10; i++) assert.equal((await call(login, post("/chancellery/api/teacher/login", { password: "guess" + i }), env)).res.status, 401);
  assert.equal((await call(login, post("/chancellery/api/teacher/login", { password: env.TEACHER_PASSWORD }), env)).res.status, 429);
});

test("the dashboard shows the class table, the turns and the CSV, and can reset a student", async () => {
  const env = world();
  const code = await newClass(env);
  const opened = await call(start, post("/chancellery/api/start", { ...kid, classCode: code, war: WAR.id, mode: "graded" }), env);
  const id = { run: opened.data.run };
  await playThrough(env, id, HISTORICAL);
  const tricky = '=HYPERLINK("http://x") said "hello", ' + ESSAY;
  await call(reflect, post("/chancellery/api/reflect", { ...id, text: tricky }), env);
  await call(start, post("/chancellery/api/start", { name: "Grace Hopper", studentId: "7654321", classCode: code, war: WAR.id, mode: "graded" }), env);

  const list = await call(listClasses, get("/chancellery/api/teacher/classes"), env);
  assert.deepEqual({ ...list.data.classes[0], created_at: 0 }, { code, name: "AP Euro, period 3", created_at: 0, attempts: 2, students: 2, finished: 1, passed: 1 });

  const table = await call(classTable, get("/chancellery/api/teacher/class?code=" + code), env);
  assert.deepEqual(table.data.rows.map((r) => [r.name, r.studentId, r.war, r.result, r.objectivesMet]), [
    ["Ada Lovelace", "1234567", WAR.title, "PASS", 4],
    ["Grace Hopper", "7654321", WAR.title, "IN PROGRESS", null],
  ]);
  assert.equal(table.data.rows[0].reflection, tricky);

  const detail = await call(attemptDetail, get("/chancellery/api/teacher/attempt?id=" + id.run), env);
  assert.equal(detail.data.turns.length, 8);
  assert.equal(detail.data.turns[3].chose, WAR.turns[3].choices[HISTORICAL[3]].label);
  assert.ok(detail.data.turns.every((t) => t.matchedHistory && t.meters.length === 4));

  const file = await call(csv, get("/chancellery/api/teacher/csv?code=" + code), env);
  assert.match(file.res.headers.get("Content-Disposition"), new RegExp(`attachment; filename="chancellery-${code}.csv"`));
  const lines = file.data.replace(/^﻿/, "").trim().split("\r\n");
  assert.equal(lines.length, 3);
  assert.equal(lines[0], '"Class","Class code","Name","Student ID","War","Result","Objectives met","Objectives","Date (Eastern)","Reflection"');
  assert.ok(lines[1].startsWith(`"AP Euro, period 3","${code}","Ada Lovelace","1234567","${WAR.title}","PASS","4 of 4",`));
  assert.ok(lines[1].includes(`"'=HYPERLINK(""http://x"") said ""hello"", `), "formulas are defused and quotes doubled");
  assert.ok(lines[2].includes('"IN PROGRESS"'));

  // Reset: the row goes, and the student gets a fresh graded attempt.
  assert.equal((await call(reset, post("/chancellery/api/teacher/reset", { id: id.run }), env)).data.reset, true);
  assert.equal((await call(turn, post("/chancellery/api/turn", { ...id, choice: 0 }), env)).res.status, 404);
  const fresh = await call(start, post("/chancellery/api/start", { ...kid, classCode: code, war: WAR.id, mode: "graded" }), env);
  assert.notEqual(fresh.data.run, id.run);
  assert.equal(fresh.data.view.number, 1);
});

test("without its secrets the game answers 503 instead of running", async () => {
  const { res } = await call(start, post("/chancellery/api/start", { war: WAR.id, mode: "practice" }), {});
  assert.equal(res.status, 503);
});
