// Chancellery on play.conradgelber.com: its requests come through Vercel with
// a secret. Covers who is let in, whose password tries are counted, and that
// the secret alone opens nothing.
import test from "node:test";
import assert from "node:assert/strict";

import { ORIGIN, world, call } from "./helpers/chancellery.mjs";
import { onRequestPost as join } from "../functions/chancellery/api/join.js";
import { onRequestPost as start } from "../functions/chancellery/api/start.js";
import { onRequestPost as turn } from "../functions/chancellery/api/turn.js";
import { onRequestPost as reflect } from "../functions/chancellery/api/reflect.js";
import { onRequest as teacherGate } from "../functions/chancellery/api/teacher/_middleware.js";
import { onRequestPost as login } from "../functions/chancellery/api/teacher/login.js";
import { onRequestPost as logout } from "../functions/chancellery/api/teacher/logout.js";
import { onRequestPost as makeClass } from "../functions/chancellery/api/teacher/classes.js";
import { onRequestPost as reset } from "../functions/chancellery/api/teacher/reset.js";
import { sameOrigin } from "../functions/_lib/auth.js";
import { WARS } from "../functions/_lib/chancellery/wars/index.js";

const PLAY = "https://play.conradgelber.com";
const SECRET = "test-relay-secret";
const VERCEL = "198.51.100.1";
const SCHOOL = "203.0.113.50";
const kid = { name: "Ada Lovelace", studentId: "1234567" };
const ESSAY = Array.from({ length: 45 }, (_, i) => "word" + i).join(" ");

const playWorld = () => ({ ...world(), RELAY_SECRET: SECRET });

/** A POST as it reaches the Function: from Vercel's address, with what Vercel adds. */
function post(path, body, { secret = SECRET, origin = PLAY, visitor = SCHOOL, ip = VERCEL, cookie } = {}) {
  const headers = { "Content-Type": "application/json", "CF-Connecting-IP": ip, Origin: origin };
  if (secret) headers["x-relay-secret"] = secret;
  if (visitor) headers["x-vercel-forwarded-for"] = visitor;
  if (cookie) headers.Cookie = cookie;
  return new Request(ORIGIN + "/chancellery/api/" + path, { method: "POST", headers, body: JSON.stringify(body) });
}
const signIn = (env, password, options) => call(login, post("teacher/login", { password }, options), env);
const cookies = (res) => res.headers.getSetCookie();
const pair = (cookie) => cookie.split(";")[0];

test("every POST works from play.conradgelber.com with the secret, and none without it", async () => {
  const env = playWorld();
  const { data: made } = await call(makeClass, post("teacher/classes", { name: "Period 3" }), env);
  assert.ok(made.code);
  const student = { ...kid, classCode: made.code };
  assert.equal((await call(join, post("join", student), env)).res.status, 200);
  const { data: opened } = await call(start, post("start", { ...student, war: WARS[0].id, mode: "graded" }), env);
  let last = opened;
  for (const t of WARS[0].turns) last = (await call(turn, post("turn", { run: opened.run, choice: t.type === "treaty" ? [0, 0, 0] : 0 }), env)).data;
  assert.equal(last.phase, "reflect");
  assert.equal((await call(reflect, post("reflect", { run: opened.run, text: ESSAY }), env)).data.phase, "done");
  assert.equal((await signIn(env, env.TEACHER_PASSWORD)).res.status, 200);
  assert.equal((await call(logout, post("teacher/logout", {}), env)).res.status, 200);
  assert.equal((await call(reset, post("teacher/reset", { id: opened.run }), env)).data.reset, true);

  const handlers = { join, start, turn, reflect, "teacher/login": login, "teacher/logout": logout, "teacher/classes": makeClass, "teacher/reset": reset };
  for (const [path, handler] of Object.entries(handlers)) {
    const body = { ...student, war: WARS[0].id, mode: "graded", password: env.TEACHER_PASSWORD };
    for (const [why, request, world] of [
      ["no secret", post(path, body, { secret: null }), env],
      ["a wrong secret", post(path, body, { secret: "wrong" }), env],
      ["another site", post(path, body, { origin: "https://evil.example" }), env],
      ["no secret set up", post(path, body), { ...env, RELAY_SECRET: undefined }],
    ]) assert.equal((await call(handler, request, world)).res.status, 400, `${path}, ${why}`);
  }
});

test("conradgelber.com itself still needs no secret", async () => {
  const env = playWorld();
  assert.equal((await signIn(env, env.TEACHER_PASSWORD, { secret: null, origin: ORIGIN })).res.status, 200);
});

test("the private hub still refuses play.conradgelber.com", () => {
  assert.equal(sameOrigin(post("join", {})), false);
});

