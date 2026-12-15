// POST /chancellery/api/reflect { run | token, text }
// Takes the end-of-game reflection, checks its length on the server, works
// out the objectives and returns PASS or NOT YET. A graded result is saved;
// a practice result is not. Practice may send { skip: true } to see the
// objectives without writing.

import {
  json, fail, notReady, ready, readBody, WAR_BY_ID, phaseView, checkReflection,
  readPracticeToken, loadAttempt, saveVerdict,
} from "../../_lib/chancellery/server.js";
import { isOver } from "../../_lib/chancellery/engine.js";

export async function onRequestPost({ request, env }) {
  if (!ready(env)) return notReady();
  const body = await readBody(request, env);
  if (!body) return fail("Bad request.");

  if (body.token !== undefined) {
    const payload = await readPracticeToken(env, body.token);
    if (!payload) return fail("This practice run has expired. Start a new one.", 410);
    const scenario = WAR_BY_ID[payload.state.war];
    if (!isOver(scenario, payload.state)) return fail("Finish all eight turns first.", 409);
    let reflection = "";
    if (!body.skip) {
      const checked = checkReflection(body.text);
      if (checked.error) return fail(checked.error, 400, { words: checked.words });
      reflection = checked.reflection;
    }
    return json(phaseView(scenario, { ...payload, reflection }, "practice"));
  }

  const attempt = await loadAttempt(env, body.run);
  if (!attempt) return fail("That attempt was not found. It may have been reset by your teacher.", 404);
  const scenario = WAR_BY_ID[attempt.row.war];
  if (!scenario) return fail("Unknown war.", 404);
  if (attempt.row.status === "playing") return fail("Finish all eight turns first.", 409);
  if (attempt.row.status === "reflecting") {
    const checked = checkReflection(body.text);
    if (checked.error) return fail(checked.error, 400, { words: checked.words });
    attempt.run.reflection = checked.reflection;
    if (!(await saveVerdict(env, attempt.row, scenario, attempt.run))) {
      return fail("This attempt was already submitted. Reload the page to see the result.", 409);
    }
  }
  return json({ run: attempt.row.id, ...phaseView(scenario, attempt.run, "graded") });
}
