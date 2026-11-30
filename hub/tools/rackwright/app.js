// Rackwright: plan a rack, unit by unit. The data and its rules live in
// model.js; this file draws them, handles clicks, drags and keys, and saves
// through the hub's storage API (one document, "state").

import { toolStore } from "/hub/lib/store.js";
import * as M from "./model.js?v=2";

const store = toolStore("rackwright");
const KEY = "state";
const LOCAL_KEY = "rackwright-state";

let state = M.emptyState();
// Simple mode (the default) hides the extra settings until "More options" is on.
let simple = true;
try { simple = localStorage.getItem("rackwright-simple") !== "0"; } catch { /* default */ }
function applySimple() {
  document.body.classList.toggle("rw-simple", simple);
  $("adv-toggle").setAttribute("aria-pressed", String(!simple));
  $("adv-toggle").textContent = simple ? "More options" : "Fewer options";
}

const OPTS3D = { labels: true, pullOut: true, airflow: false, dims: false, sidePanels: false };
const ui = { selected: null, target: null, face: "front", startChoice: null, confirmDelete: false, opts3d: { ...OPTS3D } };
try {
  const saved = JSON.parse(localStorage.getItem("rackwright-3d") || "null");
  if (saved) for (const k of Object.keys(OPTS3D)) if (typeof saved[k] === "boolean") ui.opts3d[k] = saved[k];
} catch { /* defaults */ }
let saveTimer = null;
let drag = null; // { kind: "device", id, size } or { kind: "preset", index, size }

const $ = (id) => document.getElementById(id);

function el(tag, props = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === "class") node.className = v;
    else if (k === "dataset") Object.assign(node.dataset, v);
    else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v === true ? "" : v);
  }
  node.append(...kids.filter((x) => x !== null && x !== undefined && x !== false));
  return node;
}

const status = (text) => { $("status").textContent = text; };
const rack = () => state.racks.find((r) => r.id === state.current) || null;
const uRange = (d) => (d.size > 1 ? `U${d.u}–${d.u + d.size - 1}` : `U${d.u}`);

// ---------- saving ----------

function saveLocal() {
  try { localStorage.setItem(LOCAL_KEY, JSON.stringify(state)); } catch { /* private mode */ }
}

function save() {
  saveLocal();
  status("Saving…");
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    try {
      await store.set(KEY, state);
      status("Saved");
    } catch {
      status("Couldn't reach the hub. Saved on this device for now.");
    }
  }, 500);
}

async function load() {
  try {
    const doc = await store.get(KEY);
    if (doc) { state = M.sanitize(doc.value); status("Saved"); return; }
    status("");
  } catch {
    status("Couldn't reach the hub. Showing what's saved on this device.");
  }
  try {
    const local = JSON.parse(localStorage.getItem(LOCAL_KEY) || "null");
    if (local) state = M.sanitize(local);
  } catch { /* nothing usable */ }
}

// Every change goes through here: replace the current rack, save, redraw.
function commit(nextRack, message) {
  if (!nextRack) return false;
  state = { ...state, racks: state.racks.map((r) => (r.id === nextRack.id ? nextRack : r)) };
  save();
  render();
  if (message) status(message);
  return true;
}

// ---------- start panel ----------

function showStart(show) {
  $("start").hidden = !show;
  $("workspace").hidden = show || !rack();
  $("start-cancel").hidden = !rack();
  if (show) {
    ui.startChoice = null;
    renderStart();
  }
}

function renderStart() {
  $("opt-example").setAttribute("aria-pressed", String(ui.startChoice === "example"));
  $("opt-mini").setAttribute("aria-pressed", String(ui.startChoice === "mini"));
  $("opt-empty").setAttribute("aria-pressed", String(ui.startChoice === "empty"));
  $("empty-form").hidden = ui.startChoice !== "empty";
  const go = $("start-go");
  go.disabled = !ui.startChoice;
  go.textContent = ui.startChoice === "empty" ? "Create frame" : ui.startChoice ? "Open example" : "Choose an option";
}

