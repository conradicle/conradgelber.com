// POST /chancellery/api/join { name, studentId, classCode }
// Checks the class code and says where the student stands in each war.

import {
  json, fail, notReady, ready, readBody, cleanCode, cleanStudent, findClass, idTakenByOther, ID_TAKEN, WARS,
} from "../../_lib/chancellery/server.js";
import { publicInfo } from "../../_lib/chancellery/engine.js";

export async function onRequestPost({ request, env }) {
  if (!ready(env)) return notReady();
  const body = await readBody(request, env);
  if (!body) return fail("Bad request.");
  const student = cleanStudent(body);
  if (student.error) return fail(student.error);
  const code = cleanCode(body.classCode);
  const cls = code && (await findClass(env, code));
  if (!cls) return fail("That class code was not found. Check it with your teacher.", 404);
  if (await idTakenByOther(env, code, student)) return fail(ID_TAKEN, 409);

  const rows = await env.CHANCELLERY_DB
    .prepare("SELECT war, status, passed, objectives_met FROM attempts WHERE class_code = ? AND student_id = ?")
    .bind(code, student.studentId)
    .all();
  const byWar = Object.fromEntries(rows.results.map((r) => [r.war, r]));
  return json({
    className: cls.name,
    classCode: code,
    student,
    wars: WARS.map((w) => {
      const a = byWar[w.id];
      return {
        ...publicInfo(w),
        graded: a ? { status: a.status, passed: a.status === "done" ? Boolean(a.passed) : undefined, met: a.status === "done" ? a.objectives_met : undefined } : { status: "none" },
      };
    }),
  });
}
