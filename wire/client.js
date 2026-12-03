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
 */
import { WS_PATH, cleanCode, cleanName, roomPath, NAME_MAX } from './protocol.js';
import { RoomEngine, emptyRoom, SEAT_LABELS } from './engine.js';
import { GAMES } from './games/index.js';
import { h, MARKS } from './dom.js';

const root = document.getElementById('main');
const GAME = root.dataset.game;
const rules = GAMES[GAME];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const NAME_KEY = 'wire:name';
const tokenKey = (code) => `wire:${GAME}:${code}`;
const LOCAL_KEY = `wire:${GAME}:local`;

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

function button(label, onclick, cls = '') {
  return h(`button.wbtn${cls ? '.' + cls : ''}`, { type: 'button', onclick }, label);
}

function saveToken(code, token) {
  store.set(tokenKey(code), token, sessionStorage);
  store.set(tokenKey(code), token);
}

// ─── Transports ─────────────────────────────────────────────────────────

/** A room on the Worker. Reconnects by itself and resumes the seat by token. */
class Online {
  constructor({ code, create, onState, onStatus, onFatal }) {
    this.kind = 'online';
    this.code = code;
    this.create = create;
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
        // browser held in a tab since closed, unless that tab is still open.
        const own = this.code && store.get(tokenKey(this.code), sessionStorage);
        const shared = !own && this.code && store.get(tokenKey(this.code));
        let r;
        if (own) r = await this.send('session:resume', { token: own });
        else if (shared) r = await this.send('session:resume', { token: shared, onlyIfAway: true });
        else if (this.create) r = await this.send('room:create', { name: myName() });
        else r = { ok: true, seated: false };
        if (r.ok && r.token) {
          this.code = r.code;
          this.create = false;
          saveToken(r.code, r.token);
        }
        if (!r.ok && r.error === 'in use') r = { ok: true, seated: false };
        else if (!r.ok && (own || shared)) saveToken(this.code, null);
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
  constructor({ house, snapshot, onState, onStatus }) {
    this.kind = house ? 'house' : 'local';
    this.onState = onState;
    const rng = () => crypto.getRandomValues(new Uint32Array(1))[0] / 0x100000000;
    let snap = snapshot;
    if (!snap) {
      const e = new RoomEngine(emptyRoom('', GAME), { rules, rng, now: Date.now, autoBot: false });
      e.createLocal(house ? [myName(), 'The house'] : ['Player 1', 'Player 2'], house);
      snap = e.snapshot();
    }
    this.e = new RoomEngine(snap, { rules, rng, now: Date.now, autoBot: false });
    this.kind = this.e.r.seats[1].bot ? 'house' : 'local';
    onStatus(this.kind);
    queueMicrotask(() => this.changed());
  }

  get code() {
    return '';
  }

  changed() {
    store.set(LOCAL_KEY, JSON.stringify(this.e.snapshot()), sessionStorage);
    this.onState(this.e.view(-1));
    this.houseTurn();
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
    }, reduced.matches ? 150 : 550);
  }

  /** The seat the screen is playing for: whoever must still move. */
  async send(t, d = {}) {
    const e = this.e;
    let err = null;
    const r = e.r;
    if (t === 'game:move') {
      const seat = typeof d.seat === 'number' ? d.seat : rules.toMove(r.match).find((i) => r.pending[i] === null && !r.seats[i].bot);
      err = seat === undefined ? 'Not your move.' : e.moveAs(seat, d.move);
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
  }
}

// ─── The shell ──────────────────────────────────────────────────────────

function myName() {
  return cleanName(store.get(NAME_KEY)) || 'Player';
}

const ui = {
  transport: null,
  view: null,
  status: 'connecting',
  game: null, // the game's view instance
  passedTo: -1, // same device: the seat that has taken the screen
  lastSeq: -1,
};

let gameView;

async function boot() {
  gameView = (await import(`./games/${GAME}-view.js`)).default;
  const parts = location.pathname.split('/').filter(Boolean);
  const code = cleanCode(parts[2] || '');
  if (code) return openRoom(code, false);
  showHome();
}

function frame(...kids) {
  root.replaceChildren(h('div.wire', { 'data-mode': ui.transport ? ui.transport.kind : 'home' }, ...kids));
}

function statusLine(fields) {
  return h('div.wstatus', { role: 'status', 'aria-live': 'polite' }, fields.map((f) => h('span.wfield', null, f)));
}