function createFromStart() {
  const r = ui.startChoice === "example" ? M.exampleRack()
    : ui.startChoice === "mini" ? M.exampleMiniRack()
    : M.newRack($("new-name").value, $("new-units").value, $("new-depth").value, $("new-width").value);
  state = { ...state, racks: [...state.racks, r], current: r.id };
  ui.selected = null;
  ui.target = null;
  showStart(false);
  save();
  render();
  status(ui.startChoice === "empty" ? `Created ${r.units}U frame` : "Example loaded");
}

// ---------- drawing ----------

function fillSizeSelect(select, max, value) {
  select.replaceChildren(...Array.from({ length: max }, (_, i) => el("option", { value: i + 1 }, `${i + 1}U`)));
  if (value) select.value = String(value);
}

function renderTop() {
  const pick = $("rack-pick");
  pick.hidden = state.racks.length < 2;
  pick.replaceChildren(...state.racks.map((r) => el("option", { value: r.id }, `${r.name} (${r.units}U)`)));
  if (state.current) pick.value = state.current;
}

const LIB_GROUPS = [
  { name: "Networking", test: (p) => ["patch", "brush", "switch", "router"].includes(p.kind) },
  { name: "Computers and storage", test: (p) => ["server", "nas", "pi"].includes(p.kind) || /mini pc/i.test(p.name) },
  { name: "Power", test: (p) => ["pdu", "ups"].includes(p.kind) },
  { name: "Shelves and covers", test: () => true },
];

function renderLibrary() {
  const left = M.PRESETS.map((p, i) => ({ p, i }));
  const info = $("lib-info");
  const tell = (p) => { info.textContent = p ? `${p.name}: ${M.about(p.kind)}` : "Point at a device to see what it does."; };
  tell(null);
  $("library").replaceChildren(...LIB_GROUPS.map((g, gi) => {
    const items = left.filter(({ p }) => g.test(p));
    for (const it of items) left.splice(left.indexOf(it), 1);
    const det = el("details", { class: "rw-lib-group" },
      el("summary", {}, el("span", {}, g.name), el("small", {}, String(items.length))),
      el("ul", { class: "rw-lib-list" }, ...items.map(({ p, i }) => el("li", {},
        el("button", {
          type: "button", class: "rw-lib-item", draggable: "true",
          title: firstSentence(M.about(p.kind)),
          "aria-label": `Add ${p.name}, ${p.size}U. ${firstSentence(M.about(p.kind))}`,
          onclick: () => addPreset(p),
          onmouseenter: () => tell(p), onfocus: () => tell(p),
          ondragstart: (e) => startDrag(e, { kind: "preset", index: i, size: p.size }),
          ondragend: endDrag,
        }, el("span", {}, p.name), el("small", {}, `${p.size}U${p.watts ? ` · ${p.watts} W` : ""}`))))));
    if (gi === 0) det.open = true;
    return el("li", {}, det);
  }));
}

const firstSentence = (t) => t.split(/(?<=\.)\s/)[0];
const slots = (n) => `${n} slot${n === 1 ? "" : "s"}`;

