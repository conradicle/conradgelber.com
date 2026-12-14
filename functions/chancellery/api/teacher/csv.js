// GET /chancellery/api/teacher/csv?code=ABC234: the class table as a CSV
// download.

import { fail, cleanCode, findClass } from "../../../_lib/chancellery/server.js";
import { classRows, toCsv } from "../../../_lib/chancellery/teacher.js";
import { privateHeaders } from "../../../_lib/auth.js";

export async function onRequestGet({ request, env }) {
  const code = cleanCode(new URL(request.url).searchParams.get("code"));
  const cls = code && (await findClass(env, code));
  if (!cls) return fail("Class not found.", 404);
  const headers = privateHeaders(new Headers({
    "Content-Type": "text/csv; charset=utf-8",
    "Content-Disposition": `attachment; filename="chancellery-${code}.csv"`,
  }));
  return new Response(toCsv(cls, await classRows(env, code)), { headers });
}
