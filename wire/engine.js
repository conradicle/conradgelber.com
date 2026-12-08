/**
 * The Wire's room engine: one two-seat room, any game. Pure and synchronous,
 * so the same code runs inside the room Worker (online and house games) and
 * in the browser (same-device games). It never sends anything itself: the
 * caller asks it for each seat's view after a change and delivers it.
 *
 * A game supplies only a rules module (see wire/games/fronts.js):
 *
 *   id, title         'fronts', 'Five Fronts'
 *   hidden            true when both players move at once in secret
 *   levels            [{ id, name }] for the house player, easiest first
 *   variants          [{ id, name }] optional rule choices, the default first
 *   setup({ rng, first, variant })   -> state (first: the seat that leads)
 *   toMove(state)                    -> seats that must move now, [] when over
 *   check(state, seat, move)         -> { ok: true, move } | { ok: false, error }
 *   resolve(state, moves, rng)       -> next state (moves[seat] for each seat in toMove)
 *   result(state)                    -> null | { winner: 0 | 1 | null, reason }
 *   bot(state, seat, rng, memory, level) -> a legal move
 *   botLearn(memory, state, seat)    -> memory   (optional, after each resolve)
 *   view(state, seat, { started })   -> what that seat may see (optional; default all).
 *                                      started: that seat's round clock is running
 *   houseOnServer                    optional; default `hidden`. Where an online
 *                                    room's house moves: on the Worker, or in the page
 *
 * An optional round clock, for games with a time limit on a move (Word Hunt):
 *
 *   roundMs(state, seat)  -> ms that seat has for the move it must make now, 0 for none
 *   timeout(state, seat)  -> the move made for a seat whose time ran out
 *
 * A timed seat starts its own clock (startClock) when it is ready to play, so
 * an async game can wait overnight. The room stamps the start time, refuses
 * the move after the limit plus CLOCK_GRACE_MS, and when that passes with no
 * move, makes the timeout move for the seat (tick, run by the alarm).
 *
 * Moves wait in `pending` until every seat that must move has moved, then
 * resolve together. A view never contains another seat's pending move, only
 * whether it is in.
 */

/** A week: a game can sit overnight, or over a weekend, and pick up from its link. */
export const IDLE_MS = 7 * 24 * 60 * 60_000;
/** A timed move may arrive this long after the clock runs out (the trip over the network). */
export const CLOCK_GRACE_MS = 3_000;
/** A code claimed by the Worker must be created within this long. */
export const CLAIM_MS = 60_000;
export const SEAT_LABELS = ['A', 'B'];

export function emptyRoom(code, game) {
  return {
    v: 1,
    code,
    game,
    claimed: false,
    claimedAt: 0,
    touchedAt: 0,
    seats: [null, null],
    status: 'lobby', // lobby | playing | over
    first: 0,
    series: { wins: [0, 0], draws: 0 },
    match: null,
    pending: [null, null],
    result: null,
    rematch: [false, false],
    memory: [null, null],
    clocks: [null, null],
    variant: null,
    seq: 0,
  };
}

function randomId(rng) {
  let s = '';
  for (let i = 0; i < 4; i++) s += Math.floor(rng() * 0x100000000).toString(36).padStart(7, '0');
  return s;
}

export class RoomEngine {
  /**
   * @param snap  a snapshot from emptyRoom() or snapshot()
   * @param deps  { rules, rng: () => [0, 1), now: () => ms, autoBot? }
   *               autoBot false: the caller moves for the house itself
   *               (the browser does, so it can pause before each move).
   */
  constructor(snap, deps) {
    this.r = snap;
    this.rules = deps.rules;
    this.rng = deps.rng;
    this.now = deps.now;
    this.autoBot = deps.autoBot !== false;
    // Rooms saved before the round clock existed.
    if (!this.r.clocks) this.r.clocks = [null, null];
  }

  snapshot() {
    return this.r;
  }

  touch() {
    this.r.touchedAt = this.now();
  }

  /** No people left: the room can be deleted. */
  isEmpty() {
    return !this.r.seats.some((s) => s && !s.bot) && !(this.r.claimed && this.r.claimedAt + CLAIM_MS > this.now());
  }

  nextAlarm() {
    if (this.isEmpty()) return null;
    if (!this.r.seats.some((s) => s && !s.bot)) return this.r.claimedAt + CLAIM_MS;
    const idle = this.r.touchedAt + IDLE_MS;
    const clock = this.clockDue();
    return clock === null ? idle : Math.min(idle, clock);
  }

