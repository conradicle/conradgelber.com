// POST /chancellery/api/start { war, mode, name, studentId, classCode }
// mode "practice": a new run that is never stored (no class needed).
// mode "graded": opens the student's one graded attempt at this war, or
// returns it where they left off, or its result if it is finished.

import {
  json, fail, notReady, ready, readBody, cleanCode, cleanStudent, findClass, idTakenByOther, ID_TAKEN,
  WAR_BY_ID, phaseView, practiceToken, openAttempt,
} from "../../_lib/chancellery/server.js";
import { newState } from "../../_lib/chancellery/engine.js";

export async function onRequestPost({ request, env }) {
  if (!ready(env)) return notReady();
  const body = await readBody(request, env);
  if (!body) return fail("Bad request.");
  const scenario = WAR_BY_ID[body.war];
  if (!scenario) return fail("Unknown war.", 404);

  if (body.mode === "practice") {
    const run = { state: newState(scenario), prompt: null, reflection: null };
    return json({ token: await practiceToken(env, run), ...phaseView(scenario, run, "practice") });
  }
  if (body.mode !== "graded") return fail("Bad request.");

  const student = cleanStudent(body);
  if (student.error) return fail(student.error);
  const code = cleanCode(body.classCode);
  if (!code || !(await findClass(env, code))) return fail("That class code was not found. Check it with your teacher.", 404);
  if (await idTakenByOther(env, code, student)) return fail(ID_TAKEN, 409);

  const attempt = await openAttempt(env, code, student, scenario);
  if (attempt.error) return fail(attempt.error, 409);
  return json({ run: attempt.row.id, ...phaseView(scenario, attempt.run, "graded") });
}
