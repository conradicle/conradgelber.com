// Rackwright's data and every change to it. No DOM here, so it can be tested
// with node --test.
//
// A rack: { id, name, units, depth, width, devices: [device] }
//   width is the rail standard in inches: 19 (full size) or 10 (mini rack).
// A device: { id, kind, name, u, size, watts, depth, rear, capacity? }
//   u is the LOWEST unit the device fills, counted from the bottom like the
//   numbers printed on real rack rails. It fills u .. u + size - 1.
// The saved document: { v: 1, current: rackId, racks: [rack] }

export const HEIGHTS = [4, 6, 8, 9, 10, 12, 15, 18, 22, 24, 42];
export const WIDTHS = [19, 10];
export const MAX_UNITS = 48;

export const PRESETS = [
  { kind: "patch", name: "Patch panel, 24 port", size: 1, watts: 0, depth: 120, rear: "Keystone jacks" },
  { kind: "brush", name: "Brush panel", size: 1, watts: 0, depth: 50, rear: "" },
  { kind: "switch", name: "Switch, 24 port", size: 1, watts: 35, depth: 250, rear: "PSU, 2x SFP+" },
  { kind: "router", name: "Router / firewall", size: 1, watts: 25, depth: 200, rear: "PSU" },
  { kind: "server", name: "Server, 1U", size: 1, watts: 250, depth: 700, rear: "PSU A/B, BMC" },
  { kind: "server", name: "Server, 2U", size: 2, watts: 450, depth: 700, rear: "PSU A/B, BMC" },
  { kind: "nas", name: "NAS, 2U", size: 2, watts: 80, depth: 500, rear: "2x 10GbE, PSU" },
  { kind: "shelf", name: "Shelf, 2U", size: 2, watts: 0, depth: 350, rear: "" },
  { kind: "pdu", name: "PDU, 1U", size: 1, watts: 0, depth: 150, rear: "8x C13" },
  { kind: "ups", name: "UPS, 2U", size: 2, watts: 0, depth: 480, rear: "6x C13", capacity: 900 },
  { kind: "blank", name: "Blank panel", size: 1, watts: 0, depth: 20, rear: "" },
  { kind: "switch", name: "Switch, 8 port", size: 1, watts: 12, depth: 150, rear: "Power" },
  { kind: "pi", name: "Raspberry Pi mount, 1U", size: 1, watts: 20, depth: 120, rear: "USB-C power" },
  { kind: "shelf", name: "Mini PC shelf, 2U", size: 2, watts: 60, depth: 200, rear: "" },
];

// What each kind of device is for, in plain words, for people new to racks.
export const ABOUT = {
  patch: "A row of network jacks. Cables from around the house plug into the back, and short cables on the front go to your switch. Keeps wiring tidy.",
  brush: "A panel with bristles that cables pass through. Hides messy cables.",
  switch: "Connects your wired devices, like computers, servers and Wi-Fi access points, so they can talk to each other and the internet.",
  router: "Connects your home network to the internet and directs traffic. A firewall also blocks unwanted traffic.",
  server: "A computer built to run all day, for things like a media server, backups or websites. 1U is thin; 2U fits more drives.",
  nas: "Network storage: a box of hard drives that every device in your home can save files to.",
  shelf: "A flat tray for gear that isn't rack-shaped, like mini PCs or a modem.",
  pdu: "A power strip made for racks. Everything in the rack plugs into it.",
  ups: "A battery backup. Keeps your gear running for a few minutes if the power goes out.",
  blank: "A plain cover for an empty slot. Keeps the front neat and the air flowing the right way.",
  pi: "Holds several Raspberry Pis, tiny low-cost computers people use for small home projects.",
  custom: "A device you added yourself.",
};

export function about(kind) {
  return ABOUT[kind] || ABOUT.custom;
}

export function uid() {
  return Math.random().toString(36).slice(2, 10);
}

