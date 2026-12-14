// Everything under /chancellery/api/teacher needs the teacher's session,
// except signing in and asking whether one is signed in. This is its own
// lock: the hub's PIN and session play no part in it.

import { fail, isTeacher, teacherReady } from "../../../_lib/chancellery/server.js";

const OPEN = new Set(["login", "session"]);

export async function onRequest({ request, env, next }) {
  if (!teacherReady(env)) return fail("The teacher dashboard is not set up on this deployment.", 503);
  const last = new URL(request.url).pathname.replace(/\/+$/, "").split("/").pop();
  if (OPEN.has(last)) return next();
  if (!(await isTeacher(request, env))) return fail("Signed out.", 401);
  return next();
}
