// What each box's panel says, worked out from the readings. No page code, so it is tested alone.

// Every limit in one place. These are starting guesses.
export const LIMITS = {
  staleMs: 3 * 60_000,      // no reading for longer than this
  lossPct: 2,               // internet packets lost
  firewallC: 75,
  poolFullPct: 80,
  driveC: 45,
  copyDays: 2,              // since the last backup, for storage and the mini PC
  runtimeMin: 10,           // left on battery
  linkMbps: { wan: null, lan: 2500, nas: 2500, minipc: 2500 },   // normal speed; null is not known
};

// Which box reads each network cable, and which end of the cable that is.
export const READ_AT = { wan: { box: "firewall", key: "wan", end: "b" }, lan: { box: "firewall", key: "lan", end: "a" }, nas: { box: "nas", key: "link", end: "b" }, minipc: { box: "minipc", key: "link", end: "b" } };

export const NONE = "No data";
const known = (v) => v !== undefined && v !== null;
const trim = (n, digits) => n.toLocaleString("en-US", { maximumFractionDigits: digits });
const digits = (n) => (n >= 10 ? 0 : 1);
const some = (v, fn) => (known(v) ? fn(v) : NONE);

export const whole = (n) => trim(n, 0);
export function speed(bps) {
  if (bps < 5e4) return bps > 0 ? "Under 0.1 Mbps" : "0 Mbps";
  return bps < 9.995e8 ? `${trim(bps / 1e6, digits(bps / 1e6))} Mbps` : `${trim(bps / 1e9, 1)} Gbps`;
}
export const rate = (mbps) => (mbps >= 1000 ? `${trim(mbps / 1000, 1)} Gbps` : `${whole(mbps)} Mbps`);
export const size = (b) => (b < 9.995e11 ? `${whole(b / 1e9)} GB` : `${trim(b / 1e12, 1)} TB`);
export function lasting(s) {
  const m = Math.floor(s / 60), h = Math.floor(m / 60), d = Math.floor(h / 24);
  if (d) return h % 24 ? `${d} d ${h % 24} h` : `${d} d`;
  return h ? (m % 60 ? `${h} h ${m % 60} min` : `${h} h`) : `${m} min`;
}
export function ago(ms) {
  const s = Math.max(0, Math.round(ms / 1000));
  if (s < 90) return `${s} s ago`;
  const m = Math.round(s / 60); if (m < 90) return `${m} min ago`;
  const h = Math.round(m / 60); return h < 48 ? `${h} h ago` : `${Math.round(h / 24)} days ago`;
}
const clock = (at) => new Date(at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
const day = (at) => new Date(at).toLocaleDateString([], { month: "short", day: "numeric" });

// How old a reading is: { none }, { stale, text: "Stale since 3:12 PM" } or { text: "40 s ago" }.
export function age(at, now) {
  if (!known(at)) return { none: true, stale: false, text: NONE };
  if (now - at <= LIMITS.staleMs) return { none: false, stale: false, text: ago(now - at) };
  return { none: false, stale: true, text: `Stale since ${now - at < 20 * 3_600_000 ? clock(at) : `${day(at)}, ${clock(at)}`}` };
}

const row = (label, value, { more = "", check = "", stale = false } = {}) => ({ label, value, more, check, stale });
const share = (used, total) => (known(used) && total > 0 ? (used / total) * 100 : null);
const over = (v, limit, text) => (known(v) && v > limit ? text : "");
const tooOld = (at, now, what) => (known(at) && now - at > LIMITS.copyDays * 86_400_000 ? `${what} is over ${LIMITS.copyDays} days old` : "");
const use = (used, total) => (share(used, total) === null ? NONE : `${trim(share(used, total), 0)}%`);
const useOf = (used, total) => (share(used, total) === null ? "" : `${size(used)} of ${size(total)}`);

// "Last 24 h", or how much of it there is so far.
const span = (part, hours) => (part.ms >= hours * 3_600_000 * 0.9 ? (hours === 1 ? "Last hour" : `Last ${hours} h`) : `Last ${lasting(part.ms / 1000)} (still filling)`);
const total = (part) => (part && (known(part.internet) || known(part.home)) ? (part.internet || 0) + (part.home || 0) : null);
const split = (part) => (known(part.internet) && known(part.home) ? `${whole(part.internet)} on the internet side, ${whole(part.home)} on the home side` : "");

function linkCheck(id, link) {
  if (link?.up === false) return "Not connected";
  const normal = LIMITS.linkMbps[id];
  return normal && known(link?.mbps) && link.mbps < normal ? `Under its normal ${rate(normal)}` : "";
}

const PANELS = {
  firewall(r, now, data) {
    const { hour, day: full } = data.blocked || {}, n = total(hour), n24 = total(full);
    return {
      big: n === null ? (known(r.blockedInternet) ? ["Counting", "blocked packets", "The first count takes about 5 minutes", "Counting blocked packets"] : null) : [whole(n), n === 1 ? "packet blocked" : "packets blocked", span(hour, 1), `${whole(n)} blocked, ${span(hour, 1).toLowerCase()}`],
      rows: [
        row(n24 === null ? "Last 24 h" : span(full, 24), some(n24, whole), { more: n24 === null ? "" : split(full) }),
        row("Internet", r.online === undefined ? NONE : r.online ? "Connected" : "Down", { check: r.online === false ? "Internet is down" : "" }),
        row("Speed now", some(r.downBps, (v) => `${speed(v)} down`), { more: known(r.upBps) ? `${speed(r.upBps)} up` : "" }),
        row("Delay", some(r.delayMs, (v) => `${trim(v, digits(v))} ms`), { more: known(r.delayMs) ? "timed from storage to the internet" : "" }),
        row("Loss", some(r.lossPct, (v) => `${trim(v, 1)}%`), { check: over(r.lossPct, LIMITS.lossPct, `Loss is over ${LIMITS.lossPct}%`) }),
        row("Open connections", some(r.connections, whole)),
        row("Temperature", some(r.tempC, (v) => `${whole(v)} °C`), { check: over(r.tempC, LIMITS.firewallC, `Over ${LIMITS.firewallC} °C`) }),
        row("Running for", some(r.uptimeS, lasting)),
      ],
      note: "A packet is one small piece of traffic, so one try can count several times. The gateway in front stops most internet scanning first. What reaches the firewall can include ordinary chatter from other devices on the network in front of it.",
    };
  },
  nas(r, now) {
    const full = share(r.usedB, r.totalB);
    return {
      big: full === null ? null : [size(Math.max(0, r.totalB - r.usedB)), "free", `${trim(full, 0)}% of ${size(r.totalB)} used`],
      rows: [
        row("Pool", r.poolOk === undefined ? NONE : r.poolOk ? "Healthy" : "Not healthy", { check: r.poolOk === false ? "The pool is not healthy" : "" }),
        ...(over(full, LIMITS.poolFullPct, "x") ? [row("Space", `${trim(full, 0)}% full`, { check: `Over ${LIMITS.poolFullPct}% full` })] : []),
        row("Hottest drive", some(r.hottestC, (v) => `${whole(v)} °C`), { check: over(r.hottestC, LIMITS.driveC, `A drive is over ${LIMITS.driveC} °C`) }),
        row("Drive errors", some(r.driveErrors, whole), { check: over(r.driveErrors, 0, "A drive has errors") }),
        row("Last backup copy", some(r.copyAt, (v) => ago(now - v)), { check: tooOld(r.copyAt, now, "The backup copy") }),
        row("Last scrub", some(r.scrubAt, (v) => ago(now - v))),
        ...traffic(r.link),
      ],
    };
  },
  minipc(r, now) {
    const all = known(r.running) && known(r.down) ? r.running + r.down : null;
    return {
      big: known(r.running) ? [all === null ? whole(r.running) : `${r.running} of ${all}`, "machines running", ""] : null,
      rows: [
        ...(r.down > 0 ? [row("Down", whole(r.down), { check: r.down === 1 ? "A machine that should run is down" : `${r.down} machines that should run are down` })] : []),
        row("Memory used", use(r.memUsedB, r.memTotalB), { more: useOf(r.memUsedB, r.memTotalB) }),
        row("Processor", some(r.cpuPct, (v) => `${trim(v, 0)}%`)),
        row("Disk used", use(r.diskUsedB, r.diskTotalB), { more: useOf(r.diskUsedB, r.diskTotalB) }),
        row("Last backup", some(r.backupAt, (v) => ago(now - v)), { check: tooOld(r.backupAt, now, "The backup") }),
        ...traffic(r.link),
      ],
    };
  },
  ups(r) {
    const min = known(r.runtimeS) ? Math.floor(r.runtimeS / 60) : null, low = min !== null && min < LIMITS.runtimeMin;
    return {
      big: min === null ? null : [`${whole(min)} min`, "of runtime left", ""],
      rows: [
        ...(low ? [row("Runtime", `${whole(min)} min`, { check: `Under ${LIMITS.runtimeMin} minutes left` })] : []),
        row("Running on", r.onBattery === undefined ? NONE : r.onBattery ? "Battery" : "Wall power", { check: r.onBattery ? "Running on battery" : "" }),
        row("Load", some(r.loadPct, (v) => `${trim(v, 0)}%`)),
        row("Charge", some(r.chargePct, (v) => `${trim(v, 0)}%`)),
      ],
    };
  },
};
const traffic = (l) => [row("Network now", some(l?.inBps, (v) => `${speed(v)} in`), { more: known(l?.outBps) ? `${speed(l.outBps)} out` : "" })];

// The switch reports nothing, so its panel is made of what the boxes at the other ends see.
function switchPanel(data, now) {
  const ends = [["lan", "To firewall", "firewall"], ["nas", "To storage", "storage"], ["minipc", "To mini PC", "mini PC"]].map(([id, label, place]) => {
    const { box, key } = READ_AT[id], reading = data.boxes[box], link = reading?.[key], a = age(reading?.at, now), at = `Measured at ${place}`;
    const value = !link || !known(link.up) ? NONE : link.up ? (known(link.mbps) ? rate(link.mbps) : "Connected") : "Down";
    const flow = link?.up && known(link.inBps) && known(link.outBps) ? `${speed(link.inBps + link.outBps)} in all. ` : "";
    return { up: link?.up, a, at: reading?.at, row: row(label, value, { more: a.stale ? `${at}. ${a.text}` : flow + at, check: a.stale ? "" : linkCheck(id, link), stale: a.stale }) };
  });
  const live = ends.filter((e) => known(e.up) && !e.a.stale), seen = ends.filter((e) => known(e.at));
  return {
    at: seen.length ? Math.max(...seen.map((e) => e.at)) : null,
    big: live.length ? [`${live.filter((e) => e.up).length} of ${live.length}`, "links up", live.length < ends.length ? `${ends.length - live.length} more without a current reading` : ""] : null,
    rows: ends.map((e) => e.row),
    note: "This switch has no way to report on itself. These come from the box at the other end of each cable.",
  };
}

// One panel: { big: [number, words, more, one-line version] | null, rows, note, checks, state, age, sample }.
// state is "none", "stale", "check" or "ok". An old reading can't say how things are now, so a
// stale panel never says "Check".
export function panel(id, data, now) {
  const reading = id === "switch" ? null : data?.boxes?.[id];
  const p = !data ? { big: null, rows: [] } : id === "switch" ? switchPanel(data, now) : reading ? PANELS[id](reading, now, data) : { big: null, rows: [] };
  const a = age(id === "switch" ? p.at : reading?.at, now);
  if (a.stale) for (const r of p.rows) r.check = "";
  const checks = p.rows.filter((r) => r.check).map((r) => r.check);
  return { big: p.big, rows: a.none ? [] : p.rows, note: p.note || "", checks, state: a.none ? "none" : a.stale ? "stale" : checks.length ? "check" : "ok", age: a.text, sample: !!data?.sample };
}

// One network cable: its speed, and the traffic from end a to end b ("out") and back.
export function cable(id, data, now) {
  if (id === "ctl_ups") { const a = age(data?.boxes?.ups?.at, now); return { rows: [row("Last reading", a.text, { stale: a.stale })], state: a.none ? "none" : a.stale ? "stale" : "ok", age: a.text, sample: !!data?.sample }; }
  const where = READ_AT[id], reading = data?.boxes?.[where.box], link = reading?.[where.key], a = age(reading?.at, now), check = a.stale ? "" : linkCheck(id, link);
  const [out, back] = where.end === "a" ? [link?.outBps, link?.inBps] : [link?.inBps, link?.outBps];
  return {
    rows: [
      row("Link speed", link?.up === false ? "Down" : link?.up && !known(link.mbps) ? "Not reported" : some(link?.mbps, rate), { check }),
      row("Traffic out", some(out, speed)), row("Traffic back", some(back, speed)),
      row("Errors", some(link?.errors, whole), { more: known(link?.errors) ? "since the box last started" : "" }),
    ],
    state: a.none || !link ? "none" : a.stale ? "stale" : check ? "check" : "ok", age: a.text, sample: !!data?.sample,
  };
}