const clampInt = (n, lo, hi, fallback) => {
  const v = Math.round(Number(n));
  return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : fallback;
};
const cleanText = (s, max = 80) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, max);

const cleanWidth = (w, fallback = 19) => (Number(w) === 10 ? 10 : Number(w) === 19 ? 19 : fallback);

export function newRack(name = "My rack", units = 12, depth = 600, width = 19) {
  return {
    id: uid(), name: cleanText(name) || "My rack",
    units: clampInt(units, 1, MAX_UNITS, 12), depth: clampInt(depth, 100, 1500, 600),
    width: cleanWidth(width), devices: [],
  };
}

export function makeDevice(preset, u) {
  const d = {
    id: uid(),
    kind: preset.kind || "custom",
    name: cleanText(preset.name) || "Device",
    u,
    size: clampInt(preset.size, 1, MAX_UNITS, 1),
    watts: clampInt(preset.watts, 0, 20000, 0),
    depth: clampInt(preset.depth, 0, 1500, 0),
    rear: cleanText(preset.rear),
  };
  if (preset.capacity) d.capacity = clampInt(preset.capacity, 0, 100000, 0);
  return d;
}

// Units in use, except by one device (the one being moved).
export function occupied(rack, exceptId) {
  const used = new Set();
  for (const d of rack.devices) {
    if (d.id === exceptId) continue;
    for (let i = 0; i < d.size; i++) used.add(d.u + i);
  }
  return used;
}

export function fits(rack, u, size, exceptId) {
  if (!Number.isInteger(u) || u < 1 || u + size - 1 > rack.units) return false;
  const used = occupied(rack, exceptId);
  for (let i = 0; i < size; i++) if (used.has(u + i)) return false;
  return true;
}

// Where a device of this size can go: the preferred unit if it fits there,
// else the highest free run, since racks fill from the top.
export function findSlot(rack, size, preferU) {
  if (preferU != null) {
    // Let a click on any empty unit place the device so it covers that unit.
    for (let base = preferU; base > preferU - size; base--) if (fits(rack, base, size)) return base;
  }
  for (let u = rack.units - size + 1; u >= 1; u--) if (fits(rack, u, size)) return u;
  return null;
}

export function addDevice(rack, preset, preferU) {
  const size = clampInt(preset.size, 1, MAX_UNITS, 1);
  const u = findSlot(rack, size, preferU);
  if (u == null) return null;
  const device = makeDevice(preset, u);
  return { rack: { ...rack, devices: [...rack.devices, device] }, device };
}

export function moveDevice(rack, id, u) {
  const d = rack.devices.find((x) => x.id === id);
  if (!d || !fits(rack, u, d.size, id)) return null;
  return { ...rack, devices: rack.devices.map((x) => (x.id === id ? { ...x, u } : x)) };
}

// Edit a device's fields. A new size must still fit where it sits.
export function updateDevice(rack, id, patch) {
  const d = rack.devices.find((x) => x.id === id);
  if (!d) return null;
  const next = { ...d };
  if ("name" in patch) next.name = cleanText(patch.name) || d.name;
  if ("rear" in patch) next.rear = cleanText(patch.rear);
  if ("watts" in patch) next.watts = clampInt(patch.watts, 0, 20000, d.watts);
  if ("depth" in patch) next.depth = clampInt(patch.depth, 0, 1500, d.depth);
  if ("capacity" in patch) next.capacity = clampInt(patch.capacity, 0, 100000, d.capacity || 0);
  if ("size" in patch) {
    next.size = clampInt(patch.size, 1, MAX_UNITS, d.size);
    if (!fits(rack, next.u, next.size, id)) return null;
  }
  return { ...rack, devices: rack.devices.map((x) => (x.id === id ? next : x)) };
}

export function removeDevice(rack, id) {
  return { ...rack, devices: rack.devices.filter((x) => x.id !== id) };
}

