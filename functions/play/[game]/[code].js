// Room links for the Wire's games: /play/<game>/<CODE> (e.g. /play/fronts/K7Q2)
// serves that game's page, /play/<game>/, which reads the code from the URL.
// Anything else under /play/<game>/ is a normal file and passes through.
import { GAME_IDS, cleanCode } from "../../../wire/protocol.js";

export async function onRequestGet({ request, env, params, next }) {
  const { game, code } = params;
  if (!GAME_IDS.includes(game) || cleanCode(code) !== code) return next();
  const page = await env.ASSETS.fetch(new URL(`/play/${game}/`, request.url));
  return new Response(page.body, { status: page.status, headers: page.headers });
}
