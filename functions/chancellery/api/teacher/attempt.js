// GET /chancellery/api/teacher/attempt?id=...: one student's graded attempt,
// turn by turn.

import { json, fail, loadAttempt, WAR_BY_ID } from "../../../_lib/chancellery/server.js";
import { attemptDetail } from "../../../_lib/chancellery/teacher.js";

export async function onRequestGet({ request, env }) {
  const attempt = await loadAttempt(env, new URL(request.url).searchParams.get("id"));
  if (!attempt) return fail("Attempt not found.", 404);
  const scenario = WAR_BY_ID[attempt.row.war];
  if (!scenario) return fail("That war is no longer in the game.", 404);
  return json(attemptDetail(scenario, attempt));
}
