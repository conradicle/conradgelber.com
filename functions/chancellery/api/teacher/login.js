// POST /chancellery/api/teacher/login { password }
// The password is the TEACHER_PASSWORD secret. Wrong tries are rate limited.

import {
  json, fail, readBody, passwordMatches, newTeacherCookie, loginWait, noteLoginFailure, clearLoginFailures,
} from "../../../_lib/chancellery/server.js";

export async function onRequestPost({ request, env }) {
  const body = await readBody(request);
  if (!body) return fail("Bad request.");
  const wait = await loginWait(request, env);
  if (wait > 0) {
    const minutes = Math.max(1, Math.ceil(wait / 60000));
    return fail(`Too many tries. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`, 429);
  }
  if (!(await passwordMatches(env, body.password))) {
    await noteLoginFailure(request, env);
    return fail("That password is not right.", 401);
  }
  await clearLoginFailures(request, env);
  return json({ signedIn: true }, 200, { "Set-Cookie": await newTeacherCookie(env) });
}
