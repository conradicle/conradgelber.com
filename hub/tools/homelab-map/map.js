// The homelab map page: lists, details and keys. scene.js draws, model.js decides what a step means.
import { toolStore } from "/hub/lib/store.js";
import { STEPS, START, CABLES, POWER, goTo, choosePart, chooseCable, back, applyNames, cleanNames, describeCables, lengthText } from "./model.js?v=1";

const $ = (s) => document.querySelector(s);
const store = toolStore("homelab-map");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let state = START, boxes = applyNames(null), cables = describeCables(null, boxes), lengths = {}, rear = false, scene = null, status = "";

const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter((k) => k != null)); return e; };
const NS = "http://www.w3.org/2000/svg";
const svg = (tag, attrs, ...kids) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); e.append(...kids); return e; };
// The cable as it looks in the scene: its colour and at least two repeats of its dash pattern.
const swatch = (c) => svg("svg", { class: "swatch", width: 36, height: 8, viewBox: "0 0 36 8", "aria-hidden": "true" }, svg("line", { class: "jacket", x1: 0, y1: 4, x2: 36, y2: 4 }), svg("line", { x1: 0, y1: 4, x2: 36, y2: 4, stroke: c.color, "stroke-width": 5, "stroke-dasharray": c.dash.map((v) => (v * Math.min(0.5, 18 / c.dash.reduce((a, b) => a + b))).toFixed(2)).join(" ") || "none" }));
const chip = (c) => { const e = el("i", { className: c.drawn ? "chip" : "chip spare", textContent: c.n }); if (c.color) e.style.background = c.color; return e; };
const press = (b, on) => { b.setAttribute("aria-pressed", String(on)); return b; };
const current = () => boxes.find((b) => b.id === state.box);
function say(text) { if (text !== status) $("#status").textContent = status = text; }

function show(next) {
  if (next === state) return;
  const before = state; state = next; render(); scene?.setState(state);
  const b = current();
  const c = state.cable !== before.cable && cables.find((x) => x.id === state.cable);
  if (c) say(`Cable ${c.n}, ${c.label}`);
  else if (state.step !== before.step || state.box !== before.box || state.cable !== before.cable) say(state.step === 3 ? (b.parts.length ? `${b.name}, open` : `${b.name} stays closed`) : STEPS[state.step]);
}
const open = (box) => show(goTo(state, 3, box));