  /** The alarm went off: time out any clock that ran out, close the room if it has been idle. True if the match changed. */
  alarm() {
    const changed = this.tick();
    if (this.r.touchedAt + IDLE_MS <= this.now()) {
      this.r.seats = [null, null];
      this.r.claimed = false;
    }
    return changed;
  }

  seatOf(id) {
    return id ? this.r.seats.findIndex((s) => s && s.id === id) : -1;
  }

  /** Reserve a fresh code (Worker only). */
  claim() {
    if (this.r.claimed || this.r.seats.some(Boolean)) return false;
    this.r.claimed = true;
    this.r.claimedAt = this.now();
    this.touch();
    return true;
  }

  /**
   * token: this device's proof of the seat. key: a shorter one carried in the
   * links the other player sends ("Send your move"), so the seat opens from
   * that link on any device.
   */
  newSeat(name, extra = {}) {
    return { id: randomId(this.rng), token: randomId(this.rng), key: randomId(this.rng).slice(0, 12), name, bot: false, connected: false, ...extra };
  }

  // ─── Seats ────────────────────────────────────────────────────────────

  /** A rule choice the game offers (Salvo), or null for the default. */
  cleanVariant(id) {
    const list = this.rules.variants || [];
    return list.some((v) => v.id === id) ? id : null;
  }

  create(name, variant = null) {
    if (this.r.seats.some(Boolean)) return 'That room is already open.';
    this.r.variant = this.cleanVariant(variant);
    const seat = this.newSeat(name);
    this.r.seats[0] = seat;
    this.r.claimed = false;
    this.touch();
    return { seat, index: 0 };
  }

  join(name) {
    const i = this.r.seats.findIndex((s) => !s);
    if (!this.r.seats[0] && !this.r.seats[1]) return 'This room has closed.';
    if (i < 0) return this.r.seats.some((s) => s.bot) ? 'This room is playing the house.' : 'Both seats are taken.';
    const seat = this.newSeat(name);
    this.r.seats[i] = seat;
    this.touch();
    this.r.seq++;
    return { seat, index: i };
  }

  /** onlyIfAway: refuse while the seat is connected elsewhere (another tab of the same browser). */
  resume(token, onlyIfAway = false) {
    const seat = typeof token === 'string' ? this.r.seats.find((s) => s && !s.bot && s.token === token) : null;
    if (!seat) return this.r.seats.some(Boolean) ? 'Your seat in this room is gone.' : 'This room has closed.';
    if (onlyIfAway && seat.connected) return 'in use';
    return { seat, index: this.r.seats.indexOf(seat) };
  }

  /** A seat by the key in a link the other player sent. Works while another device holds the seat too. */
  resumeByKey(key) {
    const seat = typeof key === 'string' && key.length >= 8 ? this.r.seats.find((s) => s && !s.bot && !s.local && s.key === key) : null;
    if (!seat) return this.r.seats.some(Boolean) ? 'That link is for a seat that is no longer here.' : 'This room has closed.';
    return { seat, index: this.r.seats.indexOf(seat) };
  }

  /** Same device: both seats at one screen. `house` makes seat 1 the house at that level. */
  createLocal(names, house = null, variant = null) {
    this.r.variant = this.cleanVariant(variant);
    this.r.seats = names.map((n) => this.newSeat(n, { local: true, connected: true }));
    if (house) Object.assign(this.r.seats[1], { bot: true, level: house, name: 'The house' });
    this.touch();
    return this.start(this.r.seats[0].id);
  }

  connected(id, on) {
    const i = this.seatOf(id);
    if (i < 0) return;
    this.r.seats[i].connected = on;
    this.r.seq++;
  }

  addHouse(id, level) {
    const i = this.seatOf(id);
    if (i < 0) return 'Not in this room.';
    if (this.r.status === 'playing') return 'Finish the match first.';
    const empty = this.r.seats.findIndex((s) => !s);
    if (empty < 0) return 'Both seats are taken.';
    const levels = this.rules.levels || [{ id: 'standard', name: 'Standard' }];
    const lv = levels.find((l) => l.id === level) || levels[Math.min(1, levels.length - 1)];
    this.r.seats[empty] = { id: randomId(this.rng), token: null, name: 'The house', bot: true, level: lv.id, connected: true };
    this.r.memory[empty] = null;
    this.touch();
    return this.start(id);
  }

