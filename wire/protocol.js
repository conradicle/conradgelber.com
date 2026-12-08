/**
 * The Wire: what the browser and the room Worker (wire-worker/) agree on.
 * Socket path, room codes, names and frame sizes. Shared by every two-player
 * game that runs on the Wire (Five Fronts first). Room codes and names follow
 * the same rules as Pool and Cambio, with shorter codes.
 */

/** Same-origin socket path on conradgelber.com. */
export const WS_PATH = '/play/ws';

/** Frames larger than this are dropped unread. */
export const MAX_FRAME_BYTES = 2048;

export const NAME_MAX = 16;

/**
 * Four characters from 24 is 331,776 codes. Codes are typed and read aloud,
 * so characters that look alike are out: 0/O, 1/I/L, 5/S, 2/Z kept as 2 only,
 * 8/B, U/V.
 */
export const ROOM_CODE_LENGTH = 4;
export const ROOM_CODE_ALPHABET = 'ACDEFGHJKMNPQRTWXY234679';

const BLOCKED_CODES = new Set([
  'ARSE', 'COCK', 'CRAP', 'CUCK', 'CUMS', 'CUNT', 'DAMN', 'DICK', 'DYKE', 'FAGG', 'FART', 'FUCK', 'GAYY', 'GOOK',
  'HAGS', 'HELL', 'HORE', 'JAPS', 'KIKE', 'PAKI', 'PISS', 'POOP', 'PORN', 'RAPE', 'SHAT', 'SHIT', 'SLAG',
  'SLUT', 'SUCK', 'TITS', 'TURD', 'TWAT', 'WANK', 'WHOR', 'THOT', 'SCUM', 'NAZI',
]);
const BLOCKED_PARTS = ['FAG', 'FUK', 'FUC', 'FUQ', 'KKK', 'CUM', 'JIZ', 'TIT', 'WTF', 'XXX', 'CUK', 'NAZ', 'NGG', 'NGR', '666', '69', '420'];

/** No blocked word anywhere in the code, and no blocked fragment. */
export function isAllowedRoomCode(code) {
  if (BLOCKED_CODES.has(code)) return false;
  return !BLOCKED_PARTS.some((part) => code.includes(part));
}

/** A room code as typed (any case, spaces round it), or null if it cannot be one. */
export function cleanCode(raw) {
  if (typeof raw !== 'string') return null;
  const code = raw.trim().toUpperCase();
  return code.length === ROOM_CODE_LENGTH && [...code].every((c) => ROOM_CODE_ALPHABET.includes(c)) ? code : null;
}

/**
 * Control and format characters, separators and blank-looking fillers are
 * stripped from names, so "Bo" plus a zero-width space cannot pass for "Bo".
 */
const INVISIBLE = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}ᅟᅠㅤﾠ⠀]/gu;

export function cleanName(raw) {
  if (typeof raw !== 'string') return null;
  const flat = raw.normalize('NFC').replace(INVISIBLE, '').replace(/\s+/g, ' ').trim();
  const name = Array.from(flat).slice(0, NAME_MAX).join('').trim();
  return name.length > 0 ? name : null;
}

/** Games the Wire hosts. A game id is also its folder under /play/. */
export const GAME_IDS = ['fronts', 'stack', 'sea', 'dots', 'mancala', 'hunt', 'reversi'];

/** The page for a room: /play/<game>/<CODE>. */
export function roomPath(game, code) {
  return `/play/${game}/${code}`;
}
