// GET  /chancellery/api/teacher/classes: every class with its counts.
// POST /chancellery/api/teacher/classes { name }: makes a class and its code.

import { json, fail, readBody, newClassCode } from "../../../_lib/chancellery/server.js";

const MAX_CLASSES = 200;

export async function onRequestGet({ env }) {
  const rows = await env.CHANCELLERY_DB
    .prepare(
      `SELECT c.code, c.name, c.created_at,
              COUNT(a.id) AS attempts,
              COUNT(DISTINCT a.student_id) AS students,
              COALESCE(SUM(a.status = 'done'), 0) AS finished,
              COALESCE(SUM(a.passed = 1), 0) AS passed
       FROM classes c LEFT JOIN attempts a ON a.class_code = c.code
       GROUP BY c.code ORDER BY c.created_at DESC`
    )
    .all();
  return json({ classes: rows.results });
}

export async function onRequestPost({ request, env }) {
  const body = await readBody(request, env);
  if (!body) return fail("Bad request.");
  const name = String(body.name ?? "").replace(/\s+/g, " ").trim();
  if (name.length < 1 || name.length > 60) return fail("Give the class a name of up to 60 characters.");
  const db = env.CHANCELLERY_DB;
  if ((await db.prepare("SELECT COUNT(*) AS n FROM classes").first()).n >= MAX_CLASSES) return fail("There are too many classes. Ask Conrad to clear old ones.", 409);
  for (let i = 0; i < 5; i++) {
    const code = newClassCode();
    const res = await db.prepare("INSERT INTO classes (code, name, created_at) VALUES (?, ?, ?) ON CONFLICT (code) DO NOTHING").bind(code, name, Date.now()).run();
    if (res.meta.changes === 1) return json({ code, name }, 201);
  }
  return fail("Could not make a class code. Try again.", 500);
}