function renderRack() {
  const r = rack();
  const host = $("rack");
  host.classList.toggle("rw-rear", ui.face === "rear");
  $("rack-h").textContent = r.name;
  $("rack-meta").textContent = `${r.width || 19}-inch · ${r.units}U · ${r.depth} mm deep`;
  $("view2d").classList.toggle("rw-rack-10", r.width === 10);
  for (const f of ["3d", "front", "rear"]) $(`face-${f}`).setAttribute("aria-pressed", String(ui.face === f));
  const is3d = ui.face === "3d";
  $("view3d").hidden = !is3d;
  $("bar3d").hidden = !is3d;
  $("hint3d").hidden = !is3d;
  $("view2d").hidden = is3d;
  $("hint2d").hidden = is3d;
  if (is3d) show3d(); else scene3d?.stop();

  const rows = `repeat(${r.units}, var(--rw-row))`;
  const scale = () => {
    const s = el("div", { class: "rw-scale", "aria-hidden": "true" });
    s.style.gridTemplateRows = rows;
    for (let u = r.units; u >= 1; u--) s.append(el("span", {}, String(u)));
    return s;
  };

  const bay = el("div", { class: "rw-bay", id: "bay", role: "group", "aria-label": `${r.units}U rack, ${ui.face} view` });
  bay.style.gridTemplateRows = rows;
  const used = M.occupied(r);
  for (let u = 1; u <= r.units; u++) {
    if (used.has(u)) continue;
    const isTarget = ui.target === u;
    const slot = el("button", {
      type: "button", class: "rw-slot", "aria-pressed": String(isTarget),
      "aria-label": isTarget ? `U${u}, chosen for the next device` : `Empty U${u}. Choose as the spot for the next device`,
      onclick: () => { ui.target = isTarget ? null : u; render(); },
    }, isTarget ? "Next device goes here" : `U${u} empty`);
    slot.style.gridRow = `${r.units - u + 1} / span 1`;
    bay.append(slot);
  }
  for (const d of r.devices) {
    const deep = d.depth > r.depth;
    const label = ui.face === "rear" ? (d.rear || "No rear ports") : d.name;
    const btn = el("button", {
      type: "button", class: `rw-dev rw-dev-size-${d.size}`, draggable: "true",
      "aria-pressed": String(ui.selected === d.id), dataset: { id: d.id },
      "aria-label": `${d.name}, ${uRange(d)}, ${d.size}U${deep ? ", deeper than the frame" : ""}${ui.face === "rear" ? `. Rear: ${d.rear || "no rear ports"}` : ""}`,
      onclick: () => select(d.id),
      ondragstart: (e) => startDrag(e, { kind: "device", id: d.id, size: d.size }),
      ondragend: endDrag,
    },
    el("span", { class: "rw-dev-name" },
      deep ? el("span", { class: "rw-flag", "aria-hidden": "true" }, "!") : null,
      ui.face === "rear" && !d.rear ? el("em", {}, label) : label),
    el("small", {}, `${uRange(d)} · ${d.size}U`));
    btn.style.gridRow = `${r.units - (d.u + d.size - 1) + 1} / span ${d.size}`;
    bay.append(btn);
  }
  bay.addEventListener("dragover", onDragOver);
  bay.addEventListener("dragleave", (e) => { if (!bay.contains(e.relatedTarget)) clearDropMark(); });
  bay.addEventListener("drop", onDrop);
  host.replaceChildren(scale(), bay, scale());
}

function renderProps() {
  const r = rack();
  const d = r.devices.find((x) => x.id === ui.selected);
  $("props-form").hidden = !d;
  $("props-actions").hidden = !d;
  $("props-empty").hidden = !!d;
  $("props-about").hidden = !d;
  $("props-facts").hidden = !d;
  if (!d) { $("props-h").textContent = "Nothing selected"; return; }
  $("props-h").textContent = d.name;
  $("props-about").textContent = M.about(d.kind);
  const facts = [`Takes ${slots(d.size)} (U${d.size > 1 ? `${d.u} to ${d.u + d.size - 1}` : d.u})`];
  if (d.watts) facts.push(`uses about ${d.watts} W`);
  if (d.depth) facts.push(`${d.depth} mm long`);
  $("props-facts").textContent = facts.join(" · ");
  const keep = document.activeElement;
  const setVal = (id, v) => { if ($(id) !== keep) $(id).value = v; };
  setVal("p-name", d.name);
  setVal("p-rear", d.rear || "");
  fillSizeSelect($("p-size"), Math.min(12, r.units), d.size);
  setVal("p-watts", d.watts);
  setVal("p-depth", d.depth);
  $("p-capacity-field").hidden = d.kind !== "ups";
  setVal("p-capacity", d.capacity || 0);
  $("move-up").disabled = !M.fits(r, d.u + 1, d.size, d.id);
  $("move-down").disabled = !M.fits(r, d.u - 1, d.size, d.id);
}

