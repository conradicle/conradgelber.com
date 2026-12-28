// The homelab map page: lists, details and keys. scene.js draws, model.js decides what a step means.
import { toolStore } from "/hub/lib/store.js";
import { STEPS, START, CABLES, POWER, goTo, choosePart, chooseCable, back, applyNames, cleanNames, describeCables, lengthText } from "./model.js?v=1";
import { panel, cable as cableStats } from "./stats.js?v=1";

const $ = (s) => document.querySelector(s);
const store = toolStore("homelab-map");
const reduced = matchMedia("(prefers-reduced-motion: reduce)"), phone = matchMedia("(max-width: 700px)");
let state = START, boxes = applyNames(null), cables = describeCables(null, boxes), lengths = {}, rear = false, scene = null, status = "";
let data = null, skew = 0;                                                   // the latest readings, and how far this clock is from the server's
const now = () => Date.now() + skew;

const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter((k) => k != null)); return e; };
const NS = "http://www.w3.org/2000/svg";
const svg = (tag, attrs, ...kids) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); e.append(...kids); return e; };
// The cable as it looks in the scene: its colour and at least two repeats of its dash pattern.
const swatch = (c) => svg("svg", { class: "swatch", width: 36, height: 8, viewBox: "0 0 36 8", "aria-hidden": "true" }, svg("line", { class: "jacket", x1: 0, y1: 4, x2: 36, y2: 4 }), svg("line", { x1: 0, y1: 4, x2: 36, y2: 4, stroke: c.color, "stroke-width": 5, "stroke-dasharray": c.dash.map((v) => (v * Math.min(0.5, 18 / c.dash.reduce((a, b) => a + b))).toFixed(2)).join(" ") || "none" }));
const chip = (c) => { const e = el("i", { className: c.drawn ? "chip" : "chip spare", textContent: c.n }); if (c.color) e.style.background = c.color; return e; };
const press = (b, on) => { b.setAttribute("aria-pressed", String(on)); return b; };
const current = () => boxes.find((b) => b.id === state.box);
const flat = () => document.body.classList.contains("no-3d");               // no 3D view: the lists and details are the whole page
// `quiet` text only says where you are, so a small screen leaves it to screen readers. Problems are always shown.
function say(text, quiet = false) { if (text === status) return; $("#status").textContent = status = text; $("#status").classList.toggle("quiet", quiet); }
const where = (s, b) => (flat() ? (s.step === 3 ? b.name : "All boxes") : s.step === 3 ? (b.parts.length ? `${b.name}, open` : `${b.name} stays closed`) : STEPS[s.step]);

function show(next) {
  if (next === state) return;
  const before = state; state = next; render(before); scene?.setState(state); setSheet(flat() && (state.step === 3 || !!state.cable));
  const b = current();
  const c = state.cable !== before.cable && cables.find((x) => x.id === state.cable);
  if (c) say(`Cable ${c.n}, ${c.label}`, true);
  else if (state.step !== before.step || state.box !== before.box || state.cable !== before.cable) say(where(state, b), true);
}
const open = (box) => show(goTo(state, 3, box));

