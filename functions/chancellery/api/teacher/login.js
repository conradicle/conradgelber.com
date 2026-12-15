// POST /chancellery/api/teacher/login { password }
// The password is the TEACHER_PASSWORD secret. Wrong tries are rate limited.

import {
  json, fail, readBody, passwordMatches, newTeacherCookie, newDeviceCookie, reserveLogin, clearLoginTries,
} from "../../../_lib/chancellery/server.js";

export async function onRequestPost({ request, env }) {
  const body = await readBody(request, env);
  if (!body) return fail("Bad request.");
  const { allowed, retryMs } = await reserveLogin(request, env);
  if (!allowed) {
    const minutes = Math.max(1, Math.ceil(retryMs / 60000));
    return fail(`Too many tries. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`, 429);
  }
  if (!(await passwordMatches(env, body.password))) return fail("That password is not right.", 401);
  await clearLoginTries(request, env);
  const res = json({ signedIn: true });
  res.headers.append("Set-Cookie", await newTeacherCookie(env));
  res.headers.append("Set-Cookie", await newDeviceCookie(env));
  return res;
}