function renderSummary() {
  const r = rack();
  const s = M.summary(r);
  $("meter-fill").style.width = `${Math.round((s.used / r.units) * 100)}%`;
  const rows = [
    ["Slots used", `${s.used} of ${r.units}`],
    ["Empty slots", `${s.free}`],
    ["Rack height", `${s.heightMm} mm (${(s.heightMm / 25.4).toFixed(1)} in)`],
    ["Total power", `${s.watts} W`],
  ];
  if (s.capacity) rows.push(["Battery backup load", `${Math.round((s.watts / s.capacity) * 100)}% of ${s.capacity} W`]);
  rows.push(["Longest device", s.deepest ? `${s.deepest} mm (rack is ${r.depth} mm deep)` : "None yet"]);
  $("summary").replaceChildren(...rows.flatMap(([k, v]) => [el("dt", {}, k), el("dd", {}, v)]));

  const warnings = [];
  if (s.overload) warnings.push(`Your gear uses ${s.watts - s.capacity} W more than the battery backup can handle. Use a bigger UPS or remove something.`);
  for (const d of s.tooDeep) warnings.push(`${d.name} is ${d.depth - r.depth} mm longer than the rack is deep, so it will stick out the back. Pick a deeper rack or a shorter device.`);
  if (s.free === 0) warnings.push("The rack is full. Remove something or pick a taller rack.");
  $("warnings").replaceChildren(...warnings.map((w) => el("li", {}, w)));
}

function renderFrame() {
  const r = rack();
  const keep = document.activeElement;
  if ($("f-name") !== keep) $("f-name").value = r.name;
  if ($("f-depth") !== keep) $("f-depth").value = r.depth;
  $("f-width").value = String(r.width || 19);
  const units = $("f-units");
  const heights = [...new Set([...M.HEIGHTS, r.units])].sort((a, b) => a - b);
  units.replaceChildren(...heights.map((h) => el("option", { value: h }, `${h}U`)));
  units.value = String(r.units);
  const del = $("delete-rack");
  del.textContent = ui.confirmDelete ? `Delete "${r.name}" for good` : "Delete rack";
  del.classList.toggle("rw-btn-danger", ui.confirmDelete);
}

function render() {
  renderTop();
  const r = rack();
  if (!r) { showStart(true); return; }
  if (!$("start").hidden) return;
  $("workspace").hidden = false;
  if (ui.selected && !r.devices.some((d) => d.id === ui.selected)) ui.selected = null;
  if (ui.target && M.occupied(r).has(ui.target)) ui.target = null;
  $("lib-hint").textContent = ui.target
    ? `Next device goes at U${ui.target}. Click a device below to place it.`
    : "Click to add at the top free slot. Click an empty slot first to choose the spot, or drag a device onto the rack.";
  renderRack();
  renderProps();
  renderSummary();
  renderFrame();
}

// ---------- 3D view ----------
// three.js loads only the first time the 3D view is opened.

let scene3d = null;
let scene3dLoading = null;

function palette() {
  const cs = getComputedStyle(document.documentElement);
  const v = (name, fallback) => cs.getPropertyValue(name).trim() || fallback;
  return {
    frame: v("--rule", "#526267"),
    tick: v("--ink-soft", "#b6c5cc"),
    inkSoft: v("--ink-soft", "#b6c5cc"),
    paper: v("--paper", "#05090d"),
    tray: v("--rule", "#526267"),
    device: v("--surface", "#0c141c"),
    face: v("--surface-elevated", "#131f2a"),
    edge: v("--ink-soft", "#b6c5cc"),
    accent: v("--accent", "#9bd2d6"),
    ink: v("--ink", "#eaf0f2"),
    grid: v("--rule", "#526267"),
  };
}

async function show3d() {
  const box = $("view3d");
  if (!scene3d) {
    if (!scene3dLoading) {
      box.append(el("p", { class: "rw-3d-msg", id: "msg3d" }, "Loading 3D view\u2026"));
      scene3dLoading = import("./scene.js?v=2")
        .then((mod) => mod.createRackScene({
          canvas: $("rack-canvas"),
          onSelect: (id) => { ui.selected = id; ui.target = null; render(); },
          onHover: showTip,
        }))
        .catch(() => null);
    }
    scene3d = await scene3dLoading;
    $("msg3d")?.remove();
    if (!scene3d) {
      box.append(el("p", { class: "rw-3d-msg" }, "This browser can't show the 3D view. Front and Rear still work."));
      return;
    }
    new ResizeObserver(() => scene3d.resize()).observe(box);
  }
  if (ui.face !== "3d" || !rack()) return;
  scene3d.start();
  scene3d.update(rack(), ui.selected, palette(), { ...ui.opts3d });
  renderBar3d();
}

