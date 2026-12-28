// Takes one snapshot of homelab readings and stores it. It sits outside the hub's sign-in because a
// machine calls it, so it does as little as possible: one secret, one method, one shape (numbers
// and true or false only, see _lib/map-stats.js), a small body, and at most one every 20 seconds.
// It never answers with any content. Without the secret it is the site's own 404, and the
// database isn't touched. MAP_STATS_KEY is a Pages secret.

import { saveSnapshot, validSnapshot } from "./_lib/map-stats.js";

const MAX_BYTES = 4096, MIN_GAP_MS = 20_000, MIN_KEY = 32;
const empty = (status) => new Response(null, { status, headers: { "Cache-Control": "private, no-store" } });
const digest = async (s) => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));

// Compares hashes, so neither the length nor the first wrong letter shows in the timing.
async function allowed(request, env) {
  const key = env.MAP_STATS_KEY, sent = /^Bearer (\S+)$/.exec(request.headers.get("Authorization") || "")?.[1];
  if (typeof key !== "string" || key.length < MIN_KEY || !sent) return false;
  const [a, b] = await Promise.all([digest(key), digest(sent)]);
  return a.reduce((diff, byte, i) => diff | (byte ^ b[i]), 0) === 0;
}

// The body as text, or null as soon as it goes over the limit.
async function smallBody(request) {
  if (Number(request.headers.get("Content-Length")) > MAX_BYTES) return null;
  const decoder = new TextDecoder(), reader = request.body?.getReader();
  let text = "", size = 0;
  if (!reader) return text;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    size += value.byteLength;
    if (size > MAX_BYTES) { await reader.cancel(); return null; }
    text += decoder.decode(value, { stream: true });
  }
}

export async function onRequest({ request, env }) {
  if (request.method !== "POST" || !(await allowed(request, env))) return env.ASSETS.fetch(new URL("/__not_found__", request.url));
  try {
    const text = await smallBody(request);
    if (text === null) return empty(413);
    let doc = null;
    try { doc = JSON.parse(text); } catch { /* refused below */ }
    if (!validSnapshot(doc)) return empty(400);
    const now = Date.now();
    const recent = await env.DB.prepare("SELECT 1 FROM map_stats WHERE at > ?1 AND at <= ?2 LIMIT 1").bind(now - MIN_GAP_MS, now).first();
    if (recent) return empty(429);
    await saveSnapshot(env.DB, doc, now);
    return empty(204);
  } catch { return empty(503); }
}
