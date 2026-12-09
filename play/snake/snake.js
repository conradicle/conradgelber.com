/**
 * Snake for two: the page. Draws the board on a canvas, reads keys and
 * swipes, runs the rounds and the computer. The rules live in rules.js.
 *
 * Seat 0 is teal with a plain body, seat 1 amber with a row of dark dots
 * down its back, so the two never depend on color alone (the Wire's rule).
 * Logic steps on the grid; drawing slides between steps at the screen's
 * frame rate. With reduced motion the scatter and shake go, fades stay.
 */

import {
  SIZE, SUB_MS, STEP, FINISH_LENGTH, WIN_ROUNDS,
  newRound, tick, steer, dash, ringsAt, untilNextRing, inBounds,
  botMove, botWantsDash, LEVELS, length,
} from './rules.js?v=1';

const COLORS = [
  { body: '#19A7B5', edge: '#0B5F69', light: '#9BE3EA', name: 'Teal' },
  { body: '#F6A821', edge: '#8F5A06', light: '#FFE2A3', name: 'Amber' },
];
const PAPER = '#EFE6D2';
const PAPER_DEEP = '#E4D8BC';
const INK = '#0E1722';
const FOOD = '#14233F';

const root = document.getElementById('main');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const coarse = matchMedia('(pointer: coarse), (hover: none)');