function render() {
  const b = current(), focus = document.activeElement?.dataset?.key;
  for (const s of document.querySelectorAll("[data-step]")) press(s, Number(s.dataset.step) === state.step);

  $("#boxes").replaceChildren(...boxes.map((x) => {
    const button = press(el("button", { type: "button", onclick: () => open(x.id) }, el("b", { textContent: x.name }), x.plain ? el("span", { textContent: x.plain }) : null), state.box === x.id && state.step === 3);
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
    kids.push(el("header", {}, el("h2", { textContent: b.name }), b.plain ? el("p", { className: "plain", textContent: b.plain }) : null));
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
    el("h2", { textContent: "Choose a box" }), el("p", { textContent: "Pick one in the scene or the list to take it apart. Pick a cable to follow it from plug to plug." }),
    el("dl", { className: "keys" }, ...[["1 2 3", "Go to a step"], ["Esc", "Back a step"], ["B", "Front or back"], ["Drag", "Turn the view"], ["Scroll", "Zoom"]].map(([k, v]) => el("div", {}, el("dt", { textContent: k }), el("dd", { textContent: v })))));
  const panel = $("#detail"), at = panel.dataset.box === String(c ? c.id : state.box) ? panel.scrollTop : 0;
  panel.replaceChildren(...kids.filter(Boolean)); panel.dataset.box = c ? c.id : state.box; panel.scrollTop = at;
  const chosen = panel.querySelector(".parts [aria-pressed=true]");           // bring it into the panel's view, never move the page
  if (chosen) { const p = panel.getBoundingClientRect(), c = chosen.getBoundingClientRect(); if (c.bottom > p.bottom) panel.scrollTop += c.bottom - p.bottom + 12; else { const top = panel.querySelector("header").getBoundingClientRect().bottom; if (c.top < top) panel.scrollTop -= top - c.top + 4; } }

  // the switch is the one box shown from behind to begin with, because that is where its ports are
  const side = rear !== (state.step === 3 && state.box === "switch") ? "front" : "back";
  $("#side .wide").textContent = `See the ${side}`;
  $("#scene-title").textContent = state.step === 3 ? b.name : "";
  $("#scene-note").textContent = state.step === 3 && b.parts.length ? "Layout inside is approximate" : state.step === 1 && !rear ? "Plugs are on the back" : "";
  caption(null);
  if (focus) document.querySelector(`[data-key="${focus}"]`)?.focus({ preventScroll: true });
}

// Both ends, then what is known about it. Speed, traffic and errors have no source yet.
function cableCard(c) {
  const row = (k, v, more) => el("div", {}, el("dt", { textContent: k }), el("dd", {}, el("b", { textContent: v }), more ? el("span", { textContent: more }) : null));
  const close = el("button", { type: "button", className: "close", textContent: "Close", onclick: () => show(chooseCable(state, c.id)) });
  const head = el("header", {}, el("h2", {}, chip(c), " " + c.label), c.drawn ? swatch(c) : el("p", { className: "plain", textContent: "Not plugged in" }));
  if (!c.drawn) return [head, el("p", { textContent: "This cable isn't connected, so it isn't drawn." }), close];
  return [head, el("dl", { className: "facts" },
    row("From", c.sides[0].place, c.sides[0].port), row("To", c.sides[1].place, c.sides[1].port),
    row("Length", lengthText(lengths[c.id], c.ends.includes(null))),
    ...(c.id === "ctl_ups" ? [] : [row("Link speed", "No data"), row("Traffic out", "No data"), row("Traffic back", "No data"), row("Errors", "No data")])), close];
}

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
  else if (e.key === "Escape") show(back(state));
  else if (e.key === "b" || e.key === "B") flip();
  else if (e.target === $("#canvas")) {
    const turn = { ArrowLeft: [-0.16, 0], ArrowRight: [0.16, 0], ArrowUp: [0, -0.12], ArrowDown: [0, 0.12] }[e.key];
    if (turn) scene?.orbit(...turn); else if (e.key === "+" || e.key === "=") scene?.zoom(0.82); else if (e.key === "-") scene?.zoom(1.22); else if (e.key === "Home") reset(); else return;
  } else return;
  e.preventDefault();
});
reduced.addEventListener("change", () => scene?.setStill(reduced.matches));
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

function noScene(text) { scene = null; document.body.classList.add("no-3d"); $("#scene-message").hidden = false; $("#scene-message").textContent = text; say(STEPS[state.step]); }
async function loadScene() {
  let create;
  try { ({ createScene: create } = await import("./scene.js?v=1")); } catch { noScene("The 3D view couldn't load. The lists still work."); return; }
  scene = create({ canvas: $("#canvas"), labelLayer: $("#labels"), tagLayer: $("#tags"), boxes, cables: CABLES, power: POWER, onPick: picked, onHover: caption, onLost: () => noScene("The 3D view stopped. Reload to bring it back. The lists still work.") });
  if (!scene) { noScene("This browser can't show the 3D view. The lists still work."); return; }
  scene.setStill(reduced.matches); scene.setState(state);
  try { await scene.load("model/homelab.gltf?v=1", await paths); $("#scene-message").hidden = true; if (/Loading/.test($("#status").textContent)) say(STEPS[state.step]); }
  catch { scene?.dispose(); noScene("The model couldn't load. Reload to try again."); }
}
const paths = fetch("model/cables.json?v=1").then((r) => (r.ok ? r.json() : Promise.reject(new Error("cables")))).then((d) => d.cables);
paths.then((list) => { lengths = Object.fromEntries(list.map((c) => [c.id, c.length_mm])); render(); }, () => {});
render(); loadNames(); loadScene();
