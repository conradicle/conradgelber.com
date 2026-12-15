// A random ID for each browser, so the Workers can limit players one by one
// instead of by address. It is signed, so it cannot be made up, and it is
// used for nothing else: a seat in a room is held by the room's own token.
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

const NAME = '__Host-player';
const sign = (id, secret) => createHmac('sha256', secret).update(id).digest('base64url');

export function newPlayerCookie(secret) {
  const id = randomBytes(16).toString('base64url');
  return `${NAME}=${id}.${sign(id, secret)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${180 * 86400}`;
}

/** The ID in a Cookie header, or null if there is none or its signature is wrong. */
export function readPlayer(cookies, secret) {
  if (!cookies || !secret) return null;
  for (const part of cookies.split(';')) {
    const m = part.trim().match(/^__Host-player=([\w-]{22})\.([\w-]{43})$/);
    if (m && timingSafeEqual(Buffer.from(m[2]), Buffer.from(sign(m[1], secret)))) return m[1];
  }
  return null;
}