function render(before = state) {
  const b = current(), focus = document.activeElement?.dataset?.key;
  for (const s of document.querySelectorAll("[data-step]")) press(s, Number(s.dataset.step) === state.step);

  $("#boxes").replaceChildren(...boxes.map((x) => {
    const button = press(el("button", { type: "button", onclick: () => (state.step === 3 && state.box === x.id && !state.cable ? show(goTo(state, 2)) : open(x.id)) }, el("b", { textContent: x.name }), el("span", { className: "line" }, x.plain, mark(x.id))), state.box === x.id && state.step === 3);
    button.dataset.key = "box-" + x.id; return el("li", {}, button);
  }));

  const cableRow = (c) => {
    const button = press(el("button", { type: "button", onclick: () => show(chooseCable(state, c.id)) }, chip(c), el("b", { textContent: c.label }), c.drawn ? swatch(c) : null), state.cable === c.id);
    button.dataset.key = "cable-" + c.id;
    if (c.drawn) { button.addEventListener("pointerenter", () => scene?.point({ cable: c.id })); button.addEventListener("pointerleave", () => scene?.point(null)); }
    return el("li", {}, button);
  };
  $("#cables").replaceChildren(...cables.filter((x) => x.drawn).map(cableRow));
  $("#spare").replaceChildren(...cables.filter((x) => !x.drawn).map(cableRow));

  const kids = [], c = cables.find((x) => x.id === state.cable);
  if (c) kids.push(...cableCard(c));
  else if (state.step === 3) {
    kids.push(el("header", {}, el("h2", { textContent: b.name }), b.plain ? el("p", { className: "plain", textContent: b.plain }) : null), statsBlock(b.id));
    if (b.parts.length) kids.push(
      el("h3", { textContent: "Parts" }),
      el("ul", { className: "parts" }, ...b.parts.map((p) => {
        const button = press(el("button", { type: "button", onclick: () => show(choosePart(state, p.id)) }, el("b", { textContent: p.name }), p.plain ? el("span", { textContent: p.plain }) : null), state.part === p.id);
        button.dataset.key = "part-" + p.id; return el("li", {}, button);
      })),
      el("p", { className: "note", textContent: "The outside is measured." }));
    else kids.push(el("p", { textContent: "This one stays closed on the map." }));
    kids.push(el("h3", { textContent: "Cables" }), el("ul", { className: "parts plugs" }, ...cables.filter((x) => x.ends.includes(b.id)).map((x) => {
      const button = el("button", { type: "button", onclick: () => show(chooseCable(state, x.id)) }, chip(x), el("span", {}, el("b", { textContent: x.label }), x.sides.find((s) => s.box === b.id).port || null));
      button.dataset.key = "plug-" + x.id; return el("li", {}, button);
    })));
  } else kids.push(
    el("h2", { className: "right-now" }, "Right now", block("span", "tag", "now", data?.sample ? sampleTag() : null)), overview(), el("p", { textContent: flat() ? "Pick a box to see its parts and readings, or a cable to see where it goes." : "Pick a box to take it apart, or a cable to follow it from plug to plug." }),
    flat() ? null : el("p", { className: "touch", textContent: "Drag to turn the model, and pinch to zoom." }), flat() ? null : el("dl", { className: "keys" }, ...[["1 2 3", "Go to a step"], ["Esc", "Back a step"], ["B", "Front or back"], ["Drag", "Turn the view"], ["Scroll", "Zoom"]].map(([k, v]) => el("div", {}, el("dt", { textContent: k }), el("dd", { textContent: v })))));
  const panel = $("#detail"), at = panel.dataset.box === String(c ? c.id : state.box) ? panel.scrollTop : 0;
  panel.replaceChildren(...kids.filter(Boolean)); panel.dataset.box = c ? c.id : state.box; panel.scrollTop = at;
  const chosen = panel.querySelector(".parts [aria-pressed=true]");           // bring it into the panel's view, never move the page
  if (chosen) { const p = panel.getBoundingClientRect(), c = chosen.getBoundingClientRect(); if (c.bottom > p.bottom) panel.scrollTop += c.bottom - p.bottom + 12; else { const top = panel.querySelector("header").getBoundingClientRect().bottom; if (c.top < top) panel.scrollTop -= top - c.top + 4; } }

  // the switch is the one box shown from behind to begin with, because that is where its ports are
  const side = rear !== (state.step === 3 && state.box === "switch") ? "front" : "back";
  $("#side .wide").textContent = `See the ${side}`;
  $("#scene-title").textContent = state.step === 3 ? b.name : "";
  $("#scene-note").textContent = state.step === 3 && b.parts.length ? "Layout inside is approximate" : state.step === 1 && !rear ? "Plugs are on the back" : state.step === 2 && phone.matches ? "Tap a box to open it" : "";
  caption(null);
  if (focus) refocus(focus, before);
}

// The lists are rebuilt on every change. Focus stays on the same button, or goes to the one that
// opened a card that has just closed, or else to the details that took its place.
function refocus(key, before) {
  const find = (k) => [...document.querySelectorAll(`[data-key="${k}"]`)].find((e) => e.offsetParent);
  const to = find(key) || (key === "close" && (find("plug-" + before.cable) || find("cable-" + before.cable))) || $("#detail");
  to.focus({ preventScroll: true });
}