test("wrong passwords are counted by visitor through Vercel, and by connection otherwise", async () => {
  const env = playWorld();
  for (let i = 0; i < 10; i++) assert.equal((await signIn(env, "guess")).res.status, 401);
  assert.equal((await signIn(env, env.TEACHER_PASSWORD)).res.status, 429);
  assert.equal((await signIn(env, "guess", { visitor: "203.0.113.51" })).res.status, 401, "another visitor");

  // Without the secret, the visitor header is only something the visitor typed.
  const direct = { origin: ORIGIN, ip: "203.0.113.99" };
  for (let i = 0; i < 10; i++) assert.equal((await signIn(env, "guess", { ...direct, secret: i % 2 ? "wrong" : null, visitor: "192.0.2." + i })).res.status, 401);
  assert.equal((await signIn(env, "guess", { ...direct, secret: "wrong", visitor: "192.0.2.77" })).res.status, 429);

  // One home's IPv6 addresses count together.
  for (let i = 0; i < 10; i++) await signIn(env, "guess", { visitor: "2001:db8:1:2::" + i });
  assert.equal((await signIn(env, "guess", { visitor: "2001:db8:1:2:aaaa::1" })).res.status, 429);
});

test("twenty guesses sent at once get ten tries", async () => {
  const env = playWorld();
  const all = await Promise.all(Array.from({ length: 20 }, () => signIn(env, "guess")));
  const statuses = all.map(({ res }) => res.status);
  assert.equal(statuses.filter((s) => s === 401).length, 10);
  assert.equal(statuses.filter((s) => s === 429).length, 10);
});

test("a student's wrong guesses cannot lock the teacher's own browser out", async () => {
  const env = playWorld();
  const first = await signIn(env, env.TEACHER_PASSWORD);
  const device = cookies(first.res).find((c) => c.startsWith("__Secure-chancellery-device="));
  assert.match(device, /; Path=\/chancellery\/api\/teacher; Max-Age=15552000; HttpOnly; Secure; SameSite=Strict$/);
  for (let i = 0; i < 10; i++) await signIn(env, "guess");
  assert.equal((await signIn(env, env.TEACHER_PASSWORD)).res.status, 429, "a browser never signed in on waits");
  assert.equal((await signIn(env, env.TEACHER_PASSWORD, { cookie: pair(device) })).res.status, 200);
  // It is not a way around the limit, and a made-up one is ignored.
  for (let i = 0; i < 10; i++) assert.equal((await signIn(env, "guess", { cookie: pair(device) })).res.status, 401);
  assert.equal((await signIn(env, "guess", { cookie: pair(device) })).res.status, 429);
  assert.equal((await signIn(env, "guess", { cookie: pair(device).slice(0, -2) + "xx" })).res.status, 429);
  // Changing the password forgets every browser.
  assert.equal((await signIn({ ...env, TEACHER_PASSWORD: "a new password" }, "a new password", { cookie: pair(device) })).res.status, 429);
});

test("nothing but a real session opens the teacher's pages", async (t) => {
  const env = playWorld();
  t.mock.timers.enable({ apis: ["Date"], now: Date.now() - 13 * 3600000 });
  const expired = pair(cookies((await signIn(env, env.TEACHER_PASSWORD)).res).find((c) => c.startsWith("__Secure-chancellery-teacher=")));
  t.mock.timers.reset();
  const signed = cookies((await signIn(env, env.TEACHER_PASSWORD)).res);
  const teacherCookie = pair(signed.find((c) => c.startsWith("__Secure-chancellery-teacher=")));
  const deviceCookie = pair(signed.find((c) => c.startsWith("__Secure-chancellery-device=")));
  const value = (c) => c.slice(c.indexOf("=") + 1);
  const get = (path, cookie) => new Request(`${ORIGIN}/chancellery/api/teacher/${path}`, { headers: { "x-relay-secret": SECRET, "x-vercel-forwarded-for": SCHOOL, ...(cookie ? { Cookie: cookie } : {}) } });
  const bad = {
    "no cookie, only the relay secret": undefined,
    "an altered cookie": teacherCookie.slice(0, -2) + "xx",
    "an expired cookie": expired,
    "an expired cookie given a new date": expired.replace(/=\d{13}/, "=" + (Date.now() + 3600000)),
    "the device cookie": deviceCookie,
    "the device cookie's value as a session": `__Secure-chancellery-teacher=${value(deviceCookie)}`,
  };
  for (const path of ["class", "classes", "attempt", "csv", "reset", "logout"]) {
    for (const [why, cookie] of Object.entries(bad)) assert.equal((await call(teacherGate, get(path, cookie), env)).res.status, 401, `${path}: ${why}`);
    assert.equal((await call(teacherGate, get(path, teacherCookie), env)).data, "next");
  }
});