const store = {
  get(k, d) { try { return localStorage.getItem(k) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
};

let level = store.get('snake.level', 'medium');
if (!LEVELS.some((l) => l.id === level)) level = 'medium';
let seating = store.get('snake.seating', 'side');

// ─── Small DOM helper ───────────────────────────────────────────────────

function h(tag, attrs, ...kids) {
  const [name, ...classes] = tag.split('.');
  const el = document.createElement(name || 'div');
  if (classes.length) el.className = classes.join(' ');
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid);
  return el;
}

const SVGNS = 'http://www.w3.org/2000/svg';
function s(tag, attrs, ...kids) {
  const el = document.createElementNS(SVGNS, tag);
  for (const [k, v] of Object.entries(attrs || {})) el.setAttribute(k, v);
  for (const kid of kids.flat()) if (kid) el.append(kid);
  return el;
}

/** The seat marks used across the Wire: a teal circle, an amber diamond with dots. */
function seatMark(seat) {
  const c = COLORS[seat];
  if (seat === 0) {
    return s('svg', { class: 'sk-mark', viewBox: '0 0 20 20', 'aria-hidden': 'true', focusable: 'false' },
      s('circle', { cx: 10, cy: 10, r: 8, fill: c.body, stroke: c.edge, 'stroke-width': 1.4 }));
  }
  return s('svg', { class: 'sk-mark', viewBox: '0 0 20 20', 'aria-hidden': 'true', focusable: 'false' },
    s('path', { d: 'M10 1.5 18.5 10 10 18.5 1.5 10Z', fill: c.body, stroke: c.edge, 'stroke-width': 1.4, 'stroke-linejoin': 'round' }),
    s('circle', { cx: 10, cy: 7, r: 1.2, fill: INK, 'fill-opacity': '.5' }),
    s('circle', { cx: 10, cy: 13, r: 1.2, fill: INK, 'fill-opacity': '.5' }),
    s('circle', { cx: 7, cy: 10, r: 1.2, fill: INK, 'fill-opacity': '.5' }),
    s('circle', { cx: 13, cy: 10, r: 1.2, fill: INK, 'fill-opacity': '.5' }));
}

function modeIcon(kind) {
  const line = { fill: 'none', stroke: 'currentColor', 'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  const parts = kind === 'local'
    ? [s('rect', { ...line, x: 7, y: 3, width: 10, height: 18, rx: 2 }), s('path', { ...line, d: 'M11 18h2' }), s('path', { ...line, d: 'M1.5 9h3.5M1.5 9 3 7.5M1.5 9 3 10.5M22.5 15H19M22.5 15 21 13.5M22.5 15 21 16.5' })]
    : [s('path', { ...line, d: 'M3.5 11 12 4l8.5 7' }), s('path', { ...line, d: 'M6 9.5V20h12V9.5' }), s('path', { ...line, d: 'M10 20v-5h4v5' })];
  return s('svg', { class: 'wmode-icon', viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' }, parts);
}

// ─── Match state ────────────────────────────────────────────────────────

const match = {
  mode: 'local', // local | house
  names: ['Teal', 'Amber'],
  wins: [0, 0],
  round: 1,
  draws: 0,
  phase: 'menu', // menu | countdown | play | paused | between | over
  state: null,
  acc: 0,
  phaseAt: 0, // when the phase started (performance.now)
  pausedFrom: null,
};

let fx = { particles: [], rings: [], fades: [0, 0], deadAt: [0, 0], closeAt: 0, banner: null };
let ui = {};
let raf = 0;
let last = 0;

// ─── Screens ────────────────────────────────────────────────────────────

function plate() {
  return h('header.wplate', null,
    h('p.weyebrow', null, 'Two-player game'),
    h('h1.wtitle', null, 'Snake'),
    h('p.wintro', null, 'Two snakes, one board. Eat to grow, cut the other off, and make them crash first. Reach a length of 15 and the round is yours too.'));
}

function showMenu() {
  stopLoop();
  match.phase = 'menu';
  const seg = (label, value, options, onpick) => h('div.wseg-row', null,
    h('span.wseg-label', { id: `sk-${label}` }, label),
    h('div.wseg', { role: 'radiogroup', 'aria-labelledby': `sk-${label}` },
      options.map((o) => h('button.wseg-btn', {
        type: 'button', role: 'radio', 'aria-checked': String(o.id === value),
        onclick: (e) => {
          onpick(o.id);
          for (const b of e.currentTarget.parentNode.children) b.setAttribute('aria-checked', String(b === e.currentTarget));
        },
      }, o.name))));

  const card = (kind, title, desc, onclick) => h('button.wmode', { type: 'button', onclick },
    h('span.wmode-art', null, modeIcon(kind)), h('span.wmode-title', null, title), h('span.wmode-desc', null, desc));

  const kids = [
    plate(),
    h('div.wmodes.sk-modes', null,
      card('local', 'One device', coarse.matches ? 'Both on this phone. Each player swipes on their own side.' : 'Both at this keyboard. Teal on W A S D, amber on the arrow keys.', () => start('local')),
      card('house', 'The computer', 'Play a snake that looks for space and food.', () => start('house'))),
    seg('Computer', level, LEVELS, (v) => { level = v; store.set('snake.level', v); }),
    coarse.matches ? seg('Seating', seating, [{ id: 'side', name: 'Side by side' }, { id: 'face', name: 'Facing' }], (v) => { seating = v; store.set('snake.seating', v); }) : null,
    h('details.wrules', null,
      h('summary', null, 'How it works'),
      h('ul', null,
        h('li', null, 'Hit a wall, yourself or the other snake and you lose the round. If both crash at once, the round is replayed.'),
        h('li', null, `Reach a length of ${FINISH_LENGTH} and you win the round. First to ${WIN_ROUNDS} rounds wins.`),
        h('li', null, 'After 45 seconds the edge closes in, one ring every 5 seconds. The ring about to go is shaded first.'),
        h('li', null, coarse.matches
          ? 'Each snake gets one dash a round: a short burst at double speed. Double-tap your side to use it.'
          : 'Each snake gets one dash a round: a short burst at double speed. Teal dashes with Left Shift or Q, amber with Right Shift or Enter. P pauses.'))),
  ];
  mount('menu', kids);
}

function mount(screen, kids) {
  root.replaceChildren(h('div.wire.sk', { 'data-screen': screen }, ...kids));
}

function scoreSide(i) {
  const pips = h('span.wpips', { 'aria-hidden': 'true' },
    Array.from({ length: WIN_ROUNDS }, (_, k) => h(`span.wpip${k < match.wins[i] ? '.is-on' : ''}`)));
  const name = h('span.wside-name', null, match.names[i]);
  const state = h('span.wside-state', null, 'Dash ready');
  const pts = h('span.wside-points', { 'aria-hidden': 'true' }, '4');
  const side = h(`div.wside.seat-${i}`, null, seatMark(i), h('span.wside-text', null, name, state), pips, pts);
  return { side, pips, state, pts };
}

function showGame() {
  const a = scoreSide(0);
  const b = scoreSide(1);
  const meta = h('div.wmeta', null, h('span.wmeta-room', null, `Round ${match.round}`), h('span', null, `First to ${WIN_ROUNDS}`));
  const canvas = h('canvas.sk-canvas', { role: 'img', 'aria-label': 'The Snake board' });
  const frame = h('div.sk-frame', null, h('div.sk-paper', null, canvas));
  const status = h('p.wflash', { 'aria-live': 'polite' });
  const pause = h('button.wbtn.quiet.sk-pause', { type: 'button', onclick: togglePause }, 'Pause');
  const quit = h('button.wbtn.quiet', { type: 'button', onclick: () => showMenu() }, 'Change game');
  const hint = h('p.wsmall.sk-hint', null, keyHint());
  mount('play', [h('div.wscore', null, a.side, meta, b.side), frame, status, hint, h('div.wactions.wactions-end', null, pause, quit)]);
  ui = { a, b, meta, canvas, frame, status, pause, hint, ctx: canvas.getContext('2d') };
  sizeCanvas();
}

function keyHint() {
  if (coarse.matches) {
    if (match.mode === 'house') return 'Swipe anywhere to turn. Double-tap to dash.';
    return seating === 'face'
      ? 'Teal swipes on the bottom half, amber on the top half. Double-tap your half to dash.'
      : 'Teal swipes on the left half, amber on the right half. Double-tap your half to dash.';
  }
  return match.mode === 'house'
    ? 'Arrow keys or W A S D to turn, Space or Shift to dash, P to pause.'
    : 'Teal: W A S D, dash with Left Shift or Q. Amber: arrow keys, dash with Right Shift or Enter. P pauses.';
}

function showOver() {
  const w = match.wins[0] > match.wins[1] ? 0 : 1;
  const title = match.mode === 'house'
    ? (w === 0 ? 'You win' : 'The computer wins')
    : `${match.names[w]} wins`;
  const panel = h('div.wover', { role: 'status' },
    h('div.wover-art', null, seatMark(w)),
    h('h2.wover-title', null, title),
    h('p.wover-why', null, `${match.wins[w]} rounds to ${match.wins[1 - w]}.`),
    h('div.wactions', null,
      h('button.wbtn.big', { type: 'button', onclick: () => start(match.mode) }, 'Play again'),
      h('button.wbtn.quiet.big', { type: 'button', onclick: () => showMenu() }, 'Change game')));
  ui.frame.after(panel);
  ui.pause.hidden = true;
  panel.querySelector('.wbtn').focus({ preventScroll: true });
}

// ─── Flow ───────────────────────────────────────────────────────────────

function start(mode) {
  match.mode = mode;
  match.names = mode === 'house' ? ['You', `Computer, ${LEVELS.find((l) => l.id === level).name.toLowerCase()}`] : ['Teal', 'Amber'];
  match.wins = [0, 0];
  match.round = 1;
  match.draws = 0;
  showGame();
  beginRound();
  startLoop();
}

function beginRound() {
  match.state = newRound();
  match.acc = 0;
  fx = { particles: [], rings: [], fades: [0, 0], deadAt: [0, 0], closeAt: 0, banner: null };
  setPhase('countdown');
  ui.meta.firstChild.textContent = `Round ${match.round}`;
  ui.status.textContent = `Round ${match.round}.`;
  updateScore();
}

function setPhase(p) {
  match.phase = p;
  match.phaseAt = performance.now();
  if (ui.frame) root.querySelector('.wire')?.setAttribute('data-phase', p);
}

function endRound() {
  const { result } = match.state;
  if (result.winner === null) {
    match.draws += 1;
    fx.banner = { text: 'Draw', sub: 'Replaying the round' };
    ui.status.textContent = 'Both snakes crashed. The round is replayed.';
  } else {
    match.wins[result.winner] += 1;
    const who = match.mode === 'house' ? (result.winner === 0 ? 'You take' : 'The computer takes') : `${match.names[result.winner]} takes`;
    const why = {
      finish: `reached ${FINISH_LENGTH}`,
      wall: match.mode === 'house' && result.winner === 1 ? 'you hit the wall' : 'the other snake hit the wall',
      self: 'the other snake ran into itself',
      other: 'the other snake crashed into it',
    }[result.reason] || '';
    fx.banner = { text: `${who} round ${match.round}`, sub: why ? cap(why) : '' };
    ui.status.textContent = `${who} round ${match.round}.`;
    match.round += 1;
  }
  updateScore();
  setPhase(match.wins.some((w) => w >= WIN_ROUNDS) ? 'over' : 'between');
  if (match.phase === 'over') {
    fx.banner = null;
    setTimeout(() => { if (match.phase === 'over' && ui.frame?.isConnected) showOver(); }, 900);
  }
}

const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);

function togglePause() {
  if (match.phase === 'play' || match.phase === 'countdown') {
    match.pausedFrom = match.phase;
    match.pausedElapsed = performance.now() - match.phaseAt;
    setPhase('paused');
    ui.pause.textContent = 'Resume';
    ui.status.textContent = 'Paused.';
  } else if (match.phase === 'paused') {
    // Resuming always counts down again, so nobody is caught mid-turn.
    setPhase('countdown');
    match.phaseAt = performance.now() - (match.pausedFrom === 'countdown' ? match.pausedElapsed : 0);
    ui.pause.textContent = 'Pause';
    ui.status.textContent = '';
  }
}

function updateScore() {
  [ui.a, ui.b].forEach((side, i) => {
    const sn = match.state.snakes[i];
    const len = String(length(sn));
    if (side.pts.textContent !== len) {
      side.pts.textContent = len;
      side.pts.classList.remove('is-pop');
      void side.pts.offsetWidth;
      side.pts.classList.add('is-pop');
    }
    side.pts.setAttribute('aria-label', `length ${len}`);
    side.state.textContent = !sn.alive ? 'Crashed' : sn.dashLeft > 0 ? 'Dashing' : sn.dashUsed ? 'Dash used' : 'Dash ready';
    [...side.pips.children].forEach((p, k) => p.classList.toggle('is-on', k < match.wins[i]));
  });
}

// ─── Loop ───────────────────────────────────────────────────────────────

function startLoop() {
  cancelAnimationFrame(raf);
  last = performance.now();
  raf = requestAnimationFrame(frame);
}
function stopLoop() {
  cancelAnimationFrame(raf);
  raf = 0;
}

const COUNTDOWN_MS = 2100;
const BETWEEN_MS = 1700;

function frame(now) {
  raf = requestAnimationFrame(frame);
  const dt = Math.min(100, now - last);
  last = now;
  const since = now - match.phaseAt;

  if (match.phase === 'countdown' && since >= COUNTDOWN_MS) {
    setPhase('play');
    ui.status.textContent = 'Go.';
  }
  if (match.phase === 'between' && since >= BETWEEN_MS) beginRound();

  if (match.phase === 'play') {
    match.acc += dt;
    let changed = false;
    while (match.acc >= SUB_MS && match.phase === 'play') {
      match.acc -= SUB_MS;
      if (match.mode === 'house') houseThink();
      tick(match.state);
      changed = true;
      handleEvents(now);
      if (match.state.over) {
        match.acc = 0;
        endRound();
      }
    }
    if (changed) updateScore();
  }
  draw(now);
}

function houseThink() {
  const st = match.state;
  const sn = st.snakes[1];
  if (!sn.alive) return;
  const willStep = sn.dashLeft > 0 || sn.phase + 1 >= STEP;
  if (!willStep) return;
  sn.queue = [];
  steer(st, 1, botMove(st, 1, level));
  if (botWantsDash(st, 1, level)) dash(st, 1);
}

function handleEvents(now) {
  for (const e of match.state.events) {
    if (e.type === 'eat') fx.rings.push({ x: e.x, y: e.y, at: now, seat: e.seat });
    if (e.type === 'close') fx.closeAt = now;
    if (e.type === 'die') {
      fx.deadAt[e.seat] = now;
      if (!reduce.matches) {
        const sn = match.state.snakes[e.seat];
        sn.body.forEach(([x, y], i) => {
          const n = i === 0 ? 5 : 2;
          for (let k = 0; k < n; k++) {
            const ang = Math.random() * Math.PI * 2;
            const sp = 2 + Math.random() * 5;
            fx.particles.push({ x: x + 0.5, y: y + 0.5, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, r: 0.12 + Math.random() * 0.14, seat: e.seat, at: now });
          }
        });
        ui.frame.classList.remove('is-shake');
        void ui.frame.offsetWidth;
        ui.frame.classList.add('is-shake');
      }
    }
  }
}

// ─── Drawing ────────────────────────────────────────────────────────────

let W = 0;
let C = 0;
let dpr = 1;

function sizeCanvas() {
  if (!ui.canvas) return;
  const rect = ui.canvas.getBoundingClientRect();
  dpr = Math.min(2, window.devicePixelRatio || 1);
  W = rect.width;
  C = W / SIZE;
  ui.canvas.width = Math.round(W * dpr);
  ui.canvas.height = Math.round(W * dpr);
}
new ResizeObserver(() => sizeCanvas()).observe(document.documentElement);

const ease = (t) => 1 - Math.pow(1 - t, 3);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

function draw(now) {
  const ctx = ui.ctx;
  if (!ctx || !W) return;
  const st = match.state;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, W);

  // Paper and the faint dot grid.
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, W);
  ctx.fillStyle = 'rgba(14,23,34,.13)';
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      ctx.beginPath();
      ctx.arc((x + 0.5) * C, (y + 0.5) * C, Math.max(0.8, C * 0.045), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // The closed edge, and the ring about to close.
  const rings = ringsAt(st.t);
  if (rings > 0) {
    const fade = reduce.matches ? 1 : ease(clamp((now - fx.closeAt) / 350));
    drawEdge(ctx, rings, 0.92 * (rings > 1 ? 1 : fade), fx.closeAt && now - fx.closeAt < 350 ? rings - 1 : rings, fade);
  }
  const next = untilNextRing(st.t);
  if (match.phase === 'play' && next < 32) {
    const pulse = reduce.matches ? 0.5 : 0.35 + 0.25 * Math.sin(now / 110);
    ctx.fillStyle = `rgba(14,23,34,${0.16 * pulse + 0.06})`;
    ringPath(ctx, rings);
    ctx.fill('evenodd');
  }

  // Food.
  const pulse = reduce.matches ? 1 : 1 + 0.07 * Math.sin(now / 260);
  for (const [x, y] of st.food) {
    const cx = (x + 0.5) * C;
    const cy = (y + 0.5) * C;
    ctx.fillStyle = 'rgba(10,18,32,.22)';
    ctx.beginPath();
    ctx.arc(cx + C * 0.05, cy + C * 0.09, C * 0.27, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = FOOD;
    ctx.beginPath();
    ctx.arc(cx, cy, C * 0.27 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.beginPath();
    ctx.arc(cx - C * 0.08, cy - C * 0.09, C * 0.07, 0, Math.PI * 2);
    ctx.fill();
  }

  // Snakes: the dead one under the living one.
  const order = st.snakes[0].alive ? [1, 0] : [0, 1];
  for (const i of order) drawSnake(ctx, st.snakes[i], i, now);

  // Eat rings.
  fx.rings = fx.rings.filter((r) => now - r.at < 420);
  for (const r of fx.rings) {
    const t = (now - r.at) / 420;
    ctx.strokeStyle = COLORS[r.seat].edge;
    ctx.globalAlpha = 1 - t;
    ctx.lineWidth = Math.max(1.2, C * 0.08);
    ctx.beginPath();
    ctx.arc((r.x + 0.5) * C, (r.y + 0.5) * C, C * (0.3 + ease(t) * 0.75), 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // Scatter.
  fx.particles = fx.particles.filter((p) => now - p.at < 650);
  for (const p of fx.particles) {
    const t = (now - p.at) / 650;
    const d = ease(t) * 0.55;
    ctx.globalAlpha = 1 - t;
    ctx.fillStyle = COLORS[p.seat].body;
    ctx.beginPath();
    ctx.arc((p.x + p.vx * d) * C, (p.y + p.vy * d) * C, p.r * C * (1 - t * 0.5), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  if (match.phase === 'countdown') drawCountdown(ctx, now);
  if (match.phase === 'paused') drawBanner(ctx, 'Paused', coarse.matches ? 'Tap Resume' : 'Press P to resume', 1);
  if (match.phase === 'between' && fx.banner) {
    const t = (now - match.phaseAt - 350) / 300;
    drawBanner(ctx, fx.banner.text, fx.banner.sub, clamp(t));
  }
}

function ringPath(ctx, rings) {
  // The ring of cells just inside the current edge.
  const o = rings * C;
  const i = (rings + 1) * C;
  ctx.beginPath();
  ctx.rect(o, o, W - 2 * o, W - 2 * o);
  ctx.rect(i, i, W - 2 * i, W - 2 * i);
}

function drawEdge(ctx, rings, alpha, settled, fade) {
  // Settled rings solid; the newest ring fades in.
  const paint = (r, a) => {
    ctx.save();
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.rect(0, 0, W, W);
    ctx.rect(r * C, r * C, W - 2 * r * C, W - 2 * r * C);
    ctx.fillStyle = PAPER_DEEP;
    ctx.fill('evenodd');
    ctx.clip('evenodd');
    ctx.strokeStyle = 'rgba(14,23,34,.22)';
    ctx.lineWidth = Math.max(1, C * 0.06);
    ctx.beginPath();
    for (let k = -W; k < W * 2; k += C * 0.5) {
      ctx.moveTo(k, 0);
      ctx.lineTo(k - W, W);
    }
    ctx.stroke();
    ctx.restore();
  };
  if (settled > 0) paint(settled, 1);
  if (rings > settled) paint(rings, fade);
  // A thin inked line on the live edge.
  ctx.strokeStyle = 'rgba(14,23,34,.45)';
  ctx.lineWidth = Math.max(1, C * 0.05);
  ctx.strokeRect(rings * C, rings * C, W - 2 * rings * C, W - 2 * rings * C);
}

function snakePoints(sn, i) {
  // How far through its current step this snake is.
  let frac = 1;
  if (sn.alive && match.phase === 'play') {
    const stepLen = sn.dashLeft > 0 ? 1 : STEP;
    frac = clamp((sn.phase + match.acc / SUB_MS) / stepLen);
  }
  return sn.body.map(([x, y], k) => {
    const [px, py] = sn.prev[k] || sn.body[k];
    return [(px + (x - px) * frac + 0.5) * C, (py + (y - py) * frac + 0.5) * C];
  });
}

/** Points every `step` px along a polyline, with the distance from the head. */
function sample(pts, step) {
  const out = [];
  let dist = 0;
  out.push([pts[0][0], pts[0][1], 0]);
  for (let k = 1; k < pts.length; k++) {
    const [ax, ay] = pts[k - 1];
    const [bx, by] = pts[k];
    const seg = Math.hypot(bx - ax, by - ay);
    if (seg < 0.01) continue;
    let along = step - (dist % step);
    while (along <= seg) {
      out.push([ax + ((bx - ax) * along) / seg, ay + ((by - ay) * along) / seg, dist + along]);
      along += step;
    }
    dist += seg;
  }
  const end = pts[pts.length - 1];
  out.push([end[0], end[1], dist]);
  return { out, total: dist };
}

function bodyPath(ctx, samples, total, radius, dx = 0, dy = 0, scale = 1) {
  ctx.beginPath();
  for (const [x, y, d] of samples) {
    const fromTail = total - d;
    const taper = fromTail < C * 1.4 ? 0.58 + 0.42 * (fromTail / (C * 1.4)) : 1;
    const r = radius * taper * scale;
    ctx.moveTo(x + dx + r, y + dy);
    ctx.arc(x + dx, y + dy, r, 0, Math.PI * 2);
  }
}

function drawSnake(ctx, sn, seat, now) {
  const c = COLORS[seat];
  let alpha = 1;
  if (!sn.alive) {
    const t = (now - fx.deadAt[seat]) / (reduce.matches ? 450 : 320);
    alpha = 1 - clamp(t);
    if (alpha <= 0) return;
  }
  const pts = snakePoints(sn, seat);
  const { out, total } = sample(pts, Math.max(1.5, C * 0.16));
  const R = C * 0.4;
  ctx.save();
  ctx.globalAlpha = alpha;

  // Dash: a soft wake behind the head.
  if (sn.alive && sn.dashLeft > 0) {
    ctx.fillStyle = c.light;
    ctx.globalAlpha = alpha * 0.55;
    bodyPath(ctx, out, total, R, 0, 0, 1.45);
    ctx.fill();
    ctx.globalAlpha = alpha;
  }
  // Shadow, rim, body, sheen.
  ctx.fillStyle = 'rgba(10,18,32,.24)';
  bodyPath(ctx, out, total, R, C * 0.06, C * 0.11);
  ctx.fill();
  ctx.fillStyle = c.edge;
  bodyPath(ctx, out, total, R + Math.max(1, C * 0.05));
  ctx.fill();
  ctx.fillStyle = c.body;
  bodyPath(ctx, out, total, R);
  ctx.fill();
  ctx.fillStyle = c.light;
  ctx.globalAlpha = alpha * 0.45;
  bodyPath(ctx, out, total, R * 0.38, -C * 0.08, -C * 0.1);
  ctx.fill();
  ctx.globalAlpha = alpha;

  // Amber's dots down the back.
  if (seat === 1) {
    ctx.fillStyle = 'rgba(14,23,34,.5)';
    const gap = C * 0.6;
    for (const [x, y, d] of out) {
      if (d < C * 0.7 || total - d < C * 0.5) continue;
      if (d % gap < C * 0.16) {
        ctx.beginPath();
        ctx.arc(x, y, C * 0.085, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Head: a touch bigger, with eyes that look where it is about to turn.
  const [hx, hy] = pts[0];
  const facing = sn.queue[0] || sn.dir;
  const [fx_, fy_] = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[sn.dir];
  const [lx, ly] = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[facing];
  ctx.fillStyle = c.edge;
  ctx.beginPath();
  ctx.arc(hx, hy, R * 1.04 + Math.max(1, C * 0.05), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = c.body;
  ctx.beginPath();
  ctx.arc(hx, hy, R * 1.04, 0, Math.PI * 2);
  ctx.fill();
  const px = -fy_;
  const py = fx_;
  for (const side of [-1, 1]) {
    const ex = hx + fx_ * C * 0.12 + px * side * C * 0.17;
    const ey = hy + fy_ * C * 0.12 + py * side * C * 0.17;
    ctx.fillStyle = PAPER;
    ctx.beginPath();
    ctx.arc(ex, ey, C * 0.11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.beginPath();
    if (sn.alive) ctx.arc(ex + lx * C * 0.04, ey + ly * C * 0.04, C * 0.058, 0, Math.PI * 2);
    else {
      // Crossed out.
      ctx.lineWidth = Math.max(1, C * 0.04);
      ctx.strokeStyle = INK;
      ctx.moveTo(ex - C * 0.05, ey - C * 0.05);
      ctx.lineTo(ex + C * 0.05, ey + C * 0.05);
      ctx.moveTo(ex + C * 0.05, ey - C * 0.05);
      ctx.lineTo(ex - C * 0.05, ey + C * 0.05);
      ctx.stroke();
    }
    ctx.fill();
  }
  ctx.restore();
}

function drawCountdown(ctx, now) {
  const since = now - match.phaseAt;
  const n = 3 - Math.floor(since / (COUNTDOWN_MS / 3));
  const local = (since % (COUNTDOWN_MS / 3)) / (COUNTDOWN_MS / 3);
  // Arrows ahead of each head.
  match.state.snakes.forEach((sn, i) => {
    const [x, y] = sn.body[0];
    const [dx, dy] = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[sn.dir];
    const bob = reduce.matches ? 0 : Math.sin(now / 160) * 0.12;
    const cx = (x + 0.5 + dx * (1.6 + bob)) * C;
    const cy = (y + 0.5 + dy * (1.6 + bob)) * C;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.atan2(dy, dx));
    ctx.fillStyle = COLORS[i].edge;
    ctx.beginPath();
    ctx.moveTo(C * 0.32, 0);
    ctx.lineTo(-C * 0.2, -C * 0.26);
    ctx.lineTo(-C * 0.08, 0);
    ctx.lineTo(-C * 0.2, C * 0.26);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  });
  if (n < 1) return;
  const a = reduce.matches ? 1 : 1 - ease(clamp((local - 0.55) / 0.45));
  const sc = reduce.matches ? 1 : 1.15 - 0.15 * ease(clamp(local / 0.3));
  ctx.save();
  ctx.globalAlpha = a;
  ctx.translate(W / 2, W / 2);
  ctx.scale(sc, sc);
  ctx.fillStyle = 'rgba(239,230,210,.75)';
  ctx.beginPath();
  ctx.arc(0, 0, W * 0.13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = `600 ${Math.round(W * 0.2)}px Spectral, Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(n), 0, W * 0.012);
  ctx.restore();
}

function drawBanner(ctx, text, sub, a) {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha = a;
  const bw = Math.min(W * 0.86, Math.max(W * 0.5, text.length * W * 0.032 + W * 0.12));
  const bh = W * (sub ? 0.2 : 0.14);
  ctx.fillStyle = 'rgba(20,32,46,.92)';
  roundRect(ctx, (W - bw) / 2, (W - bh) / 2, bw, bh, W * 0.025);
  ctx.fill();
  ctx.strokeStyle = 'rgba(191,176,138,.6)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#F3EEE2';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `600 ${Math.round(W * 0.06)}px Spectral, Georgia, serif`;
  ctx.fillText(text, W / 2, W / 2 - (sub ? W * 0.032 : 0), bw - W * 0.06);
  if (sub) {
    ctx.fillStyle = 'rgba(243,238,226,.72)';
    ctx.font = `400 ${Math.round(W * 0.034)}px "IBM Plex Sans", system-ui, sans-serif`;
    ctx.fillText(sub, W / 2, W / 2 + W * 0.05, bw - W * 0.06);
  }
  ctx.restore();
}

function roundRect(ctx, x, y, w, hgt, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + hgt, r);
  ctx.arcTo(x + w, y + hgt, x, y + hgt, r);
  ctx.arcTo(x, y + hgt, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// ─── Input ──────────────────────────────────────────────────────────────

const KEYS_LOCAL = {
  KeyW: [0, 'up'], KeyA: [0, 'left'], KeyS: [0, 'down'], KeyD: [0, 'right'],
  ArrowUp: [1, 'up'], ArrowLeft: [1, 'left'], ArrowDown: [1, 'down'], ArrowRight: [1, 'right'],
};
const DASH_LOCAL = { ShiftLeft: 0, KeyQ: 0, ShiftRight: 1, Enter: 1, NumpadEnter: 1 };

function live() {
  return match.phase === 'play' || match.phase === 'countdown';
}

document.addEventListener('keydown', (e) => {
  if (match.phase === 'menu' || match.phase === 'over' || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.code === 'KeyP' || e.code === 'Escape') {
    if (match.phase !== 'between') togglePause();
    e.preventDefault();
    return;
  }
  if (!live()) return;
  const st = match.state;
  if (match.mode === 'house') {
    const map = { KeyW: 'up', ArrowUp: 'up', KeyA: 'left', ArrowLeft: 'left', KeyS: 'down', ArrowDown: 'down', KeyD: 'right', ArrowRight: 'right' };
    if (map[e.code]) { steer(st, 0, map[e.code]); e.preventDefault(); }
    else if (['Space', 'ShiftLeft', 'ShiftRight', 'KeyQ', 'Enter'].includes(e.code) && match.phase === 'play') { dash(st, 0); e.preventDefault(); }
    return;
  }
  const k = KEYS_LOCAL[e.code];
  if (k) { steer(st, k[0], k[1]); e.preventDefault(); return; }
  if (e.code in DASH_LOCAL && match.phase === 'play') { dash(st, DASH_LOCAL[e.code]); e.preventDefault(); }
});

// Swipes. Each touch belongs to the seat whose half it started in; it can
// chain turns without lifting. A quick second tap on the same half dashes.
const touches = new Map();
const lastTap = [0, 0];

function seatFor(x, y) {
  if (match.mode === 'house') return 0;
  if (seating === 'face') return y > innerHeight / 2 ? 0 : 1;
  return x < innerWidth / 2 ? 0 : 1;
}

function onTouchStart(e) {
  if (!live()) return;
  for (const t of e.changedTouches) {
    const seat = seatFor(t.clientX, t.clientY);
    touches.set(t.identifier, { seat, x: t.clientX, y: t.clientY, moved: false, at: performance.now() });
  }
  if (e.target.closest('.sk-frame')) e.preventDefault();
}

function onTouchMove(e) {
  if (!live()) return;
  for (const t of e.changedTouches) {
    const tr = touches.get(t.identifier);
    if (!tr) continue;
    const dx = t.clientX - tr.x;
    const dy = t.clientY - tr.y;
    if (Math.hypot(dx, dy) < 18) continue;
    let dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    // Facing play: the top player sits upside down to the screen.
    if (match.mode === 'local' && seating === 'face' && tr.seat === 1) dir = { up: 'down', down: 'up', left: 'right', right: 'left' }[dir];
    steer(match.state, tr.seat, dir);
    tr.x = t.clientX;
    tr.y = t.clientY;
    tr.moved = true;
  }
  e.preventDefault();
}

function onTouchEnd(e) {
  for (const t of e.changedTouches) {
    const tr = touches.get(t.identifier);
    touches.delete(t.identifier);
    if (!tr || tr.moved || match.phase !== 'play') continue;
    const now = performance.now();
    if (now - tr.at > 250) continue;
    if (now - lastTap[tr.seat] < 300) {
      dash(match.state, tr.seat);
      lastTap[tr.seat] = 0;
    } else {
      lastTap[tr.seat] = now;
    }
  }
}

root.addEventListener('touchstart', onTouchStart, { passive: false });
root.addEventListener('touchmove', onTouchMove, { passive: false });
root.addEventListener('touchend', onTouchEnd);
root.addEventListener('touchcancel', onTouchEnd);

// Leaving the tab pauses the round.
document.addEventListener('visibilitychange', () => {
  if (document.hidden && (match.phase === 'play' || match.phase === 'countdown')) togglePause();
});

showMenu();