// ---- the details sheet: only on a small screen, where it is a strip that pulls up over the model

const sheet = $("#sheet"), grip = $("#sheet-toggle");
function setSheet(up) { sheet.classList.toggle("up", up); grip.setAttribute("aria-expanded", String(up)); if (!up) $("#detail").scrollTop = 0; }
const isUp = () => sheet.classList.contains("up");
let pull = null, pulled = false;
sheet.addEventListener("pointerdown", (e) => { pulled = false; pull = phone.matches && (!isUp() || e.target.closest(".grip")) ? { y: e.clientY, id: e.pointerId } : null; });
addEventListener("pointerup", (e) => { const p = pull; pull = null; if (!p || p.id !== e.pointerId) return; const dy = e.clientY - p.y; if (Math.abs(dy) > 24) { pulled = true; setSheet(dy < 0); } });
addEventListener("pointercancel", () => { pull = null; });
sheet.addEventListener("click", (e) => { if (pulled) { pulled = false; e.stopPropagation(); e.preventDefault(); } }, true);   // a pull is not a tap
grip.addEventListener("click", () => setSheet(!isUp()));
$("#detail").addEventListener("focusin", (e) => { if (phone.matches && e.target !== $("#detail") && e.target.matches(":focus-visible")) setSheet(true); });

// Both ends, then what is known about it.
function cableCard(c) {
  const row = (k, v, more) => el("div", {}, el("dt", { textContent: k }), el("dd", {}, el("b", { textContent: v }), more ? el("span", { textContent: more }) : null));
  const close = el("button", { type: "button", className: "close", textContent: "Close", onclick: () => show(chooseCable(state, c.id)) }); close.dataset.key = "close";
  const head = el("header", {}, el("h2", {}, chip(c), " " + c.label), c.drawn ? swatch(c) : el("p", { className: "plain", textContent: "Not plugged in" }));
  if (!c.drawn) return [head, el("p", { textContent: "This cable isn't connected, so it isn't drawn." }), close];
  return [head, el("dl", { className: "facts" },
    row("From", c.sides[0].place, c.sides[0].port), row("To", c.sides[1].place, c.sides[1].port),
    row("Length", lengthText(lengths[c.id], c.ends.includes(null)))), cableBlock(c), close];
}

// ---- readings: each block below is replaced on its own when a new reading comes in or gets older

const diamond = () => svg("svg", { class: "diamond", width: 10, height: 10, viewBox: "0 0 10 10", "aria-hidden": "true" }, svg("path", { d: "M5 .5 9.5 5 5 9.5 .5 5Z" }));
const check = () => el("span", { className: "check" }, diamond(), "Check");
const sampleTag = () => el("span", { className: "sample", textContent: "Sample" });
const block = (tag, kind, id, ...kids) => { const e = el(tag, {}, ...kids); e.dataset[kind] = id; return e; };

function mark(id) { const p = panel(id, data, now()); return block("span", "mark", id, p.state === "check" ? check() : p.state === "stale" ? "Stale" : null); }
const factRow = (r, more = r.more) => { const e = el("div", {}, el("dt", { textContent: r.label }), el("dd", {}, el("b", { textContent: r.value }), r.check ? check() : null, more ? el("span", { textContent: more }) : null)); if (r.stale) e.className = "old"; return e; };
const ageLine = (p) => el("p", { className: "age" }, p.sample ? sampleTag() : null, el("span", { textContent: p.age }));