  removeHouse(id) {
    if (this.seatOf(id) < 0) return 'Not in this room.';
    if (this.r.status === 'playing') return 'Finish the match first.';
    const i = this.r.seats.findIndex((s) => s && s.bot);
    if (i < 0) return 'The house is not seated.';
    this.r.seats[i] = null;
    this.resetSeries();
    this.touch();
    return null;
  }

  leave(id) {
    const i = this.seatOf(id);
    if (i < 0) return;
    this.r.seats[i] = null;
    // A new opponent starts a new series; the house leaves with its host.
    if (!this.r.seats.some((s) => s && !s.bot)) this.r.seats = [null, null];
    this.resetSeries();
    this.touch();
  }

  resetSeries() {
    this.r.status = 'lobby';
    this.r.match = null;
    this.r.pending = [null, null];
    this.r.result = null;
    this.r.rematch = [false, false];
    this.r.series = { wins: [0, 0], draws: 0 };
    this.r.first = 0;
    this.r.memory = [null, null];
    this.r.clocks = [null, null];
    this.r.seq++;
  }

  /** Before a match, either player can change the rule choice. */
  setVariant(id, variant) {
    if (this.seatOf(id) < 0) return 'Not in this room.';
    if (this.r.status === 'playing') return 'Finish the match first.';
    if (!(this.rules.variants || []).length) return 'This game has one set of rules.';
    this.r.variant = this.cleanVariant(variant);
    this.touch();
    this.r.seq++;
    return null;
  }

  // ─── The match ────────────────────────────────────────────────────────

  start(id) {
    if (this.seatOf(id) < 0) return 'Not in this room.';
    if (this.r.status === 'playing') return 'The match has already started.';
    if (!this.r.seats[0] || !this.r.seats[1]) return 'Waiting for a second player.';
    this.r.match = this.rules.setup({ rng: this.rng, first: this.r.first, variant: this.r.variant || this.rules.variants?.[0]?.id || null });
    this.r.status = 'playing';
    this.r.pending = [null, null];
    this.r.clocks = [null, null];
    this.r.result = null;
    this.r.rematch = [false, false];
    this.touch();
    this.advance();
    return null;
  }

  move(id, raw) {
    const i = this.seatOf(id);
    if (i < 0) return 'Not in this room.';
    return this.moveAs(i, raw);
  }

  /** Same device: the screen moves for whichever seat is up. */
  moveAs(i, raw) {
    if (this.r.status !== 'playing') return 'No match is running.';
    if (!this.rules.toMove(this.r.match).includes(i)) return 'It is not your move.';
    if (this.r.pending[i] !== null) return 'Your move is already in.';
    // The house has no clock: it moves when it is asked to.
    const ms = this.r.seats[i]?.bot ? 0 : this.clockMs(i);
    if (ms) {
      const t0 = this.r.clocks[i];
      if (t0 === null) return 'Start the clock first.';
      if (this.now() > t0 + ms + CLOCK_GRACE_MS) return 'Time is up.';
    }
    const c = this.rules.check(this.r.match, i, raw);
    if (!c.ok) return c.error;
    this.r.pending[i] = c.move;
    this.touch();
    this.advance();
    return null;
  }

  /** House moves, then resolve whenever every seat that must move has. */
  advance() {
    for (let guard = 0; guard < 500 && this.r.status === 'playing'; guard++) {
      const need = this.rules.toMove(this.r.match);
      for (const i of need) {
        const s = this.r.seats[i];
        if (s && s.bot && this.autoBot && this.r.pending[i] === null) {
          this.r.pending[i] = this.rules.bot(this.r.match, i, this.rng, this.r.memory[i], s.level);
        }
      }
      if (!need.every((i) => this.r.pending[i] !== null)) break;
      const moves = [null, null];
      for (const i of need) moves[i] = this.r.pending[i];
      this.r.match = this.rules.resolve(this.r.match, moves, this.rng);
      this.r.pending = [null, null];
      this.r.clocks = [null, null];
      if (this.rules.botLearn) {
        this.r.seats.forEach((s, i) => {
          if (s && s.bot) this.r.memory[i] = this.rules.botLearn(this.r.memory[i], this.r.match, i);
        });
      }
      const result = this.rules.result(this.r.match);
      if (result) {
        this.r.status = 'over';
        this.r.result = result;
        if (result.winner === null) this.r.series.draws++;
        else this.r.series.wins[result.winner]++;
        this.r.rematch = this.r.seats.map((s) => !!(s && s.bot));
      }
    }
    this.r.seq++;
  }

  // ─── The round clock ──────────────────────────────────────────────────

