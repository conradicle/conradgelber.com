// POST /chancellery/api/turn { run | token, choice }
// Plays one turn on the server and returns what happened and what is next.
// `run` is a graded attempt's id; `token` is a signed practice run.

import {
  json, fail, notReady, ready, readBody, WAR_BY_ID, phaseView, publicResult, advance,
  practiceToken, readPracticeToken, loadAttempt, saveTurn,
} from "../../_lib/chancellery/server.js";
import { isOver } from "../../_lib/chancellery/engine.js";

function step(scenario, run, choice) {
  if (isOver(scenario, run.state)) return { error: "This war is already over." };
  try {
    return advance(scenario, run, choice);
  } catch {
    return { error: "Pick one of the choices." };
  }
}

export async function onRequestPost({ request, env }) {
  if (!ready(env)) return notReady();
  const body = await readBody(request, env);
  if (!body) return fail("Bad request.");

  if (body.token !== undefined) {
    const payload = await readPracticeToken(env, body.token);
    if (!payload) return fail("This practice run has expired. Start a new one.", 410);
    const scenario = WAR_BY_ID[payload.state.war];
    const next = step(scenario, payload, body.choice);
    if (next.error) return fail(next.error);
    return json({ token: await practiceToken(env, next.run), result: publicResult(next.result), ...phaseView(scenario, next.run, "practice") });
  }

  const attempt = await loadAttempt(env, body.run);
  if (!attempt) return fail("That attempt was not found. It may have been reset by your teacher.", 404);
  const scenario = WAR_BY_ID[attempt.row.war];
  if (!scenario) return fail("Unknown war.", 404);
  const next = step(scenario, attempt.run, body.choice);
  if (next.error) return fail(next.error, 409);
  if (!(await saveTurn(env, attempt.row, next.run, isOver(scenario, next.run.state)))) {
    return fail("That turn was already played, perhaps in another tab. Reload the page to continue.", 409);
  }
  return json({ run: attempt.row.id, result: publicResult(next.result), ...phaseView(scenario, next.run, "graded") });
}