function statsBlock(id) {
  const p = panel(id, data, now()), e = block("section", "stats", id, ageLine(p));
  e.className = `stats is-${p.state}`; e.setAttribute("aria-label", "Readings");
  if (p.state === "none") { e.replaceChildren(el("p", { className: "big" }, el("b", { textContent: "No data" }))); return e; }
  const [n, words, more] = p.big || ["No data", "", ""];
  e.append(el("p", { className: "big" }, el("b", { textContent: n }), words ? ` ${words}` : "", more ? el("span", { textContent: more }) : null));
  if (p.checks.length) e.append(el("div", { className: "why" }, check(), el("ul", {}, ...p.checks.map((t) => el("li", { textContent: t })))));
  e.append(el("dl", { className: "facts" }, ...p.rows.map((r) => factRow(r))));
  if (p.note) e.append(el("p", { className: "note", textContent: p.note }));
  return e;
}
function cableBlock(c) {
  const p = cableStats(c.id, data, now()), to = [null, c.sides[1].place, c.sides[0].place], e = block("section", "cableStats", c.id);
  e.className = `stats is-${p.state}`;
  e.append(el("dl", { className: "facts" }, ...p.rows.map((r, i) => factRow(r, r.more || (to[i] ? `to ${to[i].toLowerCase().replace("mini pc", "mini PC")}` : "")))), c.id === "ctl_ups" && !p.sample ? "" : ageLine(p));
  return e;
}
function overview() {
  return el("ul", { className: "parts overview" }, ...boxes.map((x) => {
    const button = el("button", { type: "button", onclick: () => open(x.id) }, overviewRow(x.id)); button.dataset.key = "now-" + x.id; return el("li", {}, button);
  }));
}
function overviewRow(id) {
  const x = boxes.find((b) => b.id === id), p = panel(id, data, now()), e = block("span", "now", id, el("span", { className: "line" }, x.role, p.state === "check" ? check() : p.state === "stale" ? el("span", { textContent: p.age }) : null), x.plain ? el("span", { className: "exact", textContent: x.name }) : null, el("b", { textContent: p.big ? p.big[3] || `${p.big[0]} ${p.big[1]}` : "No data" }));
  e.className = `now is-${p.state}`; return e;
}

const REDRAW = { tag: () => block("span", "tag", "now", data?.sample ? sampleTag() : null), mark, stats: statsBlock, cableStats: (id) => cableBlock(cables.find((c) => c.id === id)), now: overviewRow };
function repaint() {
  for (const [kind, make] of Object.entries(REDRAW)) for (const e of document.querySelectorAll(`[data-${kind.replace(/[A-Z]/g, (l) => "-" + l.toLowerCase())}]`)) e.replaceWith(make(e.dataset[kind]));
  $("#sample").hidden = !data?.sample;
}
async function loadReadings() {
  try {
    const res = await fetch("/hub/api/homelab-map/stats", { cache: "no-store" });
    if (res.status === 401) { location.href = "/login/"; return; }
    if (!res.ok) throw new Error("readings");
    data = await res.json(); skew = data.now - Date.now();
  } catch { if (!data) say("The readings couldn't be loaded. Trying again in a minute."); }   // older readings stay, and go stale by themselves
  asked = Date.now(); repaint();
}
let asked = 0;
setInterval(() => { if (document.hidden) return; if (Date.now() - asked >= 60_000) loadReadings(); else repaint(); }, 10_000);
document.addEventListener("visibilitychange", () => { if (!document.hidden && Date.now() - asked >= 60_000) loadReadings(); });

// One line naming what the pointer is on, or the chosen part. On a phone it stands in for the labels.
function caption(hit) {
  const line = cables.find((c) => c.id === (hit ? hit.cable : state.cable) && c.drawn);
  $("#caption").classList.toggle("cable", !!line && !!hit);
  if (line) { $("#caption").hidden = false; $("#caption").replaceChildren(el("b", {}, chip(line), " " + line.label), ...(line.route.toLowerCase() === line.label.toLowerCase() ? [] : [el("span", { textContent: line.route })])); return; }
  const h = hit || (state.part ? { box: state.box, part: state.part } : null), b = h && boxes.find((x) => x.id === h.box), t = h?.part ? b.parts.find((p) => p.id === h.part) : b;
  $("#caption").hidden = !t; $("#caption").replaceChildren(...(t ? [el("b", { textContent: t.name }), ...(t.plain ? [el("span", { textContent: t.plain })] : [])] : []));
}

function picked(hit) {
  if (hit?.cable) { show(chooseCable(state, hit.cable)); return; }
  if (!hit && state.cable) { show({ ...state, cable: null }); return; }
  if (state.step !== 3) { if (hit) open(hit.box); return; }
  show(hit?.part ? choosePart(state, hit.part) : state.part ? { ...state, part: null } : state);
}