// What the pointer is over in 3D: name, position, size, power, depth.
function showTip(info) {
  const tip = $("tip3d");
  const r = rack();
  const d = info && r?.devices.find((x) => x.id === info.id);
  if (!d) { tip.hidden = true; return; }
  const bits = [`${uRange(d)} · ${d.size}U`, `${d.depth} mm deep`];
  if (d.watts) bits.push(`${d.watts} W`);
  tip.replaceChildren(
    el("strong", {}, d.name),
    el("span", { class: "rw-tip-about" }, firstSentence(M.about(d.kind))),
    el("span", {}, bits.join(" · ")),
    ...(d.depth > r.depth ? [el("div", { class: "rw-tip-warn" }, `! ${d.depth - r.depth} mm deeper than the frame`)] : []),
  );
  const box = $("view3d");
  tip.hidden = false;
  tip.style.left = `${Math.min(info.x, box.clientWidth - 250)}px`;
  tip.style.top = `${Math.min(info.y, box.clientHeight - 80)}px`;
}

function renderBar3d() {
  for (const b of document.querySelectorAll("#bar3d [data-opt]")) b.setAttribute("aria-pressed", String(!!ui.opts3d[b.dataset.opt]));
  const view = scene3d?.view || "iso";
  for (const b of document.querySelectorAll("#bar3d [data-cam]")) b.setAttribute("aria-pressed", String(b.dataset.cam === view));
}

function saveOpts3d() {
  try { localStorage.setItem("rackwright-3d", JSON.stringify(ui.opts3d)); } catch { /* private mode */ }
}

// ---------- actions ----------

function select(id) {
  ui.selected = ui.selected === id ? null : id;
  ui.target = null;
  render();
  focusDevice(ui.selected);
}

function focusDevice(id) {
  if (!id) return;
  const btn = document.querySelector(`.rw-dev[data-id="${id}"]`);
  if (btn) btn.focus();
}

function addPreset(p, atU) {
  const r = rack();
  const res = M.addDevice(r, p, atU ?? ui.target ?? undefined);
  if (!res) { status(`No room for a ${p.size}U device. Free up ${p.size} units in a row first.`); return; }
  ui.selected = res.device.id;
  ui.target = null;
  commit(res.rack, `Added ${res.device.name} at ${uRange(res.device)}`);
}

function moveSelected(delta) {
  const r = rack();
  const d = r.devices.find((x) => x.id === ui.selected);
  if (!d) return;
  if (commit(M.moveDevice(r, d.id, d.u + delta))) focusDevice(d.id);
  else status(delta > 0 ? "Something is in the way above." : "Something is in the way below.");
}

function removeSelected() {
  const r = rack();
  const d = r.devices.find((x) => x.id === ui.selected);
  if (!d) return;
  ui.selected = null;
  commit(M.removeDevice(r, d.id), `Removed ${d.name}`);
}

function updateSelected(patch) {
  const r = rack();
  const next = M.updateDevice(r, ui.selected, patch);
  if (!next) {
    status("No room to grow it here. Move it down or free the units above.");
    renderProps();
    return;
  }
  commit(next);
}

// ---------- drag and drop ----------

function startDrag(e, what) {
  drag = what;
  e.dataTransfer.effectAllowed = "move";
  e.dataTransfer.setData("text/plain", "rackwright");
  if (what.kind === "device") requestAnimationFrame(() => e.target.classList.add("rw-dragging"));
}

function endDrag(e) {
  drag = null;
  e.target.classList.remove("rw-dragging");
  clearDropMark();
}

// The lowest unit a dragged device would fill if dropped at this pointer.
function dropUnit(e) {
  const bay = $("bay");
  const r = rack();
  const box = bay.getBoundingClientRect();
  const gap = 2;
  const pitch = (box.height - gap * 2 + gap) / r.units;
  const row = Math.min(r.units - 1, Math.max(0, Math.floor((e.clientY - box.top - gap) / pitch)));
  const topU = r.units - row;
  return { u: topU - drag.size + 1, pitch };
}

