// POST /chancellery/api/teacher/logout

import { json, fail, gameOrigin, clearTeacherCookie } from "../../../_lib/chancellery/server.js";

export async function onRequestPost({ request, env }) {
  if (!(await gameOrigin(request, env))) return fail("Bad request.");
  return json({ signedIn: false }, 200, { "Set-Cookie": clearTeacherCookie });
}