for (const b of document.querySelectorAll("[data-step]")) b.addEventListener("click", () => show(goTo(state, Number(b.dataset.step))));
$("#zoom-in").addEventListener("click", () => scene?.zoom(0.82));
$("#zoom-out").addEventListener("click", () => scene?.zoom(1.22));
const flip = () => { if (scene) { rear = scene.flip(); render(); } };
const reset = () => { scene?.reset(); rear = false; render(); };
$("#side").addEventListener("click", flip);
$("#reset").addEventListener("click", reset);
$("#power").addEventListener("click", (e) => { const on = e.currentTarget.getAttribute("aria-checked") !== "true"; e.currentTarget.setAttribute("aria-checked", String(on)); scene?.setPower(on); });
addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.("input,textarea,select")) return;
  if (["1", "2", "3"].includes(e.key)) show(goTo(state, Number(e.key)));
  else if (e.key === "Escape") { if (phone.matches && isUp()) { setSheet(false); grip.focus(); } else show(back(state)); }
  else if (e.key === "b" || e.key === "B") flip();
  else if (e.target === $("#canvas")) {
    const turn = { ArrowLeft: [-0.16, 0], ArrowRight: [0.16, 0], ArrowUp: [0, -0.12], ArrowDown: [0, 0.12] }[e.key];
    if (turn) scene?.orbit(...turn); else if (e.key === "+" || e.key === "=") scene?.zoom(0.82); else if (e.key === "-") scene?.zoom(1.22); else if (e.key === "Home") reset(); else return;
  } else return;
  e.preventDefault();
});
reduced.addEventListener("change", () => scene?.setStill(reduced.matches));
phone.addEventListener("change", () => { setSheet(false); render(); });
addEventListener("pageshow", (e) => { if (e.persisted) location.reload(); });

function useNames(names) { boxes = applyNames(names); cables = describeCables(names, boxes); $("#names-missing").hidden = !!names; render(); scene?.setNames(boxes); }
async function loadNames() {
  try { useNames(cleanNames((await store.get("names"))?.value)); } catch { $("#names-missing").hidden = true; say("The exact names couldn't be loaded. Reload to try again."); }
}
$("#names-file").addEventListener("change", async (e) => {
  const file = e.target.files[0]; e.target.value = ""; if (!file) return;
  let names = null;
  try { if (file.size < 50_000) names = cleanNames(JSON.parse(await file.text())); } catch { /* not JSON */ }
  if (!names) { say("That file has no names this page can use."); return; }
  try { await store.set("names", names); useNames(names); say("Names saved."); } catch { say("The names couldn't be saved. Try again."); }
});

function noScene(text) { scene = null; document.body.classList.add("no-3d"); $("#scene-message").hidden = false; $("#scene-message").textContent = text; $("#power").hidden = true; render(); say(where(state, current()), true); }
async function loadScene() {
  let create;
  try { ({ createScene: create } = await import("./scene.js?v=1")); } catch { noScene("The 3D view couldn't load. The lists still work."); return; }
  scene = create({ canvas: $("#canvas"), labelLayer: $("#labels"), tagLayer: $("#tags"), boxes, cables: CABLES, power: POWER, onPick: picked, onHover: caption, onLost: () => noScene("The 3D view stopped. Reload to bring it back. The lists still work.") });
  if (!scene) { noScene("This browser can't show the 3D view. The lists still work."); return; }
  scene.setStill(reduced.matches); scene.setState(state);
  try { await scene.load("model/homelab.gltf?v=1", await paths); $("#scene-message").hidden = true; if (/Loading/.test($("#status").textContent)) say(STEPS[state.step], true); }
  catch { scene?.dispose(); noScene("The model couldn't load. Reload to try again."); }
}
const paths = fetch("model/cables.json?v=1").then((r) => (r.ok ? r.json() : Promise.reject(new Error("cables")))).then((d) => d.cables);
paths.then((list) => { lengths = Object.fromEntries(list.map((c) => [c.id, c.length_mm])); render(); }, () => {});
render(); loadNames(); loadReadings(); loadScene();
