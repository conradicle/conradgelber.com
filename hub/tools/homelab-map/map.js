// The homelab map page: lists, details and keys. scene.js draws, model.js decides what a step means.
import { toolStore } from "/hub/lib/store.js";
import { STEPS, START, goTo, choosePart, back, applyNames, cleanNames } from "./model.js?v=1";

const $ = (s) => document.querySelector(s);
const store = toolStore("homelab-map");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let state = START, boxes = applyNames(null), scene = null, status = "";

const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter((k) => k != null)); return e; };
const press = (b, on) => { b.setAttribute("aria-pressed", String(on)); return b; };
const current = () => boxes.find((b) => b.id === state.box);
function say(text) { if (text !== status) $("#status").textContent = status = text; }

function show(next) {
  if (next === state) return;
  const before = state; state = next; render(); scene?.setState(state);
  const b = current();
  if (state.step !== before.step || state.box !== before.box) say(state.step === 3 ? (b.parts.length ? `${b.name}, open` : `${b.name} stays closed`) : STEPS[state.step]);
}
const open = (box) => show(goTo(state, 3, box));

function render() {
  const b = current(), focus = document.activeElement?.dataset?.key;
  for (const s of document.querySelectorAll("[data-step]")) press(s, Number(s.dataset.step) === state.step);

  $("#boxes").replaceChildren(...boxes.map((x) => {
    const button = press(el("button", { type: "button", onclick: () => open(x.id) }, el("b", { textContent: x.name }), x.plain ? el("span", { textContent: x.plain }) : null), state.box === x.id && state.step === 3);
    button.dataset.key = "box-" + x.id; return el("li", {}, button);
  }));

  const kids = [];
  if (state.step === 3) {
    kids.push(el("header", {}, el("h2", { textContent: b.name }), b.plain ? el("p", { className: "plain", textContent: b.plain }) : null));
    if (b.parts.length) kids.push(
      el("h3", { textContent: "Parts" }),
      el("ul", { className: "parts" }, ...b.parts.map((p) => {
        const button = press(el("button", { type: "button", onclick: () => show(choosePart(state, p.id)) }, el("b", { textContent: p.name }), p.plain ? el("span", { textContent: p.plain }) : null), state.part === p.id);
        button.dataset.key = "part-" + p.id; return el("li", {}, button);
      })),
      el("p", { className: "note", textContent: "The outside is measured." }));
    else kids.push(el("p", { textContent: "This one stays closed on the map." }));
  } else kids.push(
    el("h2", { textContent: "Choose a box" }), el("p", { textContent: "Pick one in the scene or the list to take it apart." }),
    el("dl", { className: "keys" }, ...[["1 2 3", "Go to a step"], ["Esc", "Back a step"], ["Drag", "Turn the view"], ["Scroll", "Zoom"]].map(([k, v]) => el("div", {}, el("dt", { textContent: k }), el("dd", { textContent: v })))));
  const panel = $("#detail"), at = panel.dataset.box === String(state.box) ? panel.scrollTop : 0;
  panel.replaceChildren(...kids.filter(Boolean)); panel.dataset.box = state.box; panel.scrollTop = at;
  const chosen = panel.querySelector(".parts [aria-pressed=true]");           // bring it into the panel's view, never move the page
  if (chosen) { const p = panel.getBoundingClientRect(), c = chosen.getBoundingClientRect(); if (c.bottom > p.bottom) panel.scrollTop += c.bottom - p.bottom + 12; else { const top = panel.querySelector("header").getBoundingClientRect().bottom; if (c.top < top) panel.scrollTop -= top - c.top + 4; } }

  $("#scene-title").textContent = state.step === 3 ? b.name : "";
  $("#scene-note").textContent = state.step === 3 && b.parts.length ? "Layout inside is approximate" : "";
  caption(null);
  if (focus) document.querySelector(`[data-key="${focus}"]`)?.focus({ preventScroll: true });
}

// One line naming what the pointer is on, or the chosen part. On a phone it stands in for the labels.
function caption(hit) {
  const h = hit || (state.part ? { box: state.box, part: state.part } : null), b = h && boxes.find((x) => x.id === h.box), t = h?.part ? b.parts.find((p) => p.id === h.part) : b;
  $("#caption").hidden = !t; $("#caption").replaceChildren(...(t ? [el("b", { textContent: t.name }), ...(t.plain ? [el("span", { textContent: t.plain })] : [])] : []));
}

function picked(hit) {
  if (state.step !== 3) { if (hit) open(hit.box); return; }
  show(hit?.part ? choosePart(state, hit.part) : state.part ? { ...state, part: null } : state);
}

for (const b of document.querySelectorAll("[data-step]")) b.addEventListener("click", () => show(goTo(state, Number(b.dataset.step))));
$("#zoom-in").addEventListener("click", () => scene?.zoom(0.82));
$("#zoom-out").addEventListener("click", () => scene?.zoom(1.22));
$("#reset").addEventListener("click", () => scene?.reset());
addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.("input,textarea,select")) return;
  if (["1", "2", "3"].includes(e.key)) show(goTo(state, Number(e.key)));
  else if (e.key === "Escape") show(back(state));
  else if (e.target === $("#canvas")) {
    const turn = { ArrowLeft: [-0.16, 0], ArrowRight: [0.16, 0], ArrowUp: [0, -0.12], ArrowDown: [0, 0.12] }[e.key];
    if (turn) scene?.orbit(...turn); else if (e.key === "+" || e.key === "=") scene?.zoom(0.82); else if (e.key === "-") scene?.zoom(1.22); else if (e.key === "Home") scene?.reset(); else return;
  } else return;
  e.preventDefault();
});
reduced.addEventListener("change", () => scene?.setStill(reduced.matches));
addEventListener("pageshow", (e) => { if (e.persisted) location.reload(); });

function useNames(names) { boxes = applyNames(names); $("#names-missing").hidden = !!names; render(); scene?.setNames(boxes); }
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
  scene = create({ canvas: $("#canvas"), labelLayer: $("#labels"), boxes, onPick: picked, onHover: caption, onLost: () => noScene("The 3D view stopped. Reload to bring it back. The lists still work.") });
  if (!scene) { noScene("This browser can't show the 3D view. The lists still work."); return; }
  scene.setStill(reduced.matches); scene.setState(state);
  try { await scene.load("model/homelab.gltf?v=1"); $("#scene-message").hidden = true; if (/Loading/.test($("#status").textContent)) say(STEPS[state.step]); }
  catch { scene?.dispose(); noScene("The model couldn't load. Reload to try again."); }
}
render(); loadNames(); loadScene();
