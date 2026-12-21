// Shoal's page: draws the flat and the rack on one canvas and turns drags, taps
// and keys into moves. The rules live in rules.js.
import {
  SIZE, CELLS, MAX_STREAK, at, fits, fullLines, slide, newGame, place, turnPiece, tideGap,
} from "./rules.js";

const $ = (id) => document.getElementById(id);
const canvas = $("board");
const ctx = canvas.getContext("2d");
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const RUN = "shoal.run.v1";
const BEST = "shoal.best";
const RACK_GAP = 16;
const RACK_H = 134;
const TAP = 8;

const read = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private window */ } };

let best = Number(read(BEST)) || 0;
let game = resume() || newGame();
let shown = game.board; // what the canvas shows, which trails the game while it animates
let hold = null; // the shape in hand: { slot, px, py, sx, sy, moved, keys, ox, oy }
let anim = null; // { type, t, ... }
let hurry = false; // a new touch finishes the animation at once
let playing = false;
let W = 0, cell = 0, pad = 0;
let color = {};

function resume() {
  const g = read(RUN);
  const ok = g && !g.over && Array.isArray(g.board) && g.board.length === SIZE * SIZE
    && g.queue?.length === 4 && g.queue.every((p) => Array.isArray(p?.cells)) && Number.isFinite(g.score);
  return ok ? g : null;
}

/* ---------- layout ---------- */

