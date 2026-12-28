// What the Chancellery and homelab map tests need: a stand-in for D1 and a way
// to call a Function.
import { readFileSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

export const ORIGIN = "https://conradgelber.com";

// The slice of the D1 API the handlers use, over node:sqlite.
export function fakeD1(migrations = "../../db/chancellery/") {
  const db = new DatabaseSync(":memory:");
  const dir = new URL(migrations, import.meta.url);
  for (const f of readdirSync(dir).sort()) db.exec(readFileSync(new URL(f, dir), "utf8"));
  const statement = (sql, args = []) => ({
    bind: (...a) => statement(sql, a),
    first: async () => db.prepare(sql).get(...args) ?? null,
    all: async () => ({ results: db.prepare(sql).all(...args) }),
    run: async () => ({ meta: { changes: Number(db.prepare(sql).run(...args).changes) } }),
  });
  return { prepare: (sql) => statement(sql), batch: async (list) => Promise.all(list.map((s) => s.run())), raw: db };
}

export function world() {
  return { CHANCELLERY_DB: fakeD1(), CHANCELLERY_SECRET: "test-secret-not-the-real-one", TEACHER_PASSWORD: "correct horse battery" };
}

export const call = async (handler, request, env) => { const res = await handler({ request, env, next: () => new Response("next") }); return { res, data: res.headers.get("Content-Type")?.includes("json") ? await res.json() : await res.text() }; };