// ─── Home: the three choices ────────────────────────────────────────────

function showHome(notice) {
  ui.transport?.close();
  ui.transport = null;
  const levels = rules.levels || [];
  const pickLevel = levels.length > 1;
  let level = levels[Math.min(1, levels.length - 1)]?.id;
  const nameInput = h('input.winput', { type: 'text', id: 'wire-name', maxlength: String(NAME_MAX), autocomplete: 'nickname', value: store.get(NAME_KEY) || '', placeholder: 'Player' });
  nameInput.addEventListener('change', () => store.set(NAME_KEY, cleanName(nameInput.value)));
  const codeInput = h('input.winput.wcode', { type: 'text', id: 'wire-code', maxlength: '4', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', placeholder: 'K7Q2' });
  const err = h('p.werr', { role: 'alert' });
  const saved = store.get(LOCAL_KEY, sessionStorage);

  const levelPicker = pickLevel
    ? h(
        'div.wlevels',
        { role: 'radiogroup', 'aria-label': 'House level' },
        levels.map((l) =>
          h('label.wlevel', null, h('input', { type: 'radio', name: 'wire-level', value: l.id, checked: l.id === level, onchange: () => (level = l.id) }), ' ', l.name),
        ),
      )
    : null;

  const choice = (title, desc, onclick, extra) =>
    h('div.wchoice', null, h('button.wchoice-btn', { type: 'button', onclick }, h('span.wchoice-name', null, title), h('span.wchoice-desc', null, desc)), extra);

  const keepName = () => store.set(NAME_KEY, cleanName(nameInput.value));

  frame(
    statusLine([`${rules.title.toLowerCase()}`, 'two players', 'no sign-in']),
    h(
      'div.wbody',
      null,
      h('h1.wtitle', null, rules.title),
      h('p.wintro', null, gameView.intro),
      notice ? h('p.wnotice', { role: 'status' }, notice) : null,
      h('div.wfield-row', null, h('label', { for: 'wire-name' }, 'Your name'), nameInput),
      h(
        'div.wchoices',
        null,
        choice('Play a friend', 'Open a room and send the link. Works across devices.', () => {
          keepName();
          openRoom(null, true);
        }),
        choice('Same device', rules.hidden ? 'Two players, one screen. Pass it across between turns: moves stay hidden.' : 'Two players take turns on one screen.', () => startLocal(null)),
        choice(
          'Play the house',
          pickLevel ? 'The computer. Pick a level below.' : 'The computer. It learns how you play.',
          () => {
            keepName();
            if (rules.hidden) openRoom(null, true, level);
            else startLocal(level);
          },
          levelPicker,
        ),
      ),
      saved ? h('p.wresume', null, button('Resume the game on this device', () => startLocal(null, JSON.parse(saved)), 'quiet')) : null,
      h(
        'div.wjoin',
        null,
        h('label', { for: 'wire-code' }, 'Have a code?'),
        codeInput,
        button('Join', () => {
          const c = cleanCode(codeInput.value);
          if (!c) {
            err.textContent = 'A code is four letters and digits, like K7Q2.';
            return;
          }
          keepName();
          location.assign(roomPath(GAME, c));
        }),
      ),
      err,
      h('details.wrules', null, h('summary', null, 'How to play'), gameView.rules()),
    ),
  );
  codeInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') codeInput.nextElementSibling.click();
  });
}

// ─── Rooms ──────────────────────────────────────────────────────────────

function startLocal(house, snapshot = null) {
  ui.transport?.close();
  ui.passedTo = -1;
  ui.lastSeq = -1;
  ui.game = null;
  ui.view = null;
  ui.transport = new Local({ house, snapshot, onState, onStatus: (s) => (ui.status = s) });
}