// Change the frame. Refused if a device would hang off the top.
export function resizeRack(rack, units, depth, width) {
  const n = clampInt(units, 1, MAX_UNITS, rack.units);
  if (rack.devices.some((d) => d.u + d.size - 1 > n)) return null;
  return { ...rack, units: n, depth: clampInt(depth, 100, 1500, rack.depth), width: cleanWidth(width, rack.width || 19) };
}

export function summary(rack) {
  const used = occupied(rack).size;
  const watts = rack.devices.reduce((s, d) => s + (d.watts || 0), 0);
  const capacity = rack.devices.reduce((s, d) => s + (d.kind === "ups" ? d.capacity || 0 : 0), 0);
  const tooDeep = rack.devices.filter((d) => d.depth > rack.depth);
  const deepest = rack.devices.reduce((m, d) => Math.max(m, d.depth || 0), 0);
  return {
    used,
    free: rack.units - used,
    watts,
    capacity,
    overload: capacity > 0 && watts > capacity,
    tooDeep,
    deepest,
    heightMm: Math.round(rack.units * 44.45),
  };
}

export function exampleRack() {
  let rack = newRack("Home lab", 12, 600);
  const at = (kind, name, u, extra = {}) => {
    const p = { ...PRESETS.find((x) => x.kind === kind && (!extra.size || x.size === extra.size)), ...extra, name };
    rack = { ...rack, devices: [...rack.devices, makeDevice(p, u)] };
  };
  at("patch", "Patch panel, 24 port", 12);
  at("switch", "Core switch, 24 port", 11);
  at("brush", "Brush panel", 10);
  at("router", "Firewall", 9);
  at("server", "Proxmox host", 6, { size: 2, depth: 650 });
  at("nas", "NAS, 4 bay", 4);
  at("ups", "UPS, 1500 VA", 1, { size: 2 });
  return rack;
}

// A 10-inch desktop mini rack, the usual homelab starting point.
export function exampleMiniRack() {
  let rack = newRack("Mini rack", 8, 250, 10);
  const put = (kind, name, u, extra = {}) => {
    const p = { ...PRESETS.find((x) => x.kind === kind), ...extra, name };
    rack = { ...rack, devices: [...rack.devices, makeDevice(p, u)] };
  };
  put("patch", "Patch panel, 12 port", 8, { depth: 40 });
  put("switch", "Switch, 8 port", 7, { depth: 150, watts: 12 });
  put("router", "Router, 4 port", 6, { depth: 140, watts: 10 });
  put("pi", "Raspberry Pi mount, 1U", 5);
  put("shelf", "Mini PC shelf, 2U", 3, { size: 2, depth: 200, watts: 60 });
  put("pdu", "Power strip, 4 outlet", 1, { depth: 60, rear: "Power in" });
  return rack;
}

export function emptyState() {
  return { v: 1, current: null, racks: [] };
}

// Whatever came back from storage or an imported file, made safe to use.
// Overlapping or out-of-frame devices are dropped rather than trusted.
export function sanitize(raw) {
  const out = emptyState();
  const racks = Array.isArray(raw?.racks) ? raw.racks : raw && Array.isArray(raw.devices) ? [raw] : [];
  for (const r of racks.slice(0, 50)) {
    let rack = newRack(r?.name, r?.units, r?.depth, r?.width);
    if (typeof r?.id === "string" && /^[a-z0-9]{1,16}$/i.test(r.id)) rack.id = r.id;
    for (const d of Array.isArray(r?.devices) ? r.devices.slice(0, 200) : []) {
      const dev = makeDevice(d || {}, clampInt(d?.u, 1, MAX_UNITS, 1));
      if (typeof d?.id === "string" && /^[a-z0-9]{1,16}$/i.test(d.id)) dev.id = d.id;
      if (fits(rack, dev.u, dev.size)) rack = { ...rack, devices: [...rack.devices, dev] };
    }
    out.racks.push(rack);
  }
  out.current = out.racks.some((r) => r.id === raw?.current) ? raw.current : out.racks[0]?.id ?? null;
  return out;
}
