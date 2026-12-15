// POST /chancellery/api/teacher/reset { id }
// Deletes one graded attempt so that student can play that war again.

import { json, fail, readBody, loadAttempt } from "../../../_lib/chancellery/server.js";

export async function onRequestPost({ request, env }) {
  const body = await readBody(request, env);
  if (!body) return fail("Bad request.");
  const attempt = await loadAttempt(env, body.id);
  if (!attempt) return fail("Attempt not found.", 404);
  await env.CHANCELLERY_DB.prepare("DELETE FROM attempts WHERE id = ?").bind(attempt.row.id).run();
  return json({ reset: true });
}