function dropFits(u) {
  const r = rack();
  return M.fits(r, u, drag.size, drag.kind === "device" ? drag.id : undefined);
}

function clearDropMark() {
  document.querySelector(".rw-drop")?.remove();
}

function onDragOver(e) {
  if (!drag) return;
  const { u, pitch } = dropUnit(e);
  const ok = dropFits(u);
  e.dataTransfer.dropEffect = ok ? "move" : "none";
  if (ok) e.preventDefault();
  const bay = $("bay");
  let mark = bay.querySelector(".rw-drop");
  if (!ok) { mark?.remove(); return; }
  if (!mark) { mark = el("div", { class: "rw-drop", "aria-hidden": "true" }); bay.append(mark); }
  const r = rack();
  mark.style.top = `${2 + (r.units - (u + drag.size - 1)) * pitch}px`;
  mark.style.height = `${drag.size * pitch - 2}px`;
}

function onDrop(e) {
  if (!drag) return;
  e.preventDefault();
  const { u } = dropUnit(e);
  const what = drag;
  clearDropMark();
  if (!dropFits(u)) return;
  if (what.kind === "preset") {
    addPreset(M.PRESETS[what.index], u);
  } else {
    const r = rack();
    const d = r.devices.find((x) => x.id === what.id);
    ui.selected = what.id;
    commit(M.moveDevice(r, what.id, u), `Moved ${d.name} to ${uRange({ ...d, u })}`);
  }
}

// ---------- import / export ----------

function exportJson() {
  const r = rack();
  const data = JSON.stringify({ v: 1, current: r.id, racks: [r] }, null, 2);
  const url = URL.createObjectURL(new Blob([data], { type: "application/json" }));
  const a = el("a", { href: url, download: `rackwright-${r.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "rack"}.json` });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  status(`Exported ${r.name}`);
}

async function importJson(file) {
  try {
    const incoming = M.sanitize(JSON.parse(await file.text()));
    if (!incoming.racks.length) throw new Error("empty");
    const ids = new Set(state.racks.map((r) => r.id));
    const added = incoming.racks.map((r) => (ids.has(r.id) ? { ...r, id: M.uid() } : r));
    state = { ...state, racks: [...state.racks, ...added], current: added[0].id };
    ui.selected = null;
    showStart(false);
    save();
    render();
    status(`Imported ${added.length === 1 ? added[0].name : `${added.length} racks`}`);
  } catch {
    status("That file isn't a Rackwright export. Pick a .json file saved from Export.");
  }
}

// ---------- wiring ----------

