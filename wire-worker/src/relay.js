// Requests that arrive through play.conradgelber.com's relay (play-site/).
// The relay proves itself with a secret both sides hold (a Worker secret here,
// never in this repo) and says which player and address it speaks for. Without
// the secret those headers mean nothing.

const PLAYER = /^[A-Za-z0-9_-]{22}$/;
const ADDRESS = /^[0-9a-fA-F.:]{2,45}$/;
export const RELAY_HEADERS = ['x-relay-secret', 'x-relay-player', 'x-relay-ip'];

export const isPlayer = (player, ip) => PLAYER.test(player ?? '') && ADDRESS.test(ip ?? '');

const digest = async (s) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));

/** Compared as SHA-256 digests, in constant time, so length and timing give nothing away. */
export async function secretMatches(given, secret) {
  if (!given || !secret) return false;
  const [a, b] = await Promise.all([digest(given), digest(secret)]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

/** The previous secret keeps working while a new one is being put in place. */
const known = async (given, env) => (await secretMatches(given, env.RELAY_SECRET)) || (await secretMatches(given, env.RELAY_SECRET_PREVIOUS));

/** null: not from the relay. 'bad': claims to be, and is refused. Else who it speaks for. */
export async function readRelay(request, env) {
  const given = request.headers.get('x-relay-secret');
  if (given === null) return null;
  const player = request.headers.get('x-relay-player') ?? '';
  const ip = request.headers.get('x-relay-ip') ?? '';
  if (!isPlayer(player, ip) || !(await known(given, env))) return 'bad';
  return { player, ip };
}

/**
 * The same for a plain request, which Vercel passes straight on with the
 * secret added (play-site/vercel.json). Vercel writes the visitor's address
 * itself, over anything the visitor sent.
 */
export async function readVisitor(request, env) {
  const given = request.headers.get('x-relay-secret');
  if (given === null) return null;
  const ip = request.headers.get('x-vercel-forwarded-for') ?? '';
  return ADDRESS.test(ip) && (await known(given, env)) ? { ip } : 'bad';
}