function layout() {
  const width = canvas.clientWidth;
  if (!width) return;
  const dpr = Math.min(3, devicePixelRatio || 1);
  W = width;
  pad = 5;
  cell = (W - pad * 2) / SIZE;
  canvas.style.height = W + RACK_GAP + RACK_H + "px";
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round((W + RACK_GAP + RACK_H) * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const css = getComputedStyle(document.documentElement);
  for (const name of ["board", "flat", "rule", "tile", "key", "brass", "water"]) color[name] = css.getPropertyValue("--sh-" + name).trim();
  color.soft = css.getPropertyValue("--ink-soft").trim();
  render();
}

const X = (x) => pad + x * cell;
const span = (cells) => [Math.max(...cells.map((c) => c[0])) + 1, Math.max(...cells.map((c) => c[1])) + 1];
const slotBox = (i) => ({ x: i * W * 0.38, y: W + RACK_GAP, w: W * 0.38, h: RACK_H });
const slotAt = (px, py) => (py < W + RACK_GAP / 2 ? -1 : [0, 1].findIndex((i) => px >= slotBox(i).x && px < slotBox(i).x + slotBox(i).w));

/* ---------- drawing ---------- */

function box(x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function tile(cx, cy, size, scale = 1, alpha = 1) {
  const s = (size - Math.max(1.5, size * 0.06)) * scale;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color.tile;
  box(cx - s / 2, cy - s / 2, s, s, size * 0.1);
  ctx.fill();
  if (size > 18) {
    const k = s - size * 0.2;
    ctx.strokeStyle = color.key;
    ctx.lineWidth = 1.2;
    box(cx - k / 2, cy - k / 2, k, k, size * 0.06);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function octagon(grow) {
  const a = pad - grow, b = W - pad + grow, c = cell * 2 + grow * 0.41;
  const pts = [[a + c, a], [b - c, a], [b, a + c], [b, b - c], [b - c, b], [a + c, b], [a, b - c], [a, a + c]];
  ctx.beginPath();
  ctx.moveTo((pts[7][0] + pts[0][0]) / 2, (pts[7][1] + pts[0][1]) / 2);
  pts.forEach((p, i) => ctx.arcTo(...p, ...pts[(i + 1) % 8], 12 + Math.max(0, -grow)));
  ctx.closePath();
}

function drawFlat() {
  // Depth contours in the cut corners, like the edge of a bank on a chart.
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, W);
  ctx.clip();
  ctx.strokeStyle = color.rule;
  ctx.lineWidth = 1;
  [10, 22, 38].forEach((g, i) => { ctx.globalAlpha = 0.75 - i * 0.22; octagon(g); ctx.stroke(); });
  ctx.globalAlpha = 1;
  ctx.restore();

  octagon(4);
  ctx.fillStyle = color.board;
  ctx.fill();
  ctx.strokeStyle = color.rule;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  for (const [x, y] of CELLS) {
    ctx.fillStyle = color.flat;
    box(X(x) + 1.5, X(y) + 1.5, cell - 3, cell - 3, cell * 0.1);
    ctx.fill();
    ctx.fillStyle = color.rule;
    ctx.beginPath();
    ctx.arc(X(x + 0.5), X(y + 0.5), 1.6, 0, 7);
    ctx.fill();
  }
}

function drawTicks(board) {
  const dir = game.ebb ? 1 : -1;
  const r = cell * 0.13;
  ctx.strokeStyle = color.water;
  ctx.lineWidth = 2.2;
  ctx.lineCap = ctx.lineJoin = "round";
  for (const [x, , to] of slide(board, game.ebb).moves) {
    if (board[at(x, to)]) continue; // a tile is leaving this space, so it is covered for now
    const cx = X(x + 0.5), cy = X(to + 0.5);
    ctx.beginPath();
    ctx.moveTo(cx - r, cy - (dir * r) / 2);
    ctx.lineTo(cx, cy + (dir * r) / 2);
    ctx.lineTo(cx + r, cy - (dir * r) / 2);
    ctx.stroke();
  }
}

function drawPiece(cells, cx, cy, size, alpha = 1) {
  const [w, h] = span(cells);
  for (const [x, y] of cells) tile(cx + (x + 0.5 - w / 2) * size, cy + (y + 0.5 - h / 2) * size, size, 1, alpha);
}

function drawRack() {
  [0, 1].forEach((i) => {
    const b = slotBox(i);
    const picked = hold?.keys && hold.slot === i;
    ctx.strokeStyle = picked ? color.brass : color.rule;
    ctx.lineWidth = picked ? 2.5 : 1;
    box(b.x + 1.5, b.y + 1.5, b.w - 11, b.h - 3, 12);
    ctx.stroke();
    const lifted = hold && hold.slot === i && (hold.moved || hold.keys);
    drawPiece(game.queue[i].cells, b.x + (b.w - 8) / 2, b.y + b.h / 2, Math.min(28, (b.w - 26) / 4), lifted ? 0.22 : 1);
  });
  const x = W * 0.76 + (W * 0.24) / 2;
  ctx.fillStyle = color.soft;
  ctx.font = '400 12.5px "IBM Plex Sans", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("Next", x, W + RACK_GAP + 13);
  drawPiece(game.queue[2].cells, x, W + RACK_GAP + 48, 14, 0.8);
  drawPiece(game.queue[3].cells, x, W + RACK_GAP + 102, 14, 0.5);
}

function target() {
  if (!hold || !(hold.moved || hold.keys)) return null;
  const cells = game.queue[hold.slot].cells;
  if (hold.keys) return { cells, ox: hold.ox, oy: hold.oy, ok: fits(game.board, cells, hold.ox, hold.oy) };
  const [w, h] = span(cells);
  const fx = (hold.px - pad) / cell - w / 2, fy = (hold.py - hold.lift - pad) / cell - h / 2;
  // The nearest space that fits, within most of a cell of the finger.
  let found = null, near = 0.85;
  for (let oy = Math.floor(fy); oy <= Math.ceil(fy); oy++) for (let ox = Math.floor(fx); ox <= Math.ceil(fx); ox++) {
    const d = Math.hypot(ox - fx, oy - fy);
    if (d < near && fits(game.board, cells, ox, oy)) { near = d; found = { cells, ox, oy, ok: true }; }
  }
  return found;
}

function render() {
  if (!W) return;
  ctx.clearRect(0, 0, W, W + RACK_GAP + RACK_H);
  drawFlat();
  const spot = playing ? null : target();
  let ahead = shown, done = [];
  if (spot?.ok) {
    ahead = shown.slice();
    for (const [x, y] of spot.cells) ahead[at(spot.ox + x, spot.oy + y)] = 1;
    done = fullLines(ahead);
    for (const line of done) {
      ctx.fillStyle = color.brass;
      ctx.globalAlpha = 0.3;
      for (const [x, y] of line) { box(X(x) + 1.5, X(y) + 1.5, cell - 3, cell - 3, cell * 0.1); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
  }

  const moving = new Map(), going = new Map();
  if (anim?.type === "tide") for (const [x, from, to] of anim.moves) moving.set(at(x, from), to - from);
  if (anim?.type === "clear") anim.cells.forEach((i, n) => going.set(i, n));
  for (const [x, y] of CELLS) {
    const i = at(x, y);
    if (!shown[i]) continue;
    let scale = 1, alpha = 1, dy = 0;
    if (moving.has(i)) dy = moving.get(i) * ease(anim.t);
    if (going.has(i)) {
      const t = Math.min(1, Math.max(0, (anim.t * 1.5 - 0.3 - (going.get(i) / going.size) * 0.45) / 0.6));
      scale = 1 - 0.3 * t;
      alpha = 1 - t;
    }
    if (anim?.type === "place" && anim.cells.includes(i)) scale = 1 + 0.07 * Math.sin(anim.t * Math.PI);
    tile(X(x + 0.5), X(y + 0.5 + dy), cell, scale, alpha);
  }

  if (done.length) {
    ctx.strokeStyle = color.brass;
    ctx.lineWidth = 3;
    for (const line of done) for (const [x, y] of line) {
      box(X(x) + 2.5, X(y) + 2.5, cell - 5, cell - 5, cell * 0.1);
      ctx.stroke();
    }
  }
  if (spot) {
    ctx.strokeStyle = spot.ok ? color.brass : color.soft;
    ctx.lineWidth = 2.2;
    ctx.setLineDash([5, 4]);
    for (const [x, y] of spot.cells) {
      if (hold.keys && spot.ok) tile(X(spot.ox + x + 0.5), X(spot.oy + y + 0.5), cell, 0.86, 0.6);
      box(X(spot.ox + x) + 3, X(spot.oy + y) + 3, cell - 6, cell - 6, cell * 0.1);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }
  if (!playing && !game.over && game.toTide === 1) {
    const after = ahead.slice();
    for (const line of done) for (const [x, y] of line) after[at(x, y)] = 0;
    drawTicks(after);
  }

  if (anim?.type === "clear") drawClear();
  if (anim?.type === "tide") drawWater();
  drawRack();
  if (hold?.moved) drawPiece(game.queue[hold.slot].cells, hold.px, hold.py - hold.lift, cell, 0.92);
}

const ease = (t) => 1 - (1 - t) ** 3;

function drawClear() {
  const stroke = Math.min(1, anim.t * 2.6);
  ctx.strokeStyle = color.brass;
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.globalAlpha = Math.min(1, 2 - anim.t * 2);
  let sx = 0, sy = 0;
  for (const line of anim.lines) {
    const [a, b] = [line[0], line[line.length - 1]];
    const x0 = X(a[0] + 0.15), y0 = X(a[1] + 0.15), x1 = X(b[0] + 0.85), y1 = X(b[1] + 0.85);
    const flat = a[1] === b[1];
    const mid = X((flat ? a[1] : a[0]) + 0.5);
    ctx.beginPath();
    if (flat) { ctx.moveTo(x0, mid); ctx.lineTo(x0 + (x1 - x0) * stroke, mid); }
    else { ctx.moveTo(mid, y0); ctx.lineTo(mid, y0 + (y1 - y0) * stroke); }
    ctx.stroke();
    sx += (x0 + x1) / 2;
    sy += (y0 + y1) / 2;
  }
  const n = anim.lines.length;
  const label = "+" + anim.points + (anim.streak > 1 ? "  \u00d7" + anim.streak : "");
  ctx.font = "600 30px Spectral, Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineWidth = 7;
  ctx.lineJoin = "round";
  ctx.strokeStyle = color.board;
  const x = Math.min(W - 60, Math.max(60, sx / n)), y = Math.max(24, sy / n - 26 * ease(anim.t));
  ctx.strokeText(label, x, y);
  ctx.fillStyle = color.brass;
  ctx.fillText(label, x, y);
  ctx.globalAlpha = 1;
}

function drawWater() {
  ctx.save();
  octagon(4);
  ctx.clip();
  ctx.strokeStyle = color.water;
  ctx.lineWidth = 2;
  const way = anim.ebb ? anim.t : 1 - anim.t;
  for (let n = 0; n < 4; n++) {
    ctx.globalAlpha = 0.6 * Math.sin(anim.t * Math.PI) * (1 - n * 0.18);
    const base = -30 + way * (W + 60) + (anim.ebb ? -n : n) * 20;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 8) ctx.lineTo(x, base + Math.sin(x / 26 + n * 1.3) * 5);
    ctx.stroke();
  }
  ctx.restore();
}

/* ---------- playing events ---------- */

const TIME = { place: 110, clear: 520, tide: 380 };

function tween(event) {
  return new Promise((finish) => {
    const ms = calm.matches ? (event.type === "clear" ? 350 : 0) : TIME[event.type];
    const start = performance.now();
    const frame = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / ms));
      if (hurry || !ms || t >= 1) { anim = null; return finish(); }
      anim = { ...event, t: calm.matches ? 0.45 : t };
      render();
      requestAnimationFrame(frame);
    };
    if (ms) requestAnimationFrame(frame); else frame(start);
  });
}

async function commit(slot, ox, oy) {
  const before = game;
  const result = place(game, slot, ox, oy);
  if (!result) return false;
  game = result.game;
  hold = null;
  write(RUN, game);
  try { navigator.vibrate?.(8); } catch { /* not supported */ }
  if (game.score > best) { best = game.score; write(BEST, best); }
  announce(result.events, before);
  labels();
  playing = true;
  hurry = false;
  for (const event of result.events) {
    if (event.type === "place") { shown = event.board; await tween(event); }
    if (event.type === "clear" || event.type === "tide") { await tween(event); shown = event.board; }
  }
  playing = false;
  render();
  ending();
  return true;
}

function announce(events, before) {
  const said = [];
  for (const e of events) {
    if (e.type === "clear") said.push(`${e.lines.length} ${e.lines.length === 1 ? "line" : "lines"} cleared${e.tide ? " by the tide" : ""}, ${e.points} points.`);
    if (e.type === "tide") said.push(e.ebb ? "The ebb ran south." : "The flood ran north.");
    if (e.type === "rescue") said.push("Lifeline used. The second shape was swapped for one that fits.");
  }
  if (game.toTide === 1 && before.toTide !== 1) said.push("The tide runs after your next move.");
  $("say").textContent = said.join(" ");
}

function labels() {
  $("score").textContent = game.score.toLocaleString("en-US");
  $("best").textContent = best.toLocaleString("en-US");
  $("streak").textContent = "\u00d7" + Math.min(MAX_STREAK, game.streak);
  $("tide-text").textContent = `${game.ebb ? "Ebb" : "Flood"} ${game.toTide === 1 ? "next move" : "in " + game.toTide}`;
  $("tide").classList.toggle("soon", game.toTide === 1);
  $("arrow").classList.toggle("flood", !game.ebb);
  const pips = $("pips");
  pips.replaceChildren(...Array.from({ length: Math.max(tideGap(game.score), game.toTide) }, (_, i) => {
    const pip = document.createElement("i");
    pip.classList.toggle("on", i < game.toTide);
    return pip;
  }));
  $("ring").style.strokeDashoffset = String(100 - game.charge * 100);
  $("line-text").textContent = game.charge >= 1 ? "Lifeline ready" : "Lifeline";
}

function ending() {
  $("over").hidden = !game.over;
  if (!game.over) return;
  $("over-text").textContent = `${game.score.toLocaleString("en-US")} points, ${game.lines} ${game.lines === 1 ? "line" : "lines"}${game.score >= best && game.score ? ". Your best yet." : ". Best: " + best.toLocaleString("en-US") + "."}`;
  $("say").textContent = "Nothing fits. " + $("over-text").textContent;
}

function restart() {
  hurry = true;
  game = newGame();
  shown = game.board;
  hold = null;
  write(RUN, game);
  labels();
  ending();
  render();
  canvas.focus({ preventScroll: true });
}

/* ---------- pointer ---------- */

const point = (e) => {
  const r = canvas.getBoundingClientRect();
  return [e.clientX - r.left, e.clientY - r.top];
};

canvas.addEventListener("pointerdown", (e) => {
  if (e.button || game.over || (hold && !hold.keys)) return;
  hurry = true;
  const [px, py] = point(e);
  const slot = slotAt(px, py);
  hold = null;
  if (slot >= 0) {
    hold = { slot, id: e.pointerId, px, py, sx: px, sy: py, moved: false, lift: e.pointerType === "mouse" ? 0 : 64 };
    canvas.setPointerCapture(e.pointerId);
  }
  render();
});
canvas.addEventListener("pointermove", (e) => {
  if (!hold || hold.keys || e.pointerId !== hold.id) return;
  [hold.px, hold.py] = point(e);
  if (!hold.moved && Math.hypot(hold.px - hold.sx, hold.py - hold.sy) > TAP) {
    hold.moved = true;
    $("stage").classList.add("dragging");
  }
  if (hold.moved && !playing) render();
});
function drop(e, cancelled) {
  if (!hold || hold.keys || e.pointerId !== hold.id) return;
  $("stage").classList.remove("dragging");
  const { slot, moved } = hold;
  const spot = moved && !cancelled && !playing ? target() : null;
  hold = null;
  if (spot) return void commit(slot, spot.ox, spot.oy);
  if (!moved && !cancelled) spin(slot);
  render();
}
canvas.addEventListener("pointerup", (e) => drop(e, false));
canvas.addEventListener("pointercancel", (e) => drop(e, true));

function spin(slot) {
  game = turnPiece(game, slot);
  write(RUN, game);
}

/* ---------- keyboard ---------- */

const inside = (cells, ox, oy) => {
  const [w, h] = span(cells);
  return [Math.min(SIZE - w, Math.max(0, ox)), Math.min(SIZE - h, Math.max(0, oy))];
};
const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

canvas.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || game.over || (hold && !hold.keys)) return;
  const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  const known = key === "1" || key === "2" || key === "r" || key === "Enter" || key === " " || key === "Escape" || ARROWS[key];
  if (!known || (key === "Escape" && !hold)) return;
  e.preventDefault();
  hurry = true;
  if (playing) return;
  if (key === "Escape") { hold = null; return render(); }
  const had = hold;
  if (!hold || key === "1" || key === "2") hold = { keys: true, slot: key === "2" ? 1 : key === "1" ? 0 : hold?.slot ?? 0, ox: hold?.ox ?? 2, oy: hold?.oy ?? 2 };
  if (key === "r") spin(hold.slot);
  const cells = () => game.queue[hold.slot].cells;
  const step = had && ARROWS[key] ? ARROWS[key] : [0, 0];
  [hold.ox, hold.oy] = inside(cells(), hold.ox + step[0], hold.oy + step[1]);
  if (had && (key === "Enter" || key === " ")) {
    const { slot, ox, oy } = hold;
    if (fits(game.board, cells(), ox, oy)) return void commit(slot, ox, oy);
    $("say").textContent = "It does not fit there.";
  } else {
    const ok = fits(game.board, cells(), hold.ox, hold.oy);
    $("say").textContent = `Shape ${game.queue[hold.slot].name}, row ${hold.oy + 1}, column ${hold.ox + 1}, ${ok ? "fits" : "does not fit"}.`;
  }
  render();
});

/* ---------- buttons and start ---------- */

$("again").addEventListener("click", restart);
let sure = 0;
$("new").addEventListener("click", () => {
  if (game.score && !game.over && !sure) {
    $("new").textContent = "End this run?";
    sure = setTimeout(() => { sure = 0; $("new").textContent = "New run"; }, 3000);
    return;
  }
  clearTimeout(sure);
  sure = 0;
  $("new").textContent = "New run";
  restart();
});

new ResizeObserver(layout).observe($("stage"));
new MutationObserver(layout).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
document.fonts?.ready.then(render);
labels();
ending();
layout();