function wire() {
  applySimple();
  $("adv-toggle").addEventListener("click", () => {
    simple = !simple;
    try { localStorage.setItem("rackwright-simple", simple ? "1" : "0"); } catch { /* private mode */ }
    applySimple();
    status(simple ? "Showing the basics" : "Showing all options");
  });
  // Open the guide until it has been closed once.
  try { $("guide").open = localStorage.getItem("rackwright-guide") !== "closed"; } catch { $("guide").open = true; }
  $("guide").addEventListener("toggle", () => {
    try { localStorage.setItem("rackwright-guide", $("guide").open ? "open" : "closed"); } catch { /* private mode */ }
  });
  fillSizeSelect($("c-size"), 8, 1);
  $("new-units").replaceChildren(...M.HEIGHTS.map((h) => el("option", { value: h }, `${h}U`)));
  $("new-units").value = "12";

  $("opt-example").addEventListener("click", () => { ui.startChoice = "example"; renderStart(); });
  $("opt-mini").addEventListener("click", () => { ui.startChoice = "mini"; renderStart(); });
  $("new-width").addEventListener("change", (e) => {
    if (e.target.value === "10") { $("new-units").value = "8"; $("new-depth").value = "250"; }
    else { $("new-units").value = "12"; $("new-depth").value = "600"; }
  });
  $("opt-empty").addEventListener("click", () => { ui.startChoice = "empty"; renderStart(); });
  $("start-go").addEventListener("click", createFromStart);
  $("empty-form").addEventListener("submit", (e) => { e.preventDefault(); createFromStart(); });
  $("start-cancel").addEventListener("click", () => { showStart(false); render(); });
  $("new-rack").addEventListener("click", () => showStart(true));

  $("rack-pick").addEventListener("change", (e) => {
    state = { ...state, current: e.target.value };
    ui.selected = null; ui.target = null; ui.confirmDelete = false;
    save();
    render();
  });

  $("face-3d").addEventListener("click", () => { ui.face = "3d"; render(); });
  for (const b of document.querySelectorAll("#bar3d [data-cam]")) {
    b.addEventListener("click", () => { if (scene3d) { scene3d.setView(b.dataset.cam); renderBar3d(); } });
  }
  for (const b of document.querySelectorAll("#bar3d [data-opt]")) {
    b.addEventListener("click", () => { ui.opts3d[b.dataset.opt] = !ui.opts3d[b.dataset.opt]; saveOpts3d(); show3d(); });
  }
  $("face-front").addEventListener("click", () => { ui.face = "front"; render(); });
  $("face-rear").addEventListener("click", () => { ui.face = "rear"; render(); });

  $("custom-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("c-name").value.trim();
    if (!name) return;
    addPreset({ kind: "custom", name, size: Number($("c-size").value), watts: $("c-watts").value, depth: $("c-depth").value, rear: "" });
    $("c-name").value = "";
  });

  $("props-form").addEventListener("submit", (e) => e.preventDefault());
  $("p-name").addEventListener("change", (e) => updateSelected({ name: e.target.value }));
  $("p-rear").addEventListener("change", (e) => updateSelected({ rear: e.target.value }));
  $("p-size").addEventListener("change", (e) => updateSelected({ size: Number(e.target.value) }));
  $("p-watts").addEventListener("change", (e) => updateSelected({ watts: e.target.value }));
  $("p-depth").addEventListener("change", (e) => updateSelected({ depth: e.target.value }));
  $("p-capacity").addEventListener("change", (e) => updateSelected({ capacity: e.target.value }));
  $("move-up").addEventListener("click", () => moveSelected(1));
  $("move-down").addEventListener("click", () => moveSelected(-1));
  $("remove").addEventListener("click", removeSelected);

  $("frame-form").addEventListener("submit", (e) => e.preventDefault());
  $("f-name").addEventListener("change", (e) => commit({ ...rack(), name: e.target.value.trim().slice(0, 80) || rack().name }));
  const resize = () => {
    const next = M.resizeRack(rack(), $("f-units").value, $("f-depth").value, $("f-width").value);
    if (!commit(next)) { status("Some devices sit above that height. Move them down first."); renderFrame(); }
  };
  $("f-units").addEventListener("change", resize);
  $("f-depth").addEventListener("change", resize);
  $("f-width").addEventListener("change", resize);

  $("delete-rack").addEventListener("click", () => {
    if (!ui.confirmDelete) { ui.confirmDelete = true; renderFrame(); return; }
    const gone = rack();
    const racks = state.racks.filter((r) => r.id !== gone.id);
    state = { ...state, racks, current: racks[0]?.id ?? null };
    ui.confirmDelete = false; ui.selected = null; ui.target = null;
    save();
    render();
    status(`Deleted ${gone.name}`);
  });
  document.addEventListener("click", (e) => {
    if (ui.confirmDelete && e.target !== $("delete-rack")) { ui.confirmDelete = false; if (rack()) renderFrame(); }
  });

  $("export").addEventListener("click", () => { if (rack()) exportJson(); else status("Nothing to export yet."); });
  $("import-file").addEventListener("change", (e) => {
    const f = e.target.files?.[0];
    if (f) importJson(f);
    e.target.value = "";
  });

  document.addEventListener("keydown", (e) => {
    if (!rack() || !$("start").hidden) return;
    const tag = e.target.tagName;
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
    if (e.key === "Escape") { ui.selected = null; ui.target = null; render(); return; }
    if (!ui.selected) return;
    if (e.key === "ArrowUp") { e.preventDefault(); moveSelected(1); }
    else if (e.key === "ArrowDown") { e.preventDefault(); moveSelected(-1); }
    else if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); removeSelected(); }
  });
}

wire();
renderLibrary();
await load();
render();
