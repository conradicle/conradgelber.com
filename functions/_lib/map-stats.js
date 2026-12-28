// The homelab map's readings: what may be stored, storing it, and reading it back.
//
// A snapshot is { firewall?, nas?, minipc?, ups? }. Every field is a number or true/false from
// the list below. There is no text field at all, so an address, a name or a serial number has
// nowhere to go. A snapshot with anything else in it is refused whole.

const HOUR = 3_600_000, SLOT = 300_000;
const flag = (v) => typeof v === "boolean";
const upTo = (max) => (v) => typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= max;
const count = (v) => Number.isSafeInteger(v) && v >= 0;
const temp = (v) => typeof v === "number" && v >= -40 && v <= 150;
const bits = upTo(1e12), bytes = upTo(1e16), percent = upTo(100), time = upTo(8.64e15);

// One end of a network cable, as the box it is plugged into sees it. In and out are bits a second.
const LINK = { up: flag, mbps: upTo(1e6), inBps: bits, outBps: bits, errors: count };

export const SHAPE = {
  firewall: { online: flag, downBps: bits, upBps: bits, delayMs: upTo(1e5), lossPct: percent, connections: count, tempC: temp, uptimeS: count, blockedInternet: count, blockedHome: count, wan: LINK, lan: LINK },
  nas: { poolOk: flag, usedB: bytes, totalB: bytes, hottestC: temp, driveErrors: count, copyAt: time, scrubAt: time, link: LINK },
  minipc: { running: count, down: count, memUsedB: bytes, memTotalB: bytes, cpuPct: percent, diskUsedB: bytes, diskTotalB: bytes, backupAt: time, link: LINK },
  ups: { runtimeS: count, loadPct: upTo(1000), chargePct: percent, onBattery: flag },
};

const plain = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

function fits(value, shape) {
  return plain(value) && Object.keys(value).every((k) => {
    if (!Object.hasOwn(shape, k)) return false;
    const rule = shape[k];
    return typeof rule === "function" ? rule(value[k]) : fits(value[k], rule);
  });
}

// True for a snapshot with at least one box in it and nothing that isn't on the list.
export const validSnapshot = (doc) => fits(doc, SHAPE) && Object.keys(doc).length > 0;

// `now` is this server's clock, never the sender's. Boxes left out keep their last reading.
export async function saveSnapshot(db, doc, now = Date.now()) {
  if (!validSnapshot(doc)) return false;
  const list = Object.entries(doc).map(([box, body]) => db
    .prepare("INSERT INTO map_stats (box, body, at) VALUES (?1, ?2, ?3) ON CONFLICT(box) DO UPDATE SET body = ?2, at = ?3")
    .bind(box, JSON.stringify(body), now));
  const { blockedInternet = null, blockedHome = null } = doc.firewall || {};
  if (blockedInternet !== null || blockedHome !== null) list.push(
    db.prepare("INSERT INTO map_counters (slot, at, internet, home) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(slot) DO UPDATE SET at = ?2, internet = ?3, home = ?4")
      .bind(Math.floor(now / SLOT), now, blockedInternet, blockedHome),
    db.prepare("DELETE FROM map_counters WHERE slot < ?1").bind(Math.floor((now - 25 * HOUR) / SLOT)));
  await db.batch(list);
  return true;
}

// How far each counter went up in the last `span` ms, and how much of that span the readings
// really cover. A counter that went down was reset by a restart, so it counts from zero again.
export function increase(rows, now, span) {
  const from = now - span, before = rows.findLastIndex((r) => r.at <= from), list = rows.slice(Math.max(0, before));
  const sum = (key) => {
    const v = list.map((r) => r[key]).filter((n) => n !== null && n !== undefined);
    return v.length < 2 ? null : v.slice(1).reduce((s, n, i) => s + (n >= v[i] ? n - v[i] : n), 0);
  };
  return { internet: sum("internet"), home: sum("home"), ms: list.length < 2 ? 0 : Math.min(span, list.at(-1).at - list[0].at) };
}

// What the page asks for, or null if nothing has ever been stored.
export async function loadStats(db, now = Date.now()) {
  const { results: rows } = await db.prepare("SELECT box, body, at FROM map_stats").all();
  if (!rows.length) return null;
  const { results: counters } = await db.prepare("SELECT at, internet, home FROM map_counters ORDER BY slot").all();
  return {
    now, sample: false,
    boxes: Object.fromEntries(rows.map((r) => [r.box, { at: r.at, ...JSON.parse(r.body) }])),
    blocked: { hour: increase(counters, now, HOUR), day: increase(counters, now, 24 * HOUR) },
  };
}
