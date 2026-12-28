// What is on the map and how it opens. No drawing and no page code, so it can be tested alone.
//
// Everything here is generic. The exact hardware names are private data: they live in the
// hub's storage under the key "names" and are merged in after sign-in (see applyNames).

export const STEPS = { 1: "Assembled", 2: "Boxes apart", 3: "One box open" };

// lift: how far a box moves in step 2, in metres (x right, y up, z toward the viewer).
// parts: what comes out in step 3. nodes are object names in model/homelab.gltf.
const range = (name, n) => Array.from({ length: n }, (_, k) => `${name}_${k + 1}`);
export const BOXES = [
  {
    id: "nas", role: "Storage", lift: [0, 0, 0], case: ["nas_frame"],
    parts: [
      { id: "door", label: "Front door", nodes: ["nas_door"] },
      { id: "strip", label: "Front strip", nodes: ["nas_walnut"] },
      { id: "shell", label: "Outer shell", nodes: ["nas_shell"] },
      { id: "trays", label: "Drive trays", nodes: range("nas_tray", 9) },
      { id: "drives", label: "Data drives", nodes: range("nas_drive", 2) },
      { id: "psu", label: "Power supply", nodes: ["nas_psu"] },
      { id: "gpu", label: "Graphics card", nodes: ["nas_gpu"] },
      { id: "power-board", label: "Remote power board", nodes: ["nas_power_board"] },
      { id: "cooler", label: "Processor cooler", nodes: ["nas_cooler"] },
      { id: "cpu", label: "Processor", nodes: ["nas_cpu"] },
      { id: "memory", label: "Memory", nodes: range("nas_ram", 2) },
      { id: "ssd", label: "Boot drive", nodes: ["nas_ssd"] },
      { id: "board", label: "Motherboard", nodes: ["nas_board"] },
    ],
  },
  {
    id: "firewall", role: "Firewall", lift: [0, 0.12, 0], case: ["firewall_base"],
    parts: [
      { id: "lid", label: "Lid", nodes: ["firewall_lid"] },
      { id: "memory", label: "Memory", nodes: range("firewall_ram", 2) },
      { id: "ssd", label: "Drive", nodes: ["firewall_ssd"] },
      { id: "board", label: "Board and processor", nodes: ["firewall_board"] },
    ],
  },
  {
    id: "minipc", role: "Mini PC", lift: [0, 0.28, 0], case: ["minipc_body"],
    parts: [
      { id: "lid", label: "Lid", nodes: ["minipc_lid"] },
      { id: "memory", label: "Memory", nodes: range("minipc_ram", 2) },
      { id: "ssd", label: "Drive", nodes: ["minipc_ssd"] },
      { id: "board", label: "Board and processor", nodes: ["minipc_board"] },
    ],
  },
  { id: "switch", role: "Switch", lift: [0.3, 0.23, 0], case: ["switch_body"], parts: [] },
  { id: "ups", role: "Battery backup", lift: [0, 0, -0.25], case: ["ups_body"], parts: [] },
];

export const boxById = (id) => BOXES.find((b) => b.id === id) || null;

// ---- where the page is: one step, maybe an open box, maybe a chosen part

export const START = Object.freeze({ step: 1, box: null, part: null });

// Going to step 3 needs a box: the one asked for, the one last chosen, or storage.
export function goTo(state, step, box = state.box) {
  if (step === 3) {
    const b = boxById(box) || BOXES[0];
    return { step: 3, box: b.id, part: b.id === state.box && state.step === 3 ? state.part : null };
  }
  if (step !== 1 && step !== 2) return state;
  return { step, box: boxById(box)?.id ?? null, part: null };
}

export function choosePart(state, part) {
  if (state.step !== 3) return state;
  const known = boxById(state.box).parts.some((p) => p.id === part);
  return { ...state, part: known && part !== state.part ? part : null };
}

// Esc: let go of the part, then back a step at a time.
export function back(state) {
  if (state.part) return { ...state, part: null };
  if (state.step === 3) return { step: 2, box: state.box, part: null };
  if (state.step === 2) return { step: 1, box: null, part: null };
  return state.box ? { ...START } : state;
}

// ---- names

const MAX_NAME = 90;
// Things that must never be stored or shown, even here: addresses, hardware ids, hostnames.
const PRIVATE = [
  /\b\d{1,3}(\.\d{1,3}){3}\b/,
  /\b[0-9a-f]{2}([:-][0-9a-f]{2}){5}\b/i,
  /\b[0-9a-f]{1,4}(:[0-9a-f]{0,4}){3,}/i,
  /\b[a-z0-9-]+\.(com|net|org|dev|io|app|lan|local|internal|home|arpa|ts\.net)\b/i,
];

export function cleanName(value) {
  if (typeof value !== "string") return "";
  const s = value.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
  return s.length > MAX_NAME || PRIVATE.some((re) => re.test(s)) ? "" : s;
}

// Keeps only names for boxes and parts this page knows. Returns null if none are left.
export function cleanNames(doc) {
  const out = {}; let n = 0;
  for (const b of BOXES) {
    const from = doc?.boxes?.[b.id];
    if (!from || typeof from !== "object") continue;
    const name = cleanName(from.name), parts = {};
    for (const p of b.parts) {
      const s = cleanName(from.parts?.[p.id]);
      if (s) { parts[p.id] = s; n++; }
    }
    if (name) n++;
    if (name || Object.keys(parts).length) out[b.id] = { ...(name && { name }), parts };
  }
  return n ? { boxes: out } : null;
}

// Every box and part with the name to show and the plain word for what it is. The plain
// word is left out when the name already says it.
export function applyNames(names) {
  const pair = (exact, plain) => {
    const same = exact && exact.toLowerCase().includes(plain.toLowerCase());
    return { name: exact || plain, plain: exact && !same ? plain : "" };
  };
  return BOXES.map((b) => ({
    ...b, ...pair(names?.boxes?.[b.id]?.name, b.role),
    parts: b.parts.map((p) => ({ ...p, ...pair(names?.boxes?.[b.id]?.parts?.[p.id], p.label) })),
  }));
}
