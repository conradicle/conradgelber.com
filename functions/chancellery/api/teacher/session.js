// GET /chancellery/api/teacher/session: is a teacher signed in?

import { json, isTeacher } from "../../../_lib/chancellery/server.js";

export async function onRequestGet({ request, env }) {
  return json({ signedIn: await isTeacher(request, env) });
}
