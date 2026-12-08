/**
 * The Wire in the browser: the shell every two-player game page shares.
 * A page is <main id="main" data-game="fronts"> plus this module; the game
 * supplies a view (wire/games/<id>-view.js) and a rules module.
 *
 * Three ways to play:
 *   online   a room on the Worker, shared by link (/play/<game>/<CODE>)
 *   local    same device: the room engine runs here, both seats at one
 *            screen, with a pass screen between hidden moves
 *   house    against the house. Hidden-move games play it in an online room,
 *            so the page never holds the house's move; open games (Stack
 *            Four) play it here, where the search has the CPU it needs.
 *            A rules module can choose with `houseOnServer`.
 *
 * A seat is held by a token this browser keeps. A link from the other
 * player's "Send your move" button carries a key for the seat it was sent to
 * (/play/<game>/<CODE>#k=...), so the seat opens on any device from it.
 */
import { WS_PATH, cleanCode, cleanName, roomPath, NAME_MAX } from './protocol.js';
import { RoomEngine, emptyRoom, SEAT_LABELS } from './engine.js';
import { GAMES } from './games/index.js';
import { h, s, seatIcon, modeIcon, envelope, ensureDefs, setPieces } from './dom.js';

const root = document.getElementById('main');
const GAME = root.dataset.game;
const rules = GAMES[GAME];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const NAME_KEY = 'wire:name';
const tokenKey = (code) => `wire:${GAME}:${code}`;
const LOCAL_KEY = `wire:${GAME}:local`;
const houseOnServer = rules.houseOnServer ?? rules.hidden;

const store = {
  get(k, s = localStorage) {
    try {
      return s.getItem(k);
    } catch {
      return null;
    }
  },
  set(k, v, s = localStorage) {
    try {
      if (v === null) s.removeItem(k);
      else s.setItem(k, v);
    } catch {
      /* private mode */
    }
  },
};

function button(label, onclick, cls = '', props = {}) {
  return h(`button.wbtn${cls ? '.' + cls : ''}`, { type: 'button', onclick, ...props }, label);
}

function saveToken(code, token) {
  store.set(tokenKey(code), token, sessionStorage);
  store.set(tokenKey(code), token);
}

// ─── Transports ─────────────────────────────────────────────────────────

/** A room on the Worker. Reconnects by itself and resumes the seat by token. */
class Online {
  constructor({ code, create, key, onState, onStatus, onFatal }) {
    this.kind = 'online';
    this.code = code;
    this.create = create;
    this.key = key || null;
    this.onState = onState;
    this.onStatus = onStatus;
    this.onFatal = onFatal;
    this.acks = new Map();
    this.nextAck = 1;
    this.tries = 0;
    this.closedOnPurpose = false;
    this.ready = null;
    this.connect();
  }

