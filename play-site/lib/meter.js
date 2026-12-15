// Asks the usage count on the Cloudflare side (wire-worker/src/meter.js)
// before this instance may hold sockets open, then once a minute while any
// are. This Vercel account serves other sites too, so anything short of a
// clear yes means no: no answer, a slow one, an error, or one that makes no
// sense all switch online play off.

export const LIMIT_REACHED = 'Online play has reached its limit for now. Games on one device still work.';
export const SWITCHED_OFF = 'Online play is switched off right now. Games on one device still work.';

export const PLAYER_LIMIT = 'You have used your two hours of online play for today. Games on one device still work.';
export const ADDRESS_LIMIT = 'Online play from this network has reached its limit for today. Games on one device still work.';

const ANSWER_MS = 3_000;
/** After a no, stay off this long before asking again. */
const REST_MS = 60_000;

/** One question to the count, with an answer in time or an error. */
async function askOnce({ url, secret, fetch }, body) {
  const abort = new AbortController();
  let late;
  const tooLate = new Promise((_, reject) => {
    late = setTimeout(() => {
      reject(new Error('no answer'));
      abort.abort();
    }, ANSWER_MS);
  });
  const answer = (async () => {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-relay-secret': secret, 'user-agent': 'play-relay' },
      body: JSON.stringify(body),
      signal: abort.signal,
      redirect: 'error',
    });
    if (res.status !== 200) throw new Error(`status ${res.status}`);
    return res.json();
  })();
  try {
    const said = await Promise.race([answer, tooLate]);
    if (typeof said?.allowed !== 'boolean') throw new Error('unclear answer');
    return said;
  } finally {
    clearTimeout(late);
    answer.catch(() => {});
  }
}
const ask = (count, body) => askOnce(count, body).catch(() => askOnce(count, body));

/**
 * Each player's time for the day, asked about before each socket. `check()` is
 * null for yes, else why not. A no is remembered for a minute, so knocking
 * again costs nothing.
 */
export function createPlayerCheck({ url, secret, fetch = globalThis.fetch, log = () => {} }) {
  const refused = new Map();
  const why = (player) => {
    const r = refused.get(player);
    if (r && Date.now() < r.until) return r.reason;
    refused.delete(player);
    return null;
  };
  return {
    refused: why,
    async check(player, ip) {
      const known = why(player);
      if (known) return known;
      const said = await ask({ url, secret, fetch }, { player, ip }).catch((e) => void log(`player refused: time played unavailable (${e.message})`));
      if (said?.allowed === true) return null;
      const reason = said ? (said.why === 'address' ? ADDRESS_LIMIT : PLAYER_LIMIT) : SWITCHED_OFF;
      if (said) {
        if (refused.size >= 1_000) refused.clear();
        refused.set(player, { reason, until: Date.now() + REST_MS });
      }
      return reason;
    },
  };
}

/**
 * `allow()` before taking a socket; `opened()` and `closed()` as they come and
 * go; `onStop(reason)` must close them all.
 */
export function createMeter({ url, secret, instance, fetch = globalThis.fetch, onStop, log = () => {}, minuteMs = 60_000, leadMs = 10_000 }) {
  let paidUntil = 0;
  let offUntil = 0;
  let offReason = SWITCHED_OFF;
  let asking = null;
  let open = 0;
  let timer = null;

  async function pay() {
    let said = null;
    if (secret) said = await ask({ url, secret, fetch }, { instance, minutes: 1 }).catch((e) => void log(`relay off: usage count unavailable (${e.message})`));
    if (said?.allowed === true) {
      paidUntil = Math.max(Date.now(), paidUntil) + minuteMs;
      log(`relay instance=${instance.slice(0, 8)} sockets=${open} day=${said.dayGbh} month=${said.monthGbh}`);
      return true;
    }
    if (said) log(`relay off: limit reached day=${said.dayGbh} month=${said.monthGbh}`);
    offReason = said ? LIMIT_REACHED : SWITCHED_OFF;
    offUntil = Date.now() + REST_MS;
    paidUntil = 0;
    return false;
  }
  const payShared = () => (asking ??= pay().finally(() => (asking = null)));

  function schedule() {
    clearTimeout(timer);
    if (open === 0) return;
    timer = setTimeout(async () => {
      if (await payShared()) schedule();
      else onStop(offReason);
    }, Math.max(0, paidUntil - Date.now() - leadMs));
  }

  return {
    async allow() {
      const now = Date.now();
      if (now < offUntil) return { ok: false, reason: offReason };
      if (now < paidUntil - leadMs || (await payShared())) return { ok: true };
      return { ok: false, reason: offReason };
    },
    /** Why everything is being refused right now without asking, or null. */
    resting: () => (Date.now() < offUntil ? offReason : null),
    opened() {
      if (++open === 1) schedule();
    },
    closed() {
      if (--open === 0) clearTimeout(timer);
    },
  };
}
