// POST /chancellery/api/teacher/logout

import { json, fail, sameOrigin, clearTeacherCookie } from "../../../_lib/chancellery/server.js";

export function onRequestPost({ request }) {
  if (!sameOrigin(request)) return fail("Bad request.");
  return json({ signedIn: false }, 200, { "Set-Cookie": clearTeacherCookie });
}
