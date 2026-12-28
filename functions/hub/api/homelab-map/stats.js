// GET /hub/api/homelab-map/stats: the latest reading from each box, or sample readings while
// nothing real has been stored. Reading is all it does.
// The session check is in functions/hub/_middleware.js.

import { json } from "../../../_lib/auth.js";
import { loadStats } from "../../../_lib/map-stats.js";
import { sampleStats } from "../../../_lib/map-sample.js";

export async function onRequestGet({ env }) {
  const now = Date.now();
  // A database error is an error. It must never turn into sample numbers.
  try { return json((await loadStats(env.DB, now)) || sampleStats(now)); } catch { return json({ error: "unavailable" }, 503); }
}