async function openRoom(code, create, houseLevel) {
  ui.transport?.close();
  frame(statusLine([code ? `room ${code}` : 'room ····', 'connecting']), h('div.wbody', null, h('p.wwait', null, 'Connecting', h('span.wcursor', { 'aria-hidden': 'true' }, '_'))));
  const t = new Online({
    code,
    create,
    onState,
    onStatus: (s) => {
      ui.status = s;
      if (ui.view) render();
    },
    onFatal: (msg) => showHome(msg),
  });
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
  const nameInput = h('input.winput', { type: 'text', id: 'wire-name', maxlength: String(NAME_MAX), value: store.get(NAME_KEY) || '', placeholder: 'Player' });
  const err = h('p.werr', { role: 'alert' }, error && !/gone/.test(error) ? error : '');
  const join = async () => {
    store.set(NAME_KEY, cleanName(nameInput.value));
    const r = await ui.transport.send('room:join', { name: myName() });
    if (!r.ok) {
      err.textContent = r.error;
      return;
    }
    saveToken(code, r.token);
  };
  frame(
    statusLine([`room ${code}`, rules.title.toLowerCase(), connWord()]),
    h(
      'div.wbody',
      null,
      h('h1.wtitle', null, rules.title),
      h('p.wintro', null, `You have been invited to room ${code}.`),
      h('div.wfield-row', null, h('label', { for: 'wire-name' }, 'Your name'), nameInput),
      h('p', null, button('Take the open seat', join)),
      err,
      h('p', null, h('a', { href: `/play/${GAME}/` }, 'Start your own game instead')),
      h('details.wrules', null, h('summary', null, 'How to play'), gameView.rules()),
    ),
  );
}

function connWord() {
  return { live: '● live', connecting: '○ connecting', offline: '× offline, retrying', local: '', house: '' }[ui.status] ?? ui.status;
}