  /** How long seat i has for the move it must make now; 0 when it is untimed. */
  clockMs(i) {
    const f = this.rules.roundMs;
    if (!f || this.r.status !== 'playing' || !this.rules.toMove(this.r.match).includes(i)) return 0;
    return f(this.r.match, i) || 0;
  }

  startClock(id) {
    const i = this.seatOf(id);
    if (i < 0) return 'Not in this room.';
    return this.startClockAs(i);
  }

  /** The seat is ready: its time starts now. Asking again changes nothing. */
  startClockAs(i) {
    if (this.r.status !== 'playing') return 'No match is running.';
    if (!this.rules.toMove(this.r.match).includes(i)) return 'It is not your move.';
    if (this.r.pending[i] !== null) return 'Your move is already in.';
    if (!this.clockMs(i)) return 'This move has no clock.';
    if (this.r.clocks[i] === null) {
      this.r.clocks[i] = this.now();
      this.touch();
      this.r.seq++;
    }
    return null;
  }

  /** When the next running clock runs out (with its grace), or null. */
  clockDue() {
    let due = null;
    for (let i = 0; i < 2; i++) {
      const ms = this.clockMs(i);
      const t0 = this.r.clocks[i];
      if (!ms || t0 === null || this.r.pending[i] !== null) continue;
      const t = t0 + ms + CLOCK_GRACE_MS + 1;
      if (due === null || t < due) due = t;
    }
    return due;
  }

  /** Make the timeout move for every seat whose clock has run out. True if any did. */
  tick() {
    if (this.r.status !== 'playing') return false;
    let changed = false;
    for (let i = 0; i < 2; i++) {
      const ms = this.clockMs(i);
      const t0 = this.r.clocks[i];
      if (ms && t0 !== null && this.r.pending[i] === null && this.now() > t0 + ms + CLOCK_GRACE_MS) {
        this.r.pending[i] = this.rules.timeout(this.r.match, i);
        changed = true;
      }
    }
    if (changed) {
      this.touch();
      this.advance();
    }
    return changed;
  }

  /** Both players ask (the house always agrees); the other seat leads next. */
  rematch(id) {
    const i = this.seatOf(id);
    if (i < 0) return 'Not in this room.';
    return this.rematchAs(i);
  }

  rematchAs(i) {
    if (this.r.status !== 'over') return 'The match is not over.';
    this.r.rematch[i] = true;
    this.r.seq++;
    if (this.r.seats.every((s, k) => s && (s.local || this.r.rematch[k]))) {
      this.r.first = 1 - this.r.first;
      this.r.status = 'lobby';
      return this.start(this.r.seats[i].id);
    }
    return null;
  }

  /** After a match: back to the lobby, keeping seats and the series. */
  toLobby(id) {
    if (this.seatOf(id) < 0) return 'Not in this room.';
    if (this.r.status !== 'over') return 'Finish the match first.';
    this.r.status = 'lobby';
    this.r.rematch = [false, false];
    this.r.seq++;
    return null;
  }

  // ─── Views ────────────────────────────────────────────────────────────

  /** What seat `you` (or -1 for nobody) may see. Never another seat's pending move. */
  view(you) {
    const r = this.r;
    const playing = r.status === 'playing';
    const toMove = playing ? this.rules.toMove(r.match) : [];
    const now = this.now();
    const clock = this.rules.roundMs
      ? [0, 1].map((i) => {
          const ms = this.clockMs(i);
          if (!ms) return null;
          const t0 = r.clocks[i];
          return { ms, left: t0 === null ? null : t0 + ms - now };
        })
      : null;
    const other = you >= 0 ? r.seats[1 - you] : null;
    return {
      code: r.code,
      game: r.game,
      you,
      status: r.status,
      seats: r.seats.map((s) => s && { name: s.name, bot: s.bot, level: s.level || null, local: !!s.local, connected: s.bot || s.connected }),
      first: r.first,
      variant: r.variant || this.rules.variants?.[0]?.id || null,
      series: r.series,
      match: r.match ? (this.rules.view ? this.rules.view(r.match, you, { started: you >= 0 && r.clocks[you] !== null }) : r.match) : null,
      toMove,
      clock,
      // The other player's key, for the link in "Send your move".
      shareKey: other && !other.bot && !other.local ? other.key || null : null,
      submitted: r.pending.map((p) => p !== null),
      mine: you >= 0 ? r.pending[you] : null,
      result: r.result,
      rematch: r.rematch,
      seq: r.seq,
    };
  }
}
