// GET /chancellery/api/teacher/class?code=ABC234: one class's table.

import { json, fail, cleanCode, findClass } from "../../../_lib/chancellery/server.js";
import { classRows } from "../../../_lib/chancellery/teacher.js";

export async function onRequestGet({ request, env }) {
  const code = cleanCode(new URL(request.url).searchParams.get("code"));
  const cls = code && (await findClass(env, code));
  if (!cls) return fail("Class not found.", 404);
  return json({ class: cls, rows: await classRows(env, code) });
}