function onState(view) {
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
    if (!s) return 'open seat';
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

function render() {
  const v = ui.view;
  if (!v) return;
  const t = ui.transport;
  const local = t.kind !== 'online';
  const nm = names(v);
  let perspective = local ? localSeat(v) : v.you;
  if (local && t.kind === 'house') perspective = 0;

  // Same device, hidden moves: cover the screen until the next player takes it.
  if (t.kind === 'local' && rules.hidden && v.status === 'playing') {
    const seat = localSeat(v);
    const someoneIn = v.submitted.some(Boolean);
    if (seat >= 0 && someoneIn && ui.passedTo !== seat) return renderPass(v, seat, nm);
    if (!someoneIn) ui.passedTo = -1;
  }

  const fields = [
    local ? (t.kind === 'house' ? 'vs the house' : 'same device') : `room ${v.code}`,
    ...gameView.status(v, nm),
    `series ${v.series.wins[0]}–${v.series.wins[1]}${v.series.draws ? ` (${v.series.draws} drawn)` : ''}`,
    connWord(),
  ].filter(Boolean);

  const body = h('div.wbody');
  if (v.status === 'lobby') body.append(renderLobby(v, nm));
  else {
    const canMove = v.status === 'playing' && perspective >= 0 && v.toMove.includes(perspective) && !(local ? v.submitted[perspective] : v.submitted[v.you]);
    if (!ui.game) ui.game = gameView.mount({ submit: (move) => act('game:move', ui.transport.kind !== 'online' ? { move, seat: ui.perspective } : { move }), reduced });
    ui.perspective = perspective;
    body.append(
      h(
        'div.wplayers',
        null,
        [0, 1].map((i) =>
          h(
            `div.wplayer.seat-${i}`,
            { 'data-turn': v.toMove.includes(i) && !v.submitted[i] ? 'yes' : 'no' },
            h('span.wmark', { 'aria-hidden': 'true' }, MARKS[i]),
            h('span.wname', null, nm[i]),
            h('span.wstate', null, playerState(v, i)),
          ),
        ),
      ),
      ui.game.el,
    );
    ui.game.render(v, { perspective, names: nm, local, canMove, mine: local ? null : v.mine, fresh: v.seq !== ui.lastSeq });
    if (v.status === 'over') body.append(renderOver(v, nm));
    else body.append(h('p.wactions', null, button(local ? 'Quit to menu' : 'Leave room', leave, 'quiet')));
  }
  body.append(h('p.wflash', { role: 'alert' }));
  ui.lastSeq = v.seq;
  const keepFocus = document.activeElement && root.contains(document.activeElement) ? document.activeElement.dataset.key : null;
  frame(statusLine(fields), body);
  if (keepFocus) root.querySelector(`[data-key="${keepFocus}"]`)?.focus();
}

function playerState(v, i) {
  const s = v.seats[i];
  if (!s) return 'open';
  if (!s.connected) return 'away';
  if (v.status === 'over') return v.rematch[i] ? 'wants a rematch' : '';
  if (v.status !== 'playing') return 'ready';
  if (!v.toMove.includes(i)) return '';
  if (rules.hidden) return v.submitted[i] ? 'locked in' : 'deciding';
  return 'to move';
}

function renderPass(v, seat, nm) {
  frame(
    statusLine(['same device', ...gameView.status(v, nm)]),
    h(
      'div.wbody.wpass',
      null,
      h('p.wpass-mark', { 'aria-hidden': 'true' }, MARKS[seat]),
      h('h2.wpass-title', null, `Pass to ${nm[seat]}`),
      h('p.wpass-note', null, `${nm[1 - seat]} has locked in. Their move stays hidden until both are in.`),
      button(`I'm ${nm[seat]}: continue`, () => {
        ui.passedTo = seat;
        render();
        root.querySelector('.wgame button:not(:disabled)')?.focus();
      }),
    ),
  );
  root.querySelector('.wpass .wbtn')?.focus();
}

function renderLobby(v, nm) {
  const link = `${location.origin}${roomPath(GAME, v.code)}`;
  const empty = v.seats.findIndex((s) => !s);
  const hasHouse = v.seats.some((s) => s && s.bot);
  const levels = rules.levels || [];
  const seatRow = (i) =>
    h(
      `div.wseat.seat-${i}`,
      null,
      h('span.wseat-label', null, `seat ${SEAT_LABELS[i]}`),
      h('span.wmark', { 'aria-hidden': 'true' }, MARKS[i]),
      h('span.wname', null, nm[i]),
      h('span.wstate', null, v.seats[i] ? (v.seats[i].connected ? 'here' : 'away') : 'waiting for a friend'),
    );
  const copy = button('Copy link', async (e) => {
    try {
      await navigator.clipboard.writeText(link);
      e.target.textContent = 'Copied';
      setTimeout(() => (e.target.textContent = 'Copy link'), 2000);
    } catch {
      flash('Copy the link from the box.');
    }
  });
  const linkBox = h('input.winput.wlink', { type: 'text', readonly: true, value: link, 'aria-label': 'Room link', onfocus: (e) => e.target.select() });
  return h(
    'div.wlobby',
    null,
    h('h2.wh2', null, `Room ${v.code}`),
    seatRow(0),
    seatRow(1),
    empty >= 0
      ? h(
          'div.wshare',
          null,
          h('p', null, 'Send this link to a friend. When they join, either of you can start.'),
          h('div.wshare-row', null, linkBox, copy),
          h(
            'p',
            null,
            rules.hidden
              ? button('Play the house', () => act('room:house', { level: levels[0]?.id }))
              : // Open games play the house in this browser (see the top of this file).
                button('Play the house instead', async () => {
                  await ui.transport.send('room:leave');
                  saveToken(v.code, null);
                  history.replaceState(null, '', `/play/${GAME}/`);
                  startLocal(levels[Math.min(1, levels.length - 1)].id);
                }),
          ),
        )
      : h(
          'p.wactions',
          null,
          button(v.series.wins[0] + v.series.wins[1] + v.series.draws ? 'Start the next match' : 'Start the match', () => act('room:start')),
          hasHouse ? button('Send the house away', () => act('room:unhouse'), 'quiet') : null,
        ),
    h('p.wactions', null, button('Leave room', leave, 'quiet')),
  );
}

function renderOver(v, nm) {
  const res = v.result;
  const local = ui.transport.kind !== 'online';
  let headline;
  if (res.winner === null) headline = 'A draw.';
  else headline = `${MARKS[res.winner]} ${nm[res.winner].replace(' (you)', '')} ${local || res.winner !== v.you ? 'wins' : 'win'}.`;
  if (!local && res.winner === v.you) headline = `${MARKS[res.winner]} You win.`;
  const askedAlready = !local && v.rematch[v.you];
  return h(
    'div.wover',
    { role: 'status' },
    h('h2.wh2', null, headline),
    h('p.wover-why', null, gameView.reason(v, nm)),
    h(
      'p.wactions',
      null,
      button(askedAlready ? 'Waiting for a rematch' : 'Rematch', () => act('game:rematch'), askedAlready ? 'quiet' : ''),
      local ? null : button('Back to lobby', () => act('room:lobby'), 'quiet'),
      button(local ? 'Quit to menu' : 'Leave room', leave, 'quiet'),
    ),
    h('p.wnote', null, 'A rematch swaps who leads.'),
  );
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
  history.replaceState(null, '', `/play/${GAME}/`);
  showHome();
}

boot();