  connect() {
    const q = this.code ? `room=${this.code}` : 'create=1';
    const ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}${WS_PATH}?${q}`);
    this.ws = ws;
    this.onStatus('connecting');
    let opened = false;
    this.ready = new Promise((resolve) => {
      ws.addEventListener('open', async () => {
        opened = true;
        this.tries = 0;
        // This tab's own seat first (it survives a refresh); then a seat this
        // browser held in a tab since closed, unless that tab is still open;
        // then the key from a link the other player sent.
        const own = this.code && store.get(tokenKey(this.code), sessionStorage);
        const shared = !own && this.code && store.get(tokenKey(this.code));
        let r = null;
        let inUse = false;
        if (own || shared) {
          r = await this.send('session:resume', own ? { token: own } : { token: shared, onlyIfAway: true });
          if (!r.ok && r.error === 'in use') inUse = true;
          else if (!r.ok) saveToken(this.code, null);
        }
        if (!r?.ok && this.key) {
          const byKey = await this.send('session:resume', { key: this.key });
          if (byKey.ok || !r) r = byKey;
          this.key = null;
        }
        if (!r && this.create) r = await this.send('room:create', { name: myName(), ...this.createExtra });
        if (!r) r = { ok: true, seated: false };
        if (r.ok && r.token) {
          this.code = r.code;
          this.create = false;
          saveToken(r.code, r.token);
        }
        if (!r.ok && inUse) r = { ok: true, seated: false };
        this.onStatus('live');
        resolve(r);
      });
    });
    ws.addEventListener('message', (ev) => {
      let f;
      try {
        f = JSON.parse(ev.data);
      } catch {
        return;
      }
      if (f.t === 'ack' && this.acks.has(f.a)) {
        this.acks.get(f.a)(f.d);
        this.acks.delete(f.a);
      } else if (f.t === 'state') this.onState(f.d);
    });
    ws.addEventListener('close', (ev) => {
      for (const done of this.acks.values()) done({ ok: false, error: 'Connection lost.' });
      this.acks.clear();
      if (this.closedOnPurpose) return;
      if (ev.code === 4429 || (ev.code === 4000 && ev.reason)) return this.onFatal(ev.reason || 'This room has closed.');
      if (!opened && !this.code) return this.onFatal('Could not reach the game server. Try again in a moment.');
      this.onStatus('offline');
      const wait = Math.min(15000, 1000 * 2 ** this.tries++);
      setTimeout(() => this.connect(), wait);
    });
  }

  send(t, d = {}) {
    return new Promise((resolve) => {
      if (this.ws.readyState !== 1) return resolve({ ok: false, error: 'Not connected. Reconnecting.' });
      const a = this.nextAck++;
      this.acks.set(a, resolve);
      this.ws.send(JSON.stringify({ t, a, d: { game: GAME, ...d } }));
    });
  }

  close() {
    this.closedOnPurpose = true;
    try {
      this.ws.close(1000);
    } catch {
      /* gone */
    }
  }
}

/** Same device, or the house in this browser: the room engine runs here. */
class Local {
  constructor({ house, snapshot, variant, onState, onStatus }) {
    this.kind = house ? 'house' : 'local';
    this.onState = onState;
    const rng = () => crypto.getRandomValues(new Uint32Array(1))[0] / 0x100000000;
    let snap = snapshot;
    if (!snap) {
      const e = new RoomEngine(emptyRoom('', GAME), { rules, rng, now: Date.now, autoBot: false });
      e.createLocal(house ? [myName(), 'The house'] : ['Player 1', 'Player 2'], house, variant);
      snap = e.snapshot();
    }
    this.e = new RoomEngine(snap, { rules, rng, now: Date.now, autoBot: false });
    this.kind = this.e.r.seats[1].bot ? 'house' : 'local';
    onStatus(this.kind);
    queueMicrotask(() => {
      // A clock that ran out while the page was closed.
      this.e.tick();
      this.changed();
    });
  }

  get code() {
    return '';
  }

  changed() {
    store.set(LOCAL_KEY, JSON.stringify(this.e.snapshot()), sessionStorage);
    this.onState(this.e.view(-1));
    this.houseTurn();
    // The page plays the room's alarm: a clock that runs out makes its timeout move.
    clearTimeout(this.clockTimer);
    const due = this.e.clockDue();
    if (due !== null) this.clockTimer = setTimeout(() => this.e.tick() && this.changed(), Math.max(0, due - Date.now()));
  }

  /** The house moves after a pause, so its move reads as a move. */
  houseTurn() {
    clearTimeout(this.timer);
    const r = this.e.r;
    const bot = r.seats[1];
    if (!bot.bot || r.status !== 'playing') return;
    if (!rules.toMove(r.match).includes(1) || r.pending[1] !== null) return;
    this.timer = setTimeout(() => {
      const move = rules.bot(r.match, 1, this.e.rng, r.memory[1], bot.level);
      this.e.moveAs(1, move);
      this.changed();
    }, reduced.matches ? 150 : (gameView.houseDelay?.(this.e.view(-1)) ?? 550));
  }

  /** The seat the screen is playing for: whoever must still move. */
  async send(t, d = {}) {
    const e = this.e;
    let err = null;
    const r = e.r;
    if (t === 'game:move') {
      const seat = typeof d.seat === 'number' ? d.seat : rules.toMove(r.match).find((i) => r.pending[i] === null && !r.seats[i].bot);
      err = seat === undefined ? 'Not your move.' : e.moveAs(seat, d.move);
    } else if (t === 'game:clock') {
      err = typeof d.seat === 'number' ? e.startClockAs(d.seat) : 'Not your move.';
    } else if (t === 'game:rematch') err = e.rematchAs(0);
    else if (t === 'room:leave') {
      clearTimeout(this.timer);
      store.set(LOCAL_KEY, null, sessionStorage);
      return { ok: true };
    } else return { ok: false, error: 'Not available here.' };
    if (!err) this.changed();
    return err ? { ok: false, error: err } : { ok: true };
  }

  close() {
    clearTimeout(this.timer);
    clearTimeout(this.clockTimer);
  }
}

// ─── The shell: the Map Room ────────────────────────────────────────────

function myName() {
  return cleanName(store.get(NAME_KEY)) || 'Player';
}

const ui = {
  transport: null,
  view: null,
  status: 'connecting',
  game: null, // the game's view instance
  passedTo: -1, // same device: the seat that has taken the screen
  passTimer: null,
  covering: false,
  lastSeq: -1,
  lastTurn: null, // which seats owed a move on the last screen
  lastStatus: null,
  overWait: null, // ms the result panel waits for the last move to settle; null once shown
  variant: null, // the rule choice picked on the home screen
};

let gameView;
/** How long the pass screen's button must be held. */
const HOLD_MS = 700;

async function boot() {
  ensureDefs();
  gameView = (await import(`./games/${GAME}-view.js`)).default;
  setPieces(gameView.pieces || 'map');
  await gameView.load?.();
  const parts = location.pathname.split('/').filter(Boolean);
  const code = cleanCode(parts[2] || '');
  // A seat key from a link the other player sent: used once, then out of the address bar.
  const k = location.hash.match(/[#&]k=([a-z0-9]{8,32})/);
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  if (code) return openRoom(code, false, undefined, k ? k[1] : null);
  showHome();
}

function frame(screen, ...kids) {
  root.replaceChildren(h('div.wire', { 'data-screen': screen }, ...kids));
}

function plate(subtitle) {
  return h('header.wplate', null, h('p.weyebrow', null, 'Two-player game'), h('h1.wtitle', null, rules.title), h('p.wintro', null, subtitle || gameView.intro));
}

function nameField() {
  const input = h('input.winput', { type: 'text', id: 'wire-name', maxlength: String(NAME_MAX), autocomplete: 'nickname', value: store.get(NAME_KEY) || '', placeholder: 'Player' });
  input.addEventListener('change', () => store.set(NAME_KEY, cleanName(input.value)));
  return { input, row: h('div.wfield', null, h('label', { for: 'wire-name' }, 'Your name'), input) };
}

/** A row of pill buttons, one checked: the house level, the rule choice. */
function segControl(id, label, items, current, onPick) {
  const buttons = items.map((it) =>
    h(
      'button.wseg-btn',
      {
        type: 'button',
        role: 'radio',
        'aria-checked': it.id === current ? 'true' : 'false',
        onclick: () => {
          buttons.forEach((b, k) => b.setAttribute('aria-checked', items[k].id === it.id ? 'true' : 'false'));
          onPick(it.id);
        },
      },
      it.name,
    ),
  );
  return h('div.wseg-row', null, h('span.wseg-label', { id }, label), h('div.wseg', { role: 'radiogroup', 'aria-labelledby': id }, buttons));
}

function variantNote(id) {
  const v = (rules.variants || []).find((x) => x.id === id);
  return v && v.note ? h('p.wvariant-note', null, v.note) : null;
}

function rulesBox() {
  return h('details.wrules', null, h('summary', null, 'How to play'), gameView.rules());
}

// ─── Home: three ways to play ───────────────────────────────────────────

function showHome(notice) {
  ui.transport?.close();
  ui.transport = null;
  ui.lastTurn = null;
  ui.lastStatus = null;
  armIdle(false);
  syncScores({ points: null }, 0);
  const levels = rules.levels || [];
  const pickLevel = levels.length > 1;
  let level = levels[Math.min(1, levels.length - 1)]?.id;
  const name = nameField();
  const keepName = () => store.set(NAME_KEY, cleanName(name.input.value));
  const codeInput = h('input.winput.wcode', { type: 'text', id: 'wire-code', maxlength: '4', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', placeholder: 'K7Q2' });
  const err = h('p.werr', { role: 'alert' });
  const saved = store.get(LOCAL_KEY, sessionStorage);

  const card = (kind, title, desc, onclick) =>
    h('button.wmode', { type: 'button', onclick }, h('span.wmode-art', null, modeIcon(kind)), h('span.wmode-title', null, title), h('span.wmode-desc', null, desc));

  const seg = pickLevel ? segControl('wire-level-label', 'House level', levels, level, (id) => (level = id)) : null;
  const variants = rules.variants || [];
  if (!variants.some((x) => x.id === ui.variant)) ui.variant = variants[0]?.id || null;
  const note = h('div.wvariant-slot', null, variantNote(ui.variant));
  const vseg = variants.length
    ? segControl('wire-variant-label', 'Rules', variants, ui.variant, (id) => {
        ui.variant = id;
        note.replaceChildren(variantNote(id) || '');
      })
    : null;

  const join = () => {
    const c = cleanCode(codeInput.value);
    if (!c) {
      err.textContent = 'A code is four letters and digits, like K7Q2.';
      return;
    }
    keepName();
    location.assign(roomPath(GAME, c));
  };
  codeInput.addEventListener('keydown', (e) => e.key === 'Enter' && join());

  frame(
    'home',
    plate(),
    h(
      'div.wpanel',
      null,
      notice ? h('p.wnotice', { role: 'status' }, notice) : null,
      name.row,
      h(
        'div.wmodes',
        null,
        card('online', 'Online', 'Open a room and send the link. Works across devices.', () => {
          keepName();
          openRoom(null, true);
        }),
        card('local', 'Same device', gameView.modes?.local || (rules.hidden ? 'Two players, one screen. Pass it across; orders stay sealed.' : 'Two players take turns on one screen.'), () => startLocal(null)),
        card('house', 'Vs house', gameView.modes?.house || (rules.hidden ? 'Play the computer. It learns where you stack.' : 'Play the computer at the level below.'), () => {
          keepName();
          if (houseOnServer) openRoom(null, true, level);
          else startLocal(level);
        }),
      ),
      vseg,
      vseg ? note : null,
      seg,
      saved ? h('p.wresume', null, button('Resume the game on this device', () => startLocal(null, JSON.parse(saved)), 'quiet')) : null,
      h('div.wjoin', null, h('label', { for: 'wire-code' }, 'Have a room code?'), codeInput, button('Join', join, 'quiet')),
      err,
      rulesBox(),
    ),
  );
}

// ─── Rooms ──────────────────────────────────────────────────────────────

function startLocal(house, snapshot = null) {
  ui.transport?.close();
  resetPass();
  ui.lastSeq = -1;
  ui.lastTurn = null;
  ui.lastStatus = null;
  ui.game = null;
  ui.view = null;
  ui.transport = new Local({ house, snapshot, variant: ui.variant, onState, onStatus: (s) => (ui.status = s) });
}

function resetPass() {
  ui.passedTo = -1;
  clearTimeout(ui.passTimer);
  ui.passTimer = null;
  ui.covering = false;
}

async function openRoom(code, create, houseLevel, key = null) {
  ui.transport?.close();
  frame('wait', plate(code ? `Joining room ${code}` : 'Opening a room'), h('div.wpanel', null, h('p.wwait', null, 'Connecting…')));
  const t = new Online({
    code,
    create,
    key,
    onState,
    onStatus: (s) => {
      ui.status = s;
      if (ui.view) render();
    },
    onFatal: (msg) => showHome(msg),
  });
  if (create && ui.variant) t.createExtra = { variant: ui.variant };
  ui.transport = t;
  ui.view = null;
  ui.game = null;
  const r = await t.ready;
  if (!r.ok) {
    if (create) return showHome(r.error);
    return showJoin(code, r.error);
  }
  if (r.code) history.replaceState(null, '', roomPath(GAME, r.code));
  if (r.seated === false) return showJoin(code);
  if (houseLevel !== undefined) {
    const res = await t.send('room:house', { level: houseLevel });
    if (!res.ok) flash(res.error);
  }
}

function showJoin(code, error) {
  const name = nameField();
  const err = h('p.werr', { role: 'alert' }, error && !/gone/.test(error) ? error : '');
  const join = async () => {
    store.set(NAME_KEY, cleanName(name.input.value));
    const r = await ui.transport.send('room:join', { name: myName() });
    if (!r.ok) {
      err.textContent = r.error;
      return;
    }
    saveToken(code, r.token);
  };
  frame(
    'join',
    plate(`You have been invited to room ${code}.`),
    h('div.wpanel', null, name.row, h('p.wactions', null, button('Take the open seat', join, 'big')), err, h('p.wsmall', null, h('a', { href: `/play/${GAME}/` }, 'Start your own game instead')), rulesBox()),
  );
}

const CONN = {
  live: ['Live', '●'],
  connecting: ['Connecting', '○'],
  offline: ['Offline, retrying', '×'],
};

function connBadge() {
  const c = CONN[ui.status];
  if (!c) return null;
  return h('span.wconn', { 'data-conn': ui.status }, h('span.wconn-dot', { 'aria-hidden': 'true' }, c[1]), c[0]);
}

function onState(view) {
  // A new match after a rematch: the next hand-off covers at once.
  if (ui.view && ui.view.status !== 'playing' && view.status === 'playing') resetPass();
  ui.view = view;
  render();
}

let flashTimer;
function flash(msg) {
  const el = root.querySelector('.wflash');
  if (!el) return;
  el.textContent = msg || '';
  clearTimeout(flashTimer);
  if (msg) flashTimer = setTimeout(() => (el.textContent = ''), 4000);
}

async function act(t, d) {
  const r = await ui.transport.send(t, d);
  if (!r.ok) flash(r.error);
  return r;
}

/** Display names, with "(you)" online. */
function names(v) {
  return v.seats.map((s, i) => {
    if (!s) return 'Open seat';
    const base = s.bot ? `The house${s.level && (rules.levels || []).length > 1 ? ` (${s.level})` : ''}` : s.name;
    return ui.transport.kind === 'online' && i === v.you ? `${base} (you)` : base;
  });
}

/** Same device: which seat the screen is for right now (-1 when nobody must move). */
function localSeat(v) {
  if (v.status !== 'playing') return -1;
  const open = v.toMove.filter((i) => !v.submitted[i] && !v.seats[i].bot);
  return open.length ? open[0] : -1;
}

function pips(n, max, label) {
  return h(
    'span.wpips',
    { role: 'img', 'aria-label': label },
    Array.from({ length: max }, (_, k) => h(`span.wpip${k < n ? '.is-on' : ''}`)),
  );
}

/** Which seats still owe a move. */
function turnFlags(v) {
  return [0, 1].map((i) => v.status === 'playing' && v.toMove.includes(i) && !v.submitted[i]);
}

const pointsText = (n) => Number(n).toLocaleString('en-US');

/**
 * The score bar's numbers count up to a new score instead of jumping (the
 * brass games only). The bar is rebuilt on every render, so the number being
 * shown lives here and each frame writes it into whichever bar is on screen.
 */
const tick = { shown: null, from: null, to: null, start: 0, raf: 0 };
const TICK_MS = 450;

function shownPoints(sc, i) {
  return tick.shown ? tick.shown[i] : sc.points[i];
}

function syncScores(sc, wait) {
  const stop = () => {
    cancelAnimationFrame(tick.raf);
    tick.raf = 0;
    tick.to = null;
  };
  if (!sc.points) {
    stop();
    tick.shown = null;
    return;
  }
  const next = sc.points.map(Number);
  const settled = tick.to || tick.shown;
  if (settled && settled.every((n, i) => n === next[i])) return;
  // A lower score is a new match: show it at once.
  if (!tick.shown || !brassSet() || reduced.matches || next.some((n, i) => n < tick.shown[i])) {
    stop();
    tick.shown = next;
    return;
  }
  tick.from = tick.shown.slice();
  tick.to = next;
  tick.start = performance.now() + wait;
  if (!tick.raf) tick.raf = requestAnimationFrame(tickFrame);
}

function tickFrame(now) {
  tick.raf = 0;
  if (!tick.to) return;
  const p = Math.min(1, Math.max(0, (now - tick.start) / TICK_MS));
  const eased = 1 - (1 - p) ** 3;
  tick.shown = tick.from.map((a, i) => Math.round(a + (tick.to[i] - a) * eased));
  tick.shown.forEach((n, i) => {
    const el = root.querySelector(`[data-score="${i}"]`);
    const text = pointsText(n);
    if (el && el.textContent !== text) el.textContent = text;
  });
  if (p < 1) tick.raf = requestAnimationFrame(tickFrame);
  else tick.to = null;
}

const brassSet = () => document.documentElement.dataset.pieces === 'brass';

/** Seats whose turn has just come up, for the score bar's turn-change animation. */
let turned = [false, false];
/** And seats whose turn has just passed. */
let left = [false, false];

/**
 * A gentle nudge when it is your move and nothing has happened for a while:
 * the frame takes data-idle for a few seconds, and the styles pulse the
 * things you can tap. Any tap or key puts it off again.
 */
const IDLE_MS = 9000;
const IDLE_SHOW_MS = 3400;
let idleTimer = null;
let idleOn = false;

function armIdle(on = idleOn) {
  idleOn = on;
  clearTimeout(idleTimer);
  root.querySelector('.wire[data-idle]')?.removeAttribute('data-idle');
  if (!on) return;
  idleTimer = setTimeout(() => {
    root.querySelector('.wire')?.setAttribute('data-idle', 'yes');
    idleTimer = setTimeout(armIdle, IDLE_SHOW_MS);
  }, IDLE_MS);
}
for (const type of ['pointerdown', 'keydown']) root.addEventListener(type, () => idleOn && armIdle(), { passive: true });

/** The top bar: each player's piece, name, score and pips; the room in the middle. */
function scoreBar(v, nm) {
  const sc = gameView.score(v);
  const t = ui.transport;
  const up = turnFlags(v);
  const won = v.status === 'over' && v.result ? v.result.winner : null;
  const points = (i) => {
    const text = pointsText(shownPoints(sc, i));
    const el = h('span.wside-points', { 'data-score': String(i), 'aria-label': `${sc.points[i]} points` }, text);
    // Room for the final number, so the bar holds still while it counts up.
    el.style.setProperty('--w', String(Math.max(2, pointsText(sc.points[i]).length)));
    return el;
  };
  const side = (i) =>
    h(
      `div.wside.seat-${i}`,
      { 'data-turn': up[i] ? 'yes' : 'no', 'data-turned': turned[i] ? 'yes' : null, 'data-left': left[i] ? 'yes' : null, 'data-won': won === i ? 'yes' : null, 'data-open': v.seats[i] ? null : 'yes' },
      seatIcon(i, 'wicon wicon-lg'),
      h('span.wside-text', null, h('span.wside-name', null, nm[i]), h('span.wside-state', null, playerState(v, i))),
      sc.points ? points(i) : null,
      pips(Math.min(sc.pips[i], sc.pipMax), sc.pipMax, `${sc.pips[i]} ${sc.pipLabel}`),
    );
  const series = v.series.wins[0] + v.series.wins[1] + v.series.draws ? `Series ${v.series.wins[0]}–${v.series.wins[1]}${v.series.draws ? `, ${v.series.draws} drawn` : ''}` : null;
  return h(
    'div.wscore',
    { 'data-live': up.some(Boolean) || won !== null ? 'yes' : null },
    side(0),
    h(
      'div.wmeta',
      null,
      h('span.wmeta-room', null, t.kind === 'online' ? `Room ${v.code}` : t.kind === 'house' ? 'Vs the house' : 'Same device'),
      sc.label ? h('span.wmeta-label', null, sc.label) : null,
      series ? h('span', null, series) : null,
      t.kind === 'online' ? connBadge() : null,
    ),
    side(1),
  );
}

function render() {
  const v = ui.view;
  if (!v) return;
  const t = ui.transport;
  const local = t.kind !== 'online';
  const nm = names(v);
  let perspective = local ? localSeat(v) : v.you;
  if (local && t.kind === 'house') perspective = 0;

  // Same device, private boards (Sea Battle): the screen covers whenever the
  // seat to play changes. The player who just moved keeps their own board for
  // a moment, to see what their move did, then the cover comes up.
  if (t.kind === 'local' && gameView.passEveryTurn && v.status === 'playing') {
    const seat = localSeat(v);
    if (seat >= 0 && seat !== ui.passedTo) {
      if (ui.passedTo < 0 || ui.covering) return renderPass(v, seat, nm);
      perspective = ui.passedTo;
      if (!ui.passTimer) {
        ui.passTimer = setTimeout(() => {
          ui.passTimer = null;
          const now = ui.view;
          if (!now || now.status !== 'playing' || ui.transport?.kind !== 'local') return;
          const next = localSeat(now);
          if (next >= 0 && next !== ui.passedTo) {
            ui.covering = true;
            renderPass(now, next, names(now));
          }
        }, reduced.matches ? 500 : gameView.passDelay ?? 1300);
      }
    }
  } else if (t.kind === 'local' && rules.hidden && v.status === 'playing') {
    // Same device, hidden moves: cover the screen until the next player takes it.
    const seat = localSeat(v);
    const someoneIn = v.submitted.some(Boolean);
    if (seat >= 0 && someoneIn && ui.passedTo !== seat) return renderPass(v, seat, nm);
    if (!someoneIn) ui.passedTo = -1;
  }

  if (v.status === 'lobby') {
    turned = [false, false];
    left = [false, false];
    ui.lastTurn = null;
    ui.lastStatus = 'lobby';
    armIdle(false);
    syncScores(gameView.score(v), 0);
    frame('lobby', scoreBar(v, nm), renderLobby(v, nm), h('p.wflash', { role: 'alert' }));
    ui.lastSeq = v.seq;
    return;
  }

  const canMove =
    v.status === 'playing' &&
    perspective >= 0 &&
    v.toMove.includes(perspective) &&
    !(local ? v.submitted[perspective] : v.submitted[v.you]) &&
    !(t.kind === 'local' && gameView.passEveryTurn && perspective !== localSeat(v));
  if (!ui.game) {
    ui.game = gameView.mount({
      submit: (move) => act('game:move', ui.transport.kind !== 'online' ? { move, seat: ui.perspective } : { move }),
      startClock: () => act('game:clock', ui.transport.kind !== 'online' ? { seat: ui.perspective } : {}),
      flash,
      reduced,
      scoreEl: (i) => root.querySelector(`[data-score="${i}"]`),
    });
  }
  ui.perspective = perspective;
  // What changed since the last screen: whose turn came up, and whether the match just ended.
  const up = turnFlags(v);
  turned = up.map((on, i) => on && !!ui.lastTurn && !ui.lastTurn[i] && !reduced.matches);
  left = up.map((on, i) => !on && !!ui.lastTurn && ui.lastTurn[i] && v.status === 'playing' && !reduced.matches);
  ui.lastTurn = up;
  const settle = reduced.matches ? 0 : gameView.settle?.(v) ?? 0;
  const justOver = v.status === 'over' && ui.lastStatus === 'playing';
  if (v.status !== ui.lastStatus) ui.overWait = justOver ? settle : null;
  ui.lastStatus = v.status;
  syncScores(gameView.score(v), v.seq !== ui.lastSeq ? settle : 0);
  const tail = v.status === 'over' ? renderOver(v, nm) : h('p.wactions.wactions-end', null, shareButton(v), button(local ? 'Quit to menu' : 'Leave room', leave, 'quiet'));
  const keepFocus = document.activeElement && root.contains(document.activeElement) ? document.activeElement.dataset.key : null;
  frame(v.status, scoreBar(v, nm), ui.game.el, tail, h('p.wflash', { role: 'alert' }));
  ui.game.render(v, { perspective, names: nm, local, canMove, mine: local ? null : v.mine, fresh: v.seq !== ui.lastSeq });
  ui.lastSeq = v.seq;
  if (keepFocus) root.querySelector(`[data-key="${keepFocus}"]`)?.focus();
  // The piece under the board swaps in when the turn changes hands.
  if (turned.some(Boolean)) root.querySelectorAll('.sturn').forEach((el) => el.classList.add('is-turned'));
  armIdle(canMove);
}

/** A share-sheet glyph: a tray with an arrow out of it. */
function shareIcon() {
  const line = { fill: 'none', stroke: 'currentColor', 'stroke-width': 1.7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  return s('svg', { class: 'wshare-icon', viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' }, s('path', { ...line, d: 'M12 3v12M8 7l4-4 4 4' }), s('path', { ...line, d: 'M7 11H5.5v9.5h13V11H17' }));
}

/**
 * Online, once your move is in and the other player (a person, not the
 * house) is up: one tap opens the phone's share sheet with a link that opens
 * their seat. Without a share sheet, the message is copied instead.
 */
function shareButton(v) {
  if (ui.transport.kind !== 'online' || v.status !== 'playing' || v.you < 0) return null;
  const them = 1 - v.you;
  const seat = v.seats[them];
  if (!seat || seat.bot) return null;
  const myTurn = v.toMove.includes(v.you) && !v.submitted[v.you];
  const theirTurn = v.toMove.includes(them) && !v.submitted[them];
  if (myTurn || !theirTurn) return null;
  const url = `${location.origin}${roomPath(GAME, v.code)}${v.shareKey ? `#k=${v.shareKey}` : ''}`;
  const text = `Your move in ${rules.title}`;
  return h(
    'button.wbtn.quiet.wsend',
    {
      type: 'button',
      onclick: async () => {
        if (navigator.share) {
          try {
            await navigator.share({ text, url });
            return;
          } catch (e) {
            if (e && e.name === 'AbortError') return;
          }
        }
        try {
          await navigator.clipboard.writeText(`${text}: ${url}`);
          flash('Copied. Paste it into a message.');
        } catch {
          flash(`Send this link: ${url}`);
        }
      },
    },
    shareIcon(),
    'Send your move',
  );
}

function playerState(v, i) {
  const s = v.seats[i];
  if (!s) return 'Waiting';
  if (!s.connected) return 'Away';
  const custom = gameView.playerState?.(v, i);
  if (custom !== undefined) return custom;
  if (v.status === 'over') return v.rematch[i] ? 'Wants a rematch' : '';
  if (v.status !== 'playing') return 'Ready';
  if (!v.toMove.includes(i)) return '';
  if (rules.hidden) return v.submitted[i] ? 'Orders sealed' : 'Planning';
  return 'To move';
}

/** A button that only fires after being held down (pointer, Space or Enter). */
function holdButton(label, seat, onDone) {
  const btn = h('button.whold', { type: 'button', 'aria-label': `${label}. Press and hold.` }, h('span.whold-fill', { 'aria-hidden': 'true' }), seatIcon(seat, 'wicon wicon-lg'), h('span.whold-label', null, label));
  let timer = null;
  const start = () => {
    if (timer) return;
    btn.classList.add('is-holding');
    timer = setTimeout(() => {
      timer = null;
      onDone();
    }, HOLD_MS);
  };
  const stop = () => {
    clearTimeout(timer);
    timer = null;
    btn.classList.remove('is-holding');
  };
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    btn.setPointerCapture?.(e.pointerId);
    start();
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) btn.addEventListener(type, stop);
  btn.addEventListener('keydown', (e) => {
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
      e.preventDefault();
      start();
    }
  });
  btn.addEventListener('keyup', (e) => (e.key === ' ' || e.key === 'Enter') && stop());
  btn.addEventListener('blur', stop);
  btn.addEventListener('contextmenu', (e) => e.preventDefault());
  return btn;
}

function renderPass(v, seat, nm) {
  const text = gameView.passText?.(v, seat, nm) || { eyebrow: `${nm[1 - seat]} has sealed their orders`, note: 'Both sets of orders open together once they are in.' };
  frame(
    'pass',
    h(
      'div.wcover',
      { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'wire-pass-title' },
      envelope(gameView.sealLabel),
      text.eyebrow ? h('p.wcover-eyebrow', null, text.eyebrow) : null,
      h('h2.wcover-title', { id: 'wire-pass-title' }, `Pass to ${nm[seat]}`),
      h('p.wcover-note', null, text.note),
      holdButton('Hold to open', seat, () => {
        ui.passedTo = seat;
        ui.covering = false;
        clearTimeout(ui.passTimer);
        ui.passTimer = null;
        render();
        root.querySelector('.ftile-hit, [data-key]:not(:disabled)')?.focus();
      }),
    ),
  );
  root.querySelector('.whold')?.focus();
}

function renderLobby(v, nm) {
  const link = `${location.origin}${roomPath(GAME, v.code)}`;
  const empty = v.seats.findIndex((s) => !s);
  const hasHouse = v.seats.some((s) => s && s.bot);
  const levels = rules.levels || [];
  const seatCard = (i) =>
    h(
      `div.wseat.seat-${i}`,
      { 'data-open': v.seats[i] ? 'no' : 'yes' },
      v.seats[i] ? seatIcon(i, 'wicon wicon-xl') : h('span.wseat-empty', { 'aria-hidden': 'true' }),
      h('span.wseat-label', null, `Seat ${SEAT_LABELS[i]}`),
      h('span.wseat-name', null, nm[i]),
      h('span.wseat-state', null, v.seats[i] ? (v.seats[i].connected ? 'Here' : 'Away') : 'Waiting for a friend'),
    );
  const copy = button(
    'Copy room link',
    async (e) => {
      const b = e.currentTarget;
      try {
        await navigator.clipboard.writeText(link);
        b.textContent = 'Copied';
        setTimeout(() => (b.textContent = 'Copy room link'), 2000);
      } catch {
        flash('Copy the link from the box above.');
      }
    },
    'big',
  );
  return h(
    'div.wpanel.wlobby',
    null,
    h('div.wseats', null, seatCard(0), h('span.wvs', { 'aria-hidden': 'true' }, 'vs'), seatCard(1)),
    (rules.variants || []).length
      ? h('div.wlobby-rules', null, segControl('wire-lobby-variant', 'Rules', rules.variants, v.variant, (id) => act('room:variant', { variant: id })), variantNote(v.variant))
      : null,
    empty >= 0
      ? h(
          'div.wshare',
          null,
          h('p.wshare-note', null, 'Send this link to a friend. When they join, either of you can start.'),
          h('input.winput.wlink', { type: 'text', readonly: true, value: link, 'aria-label': 'Room link', onfocus: (e) => e.target.select() }),
          copy,
          h(
            'p.wactions',
            null,
            houseOnServer
              ? button('Play the house instead', () => act('room:house', { level: levels[0]?.id }), 'quiet')
              : // Open games play the house in this browser (see the top of this file).
                button(
                  'Play the house instead',
                  async () => {
                    await ui.transport.send('room:leave');
                    saveToken(v.code, null);
                    history.replaceState(null, '', `/play/${GAME}/`);
                    startLocal(levels[Math.min(1, levels.length - 1)].id);
                  },
                  'quiet',
                ),
          ),
        )
      : h(
          'p.wactions',
          null,
          button(v.series.wins[0] + v.series.wins[1] + v.series.draws ? 'Start the next match' : 'Start the match', () => act('room:start'), 'big'),
          hasHouse ? button('Send the house away', () => act('room:unhouse'), 'quiet') : null,
        ),
    h('p.wactions', null, button('Leave room', leave, 'quiet')),
  );
}

function renderOver(v, nm) {
  const res = v.result;
  const local = ui.transport.kind !== 'online';
  const plain = (i) => nm[i].replace(' (you)', '');
  let headline;
  if (res.winner === null) headline = 'A draw';
  else if (!local && res.winner === v.you) headline = 'You win';
  else headline = `${plain(res.winner)} wins`;
  const askedAlready = !local && v.rematch[v.you];
  // The first time the result shows, it plays its short entrance once the last move has settled.
  const fresh = ui.overWait !== null && ui.overWait !== undefined;
  const wait = ui.overWait || 0;
  ui.overWait = null;
  const panel = h(
    'div.wover',
    { role: 'status', 'data-winner': res.winner === null ? 'none' : String(res.winner), 'data-fresh': fresh ? 'yes' : null },
    h('div.wover-art', null, res.winner === null ? [seatIcon(0, 'wicon wicon-xl'), seatIcon(1, 'wicon wicon-xl')] : seatIcon(res.winner, 'wicon wicon-xxl')),
    h('h2.wover-title', null, headline),
    h('p.wover-why', null, gameView.reason(v, nm)),
    h(
      'p.wactions',
      null,
      button(askedAlready ? 'Waiting for a rematch' : 'Rematch', () => act('game:rematch'), askedAlready ? 'quiet' : 'big', { disabled: askedAlready }),
      local ? null : button('Back to lobby', () => act('room:lobby'), 'quiet'),
      button(local ? 'Quit to menu' : 'Leave room', leave, 'quiet'),
    ),
    h('p.wsmall', null, 'A rematch swaps who leads.'),
  );
  panel.style.setProperty('--wait', `${wait}ms`);
  return panel;
}

async function leave() {
  const t = ui.transport;
  if (t.kind === 'online' && ui.view?.status === 'playing' && !confirm('Leave the match? Your opponent goes back to the lobby.')) return;
  await t.send('room:leave');
  if (t.kind === 'online' && t.code) saveToken(t.code, null);
  t.close();
  ui.transport = null;
  ui.view = null;
  ui.game = null;
  resetPass();
  history.replaceState(null, '', `/play/${GAME}/`);
  showHome();
}

boot();
