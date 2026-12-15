// GET /api/player: gives this browser a player ID (see lib/player.js) if it has no valid one.
import { newPlayerCookie, readPlayer } from '../lib/player.js';

export function handlePlayer(req, res, env = process.env) {
  const answer = (status) => {
    res.writeHead(status);
    res.end();
  };
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return answer(405);
  if (!env.PLAYER_SECRET) return answer(503);
  if (!readPlayer(req.headers.cookie, env.PLAYER_SECRET)) res.setHeader('Set-Cookie', newPlayerCookie(env.PLAYER_SECRET));
  answer(204);
}

export default (req, res) => handlePlayer(req, res);
