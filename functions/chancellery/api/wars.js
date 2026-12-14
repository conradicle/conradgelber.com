// GET /chancellery/api/wars: the wars on offer, for the picker. Titles and
// blurbs only; nothing about choices, objectives or outcomes.

import { json, notReady, ready, WARS } from "../../_lib/chancellery/server.js";
import { publicInfo } from "../../_lib/chancellery/engine.js";

export function onRequestGet({ env }) {
  if (!ready(env)) return notReady();
  return json({ wars: WARS.map(publicInfo) });
}
