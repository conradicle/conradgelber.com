/**
 * Word Hunt in the browser: a brass-rimmed enamel tray of sixteen ivory
 * letter tiles. Drag across touching tiles to spell a word (or type it);
 * letting go scores it. Each player starts their own 80-second clock, so a
 * game can wait for the other player overnight. When both lists are in they
 * open side by side, with the best words nobody found.
 * The trace runs under the letters and follows the finger; a found word
 * floats up with its score; the two lists arrive a word at a time.
 * Game rules live in hunt.js; this file only draws.
 */
import { h, s, vars, piece } from '../dom.js';
import { SIZE, ROUND_MS, useDictionary, hasDictionary, isWord, findPath, wordFromPath, tileText, adjacent, points, listWords, listPoints, solve } from './hunt.js';

const plain = (n) => n.replace(' (you)', '');
const fmt = (ms) => {
  const t = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};
const nice = (n) => n.toLocaleString('en-US');
const store = {
  get: (k) => {
    try {
      return JSON.parse(sessionStorage.getItem(k) || 'null');
    } catch {
      return null;
    }
  },
  set: (k, v) => {
    try {
      if (v === null) sessionStorage.removeItem(k);
      else sessionStorage.setItem(k, JSON.stringify(v));
    } catch {}
  },
};

/** Tile centers in a 0..100 box, for the trace line. */
const center = (i) => [((i % SIZE) + 0.5) * (100 / SIZE), (Math.floor(i / SIZE) + 0.5) * (100 / SIZE)];

/**
 * A letter tile in layers, bottom to top: the ivory body, the ring it takes
 * while traced, the brass tint of a word that counts, and the letter. The
 * trace line is drawn between the tints and the letters, so it never covers
 * a letter. ch null is a blank tile.
 */
function tile(ch, i) {
  const face = ch === null ? '' : ch === 'q' ? 'Qu' : ch.toUpperCase();
  return h('div.htile', { 'data-i': i }, h('span.htile-body'), h('span.htile-ring'), h('span.htile-tint'), h('span.htile-face', null, face));
}

/** Count a number up in an element, easing out; lands on the exact figure. */
function countUp(el, from, to, ms, delay = 0) {
  const start = performance.now() + delay;
  let raf = 0;
  const done = setTimeout(() => {
    cancelAnimationFrame(raf);
    el.textContent = nice(to);
  }, delay + ms + 120);
  const step = (now) => {
    const p = Math.min(1, Math.max(0, (now - start) / ms));
    el.textContent = nice(Math.round(from + (to - from) * (1 - (1 - p) ** 3)));
    if (p < 1) raf = requestAnimationFrame(step);
    else clearTimeout(done);
  };
  raf = requestAnimationFrame(step);
  return () => {
    cancelAnimationFrame(raf);
    clearTimeout(done);
  };
}

export default {
  pieces: 'brass',
  sealLabel: 'WORDS',
  intro: 'Same sixteen letters, 80 seconds each. Drag across touching tiles to spell words; longer words score far more. Lists stay hidden until both are in.',
  modes: {
    local: 'Two players, one phone. Each gets 80 seconds on the same letters.',
    house: 'Race the computer on the same letters.',
  },

  async load() {
    if (hasDictionary()) return;
    const res = await fetch('/wire/words.txt');
    if (res.ok) useDictionary(await res.text());
  },

  rules() {
    return h(
      'ul',
      null,
      h('li', null, 'Both players get the same grid of sixteen letters. Your 80 seconds start when you tap Start, so you can play whenever suits you.'),
      h('li', null, 'Drag across tiles that touch (sideways, up and down, or diagonally) to spell a word, then let go. Each tile can be used once per word. On a keyboard you can type words instead.'),
      h('li', null, 'Words need at least three letters. Qu sits on one tile and counts as two letters.'),
      h('li', null, 'Scores: 3 letters 100, 4 letters 400, 5 letters 800, 6 letters 1,400, 7 letters 1,800, 8 letters 2,200, then 400 more for each extra letter.'),
      h('li', null, 'When time runs out your words are sealed. Both lists open together once the other player has played. More points wins.'),
    );
  },

  score(v) {
    const m = v.match;
    const done = m && m.done;
    return { points: done ? [listPoints(m.lists[0]), listPoints(m.lists[1])] : null, pips: v.series.wins, pipMax: 4, pipLabel: 'matches won', label: done ? 'Final' : '80 seconds each' };
  },

  playerState(v, i) {
    if (v.status !== 'playing' || !v.match) return undefined;
    if (v.submitted[i]) return 'Words in';
    if (v.seats[i]?.bot) return 'Hunting';
    return v.clock?.[i]?.left != null ? 'Hunting' : 'Not started';
  },

  passText(v, seat, nm) {
    return { eyebrow: `${plain(nm[1 - seat])} has sealed their words`, note: 'Your 80 seconds start when you tap Start on the next screen.' };
  },

  /** The result waits for the two lists to come in. */
  settle() {
    return 900;
  },

  reason(v) {
    const m = v.match;
    const a = listPoints(m.lists[0]);
    const b = listPoints(m.lists[1]);
    return v.result.winner === null ? `${nice(a)} points each.` : `${nice(Math.max(a, b))} points to ${nice(Math.min(a, b))}.`;
  },

  mount(ctx) {
    const el = h('div.hunt');
    let current = null;
    let phase = '';
    let key = '';
    let found = [];
    let deadline = 0;
    let ticker = null;
    let ended = false;
    // Play-phase nodes, kept between renders so a status change never breaks a trace.
    let play = null;
    // The screen last drawn, so an entrance plays once and not on every update.
    let drawn = '';
    let revealed = '';
    let revealAt = 0;
    const firstTime = (what) => {
      const is = drawn !== what && !ctx.reduced.matches;
      drawn = what;
      return is;
    };

    const stopTicker = () => {
      clearInterval(ticker);
      ticker = null;
    };

    function seatOf(info) {
      return info.perspective >= 0 ? info.perspective : 0;
    }

    function render(v, info) {
      current = { v, info };
      const m = v.match;
      const me = seatOf(info);
      const roomKey = `wire:hunt:found:${v.code || 'local'}:${me}:${m.grid || ''}`;
      const submitted = v.submitted[me];
      const started = v.clock?.[me]?.left != null;
      let next;
      if (v.status === 'over' || m.done) next = 'reveal';
      else if (submitted) next = 'sealed';
      else if (!started || !m.grid) next = 'ready';
      else next = 'play';

      if (next === 'play') {
        const left = v.clock[me].left;
        const due = Date.now() + left;
        if (roomKey !== key || Math.abs(due - deadline) > 1500) deadline = due;
        if (roomKey !== key || phase !== 'play') {
          key = roomKey;
          found = store.get(key) || [];
          ended = false;
          phase = 'play';
          drawn = `play:${key}`;
          buildPlay(v, info);
        }
        return;
      }
      if (play) teardownPlay();
      phase = next;
      key = roomKey;
      if (next === 'ready') drawReady(v, info);
      else if (next === 'sealed') drawSealed(v, info);
      else drawReveal(v, info);
    }

    // ─── Before the clock ───────────────────────────────────────────────
    function drawReady(v, info) {
      const me = seatOf(info);
      const other = 1 - me;
      const theirs = v.submitted[other] ? `${plain(info.names[other])} has played. ` : '';
      el.replaceChildren(
        h(
          'div.hready',
          null,
          tray(null),
          h(
            `div.hready-card${firstTime(`ready:${key}`) ? '.is-fresh' : ''}`,
            null,
            h('p.hready-eyebrow', null, info.local && !info.names[1].startsWith('The house') ? `${plain(info.names[me])}’s turn` : 'Ready when you are'),
            h('p.hready-note', null, `${theirs}You get 80 seconds on the same letters. The clock starts when you tap Start.`),
            hasDictionary()
              ? h('button.wbtn.hstart', { type: 'button', onclick: () => ctx.startClock() }, 'Start')
              : h('p.hready-note', null, 'The word list did not load. Refresh the page to try again.'),
          ),
        ),
      );
      el.querySelector('.hstart')?.focus();
    }

    // ─── Playing ────────────────────────────────────────────────────────
    function buildPlay(v, info) {
      const grid = v.match.grid;
      const time = h('span.htime', { role: 'timer', 'aria-live': 'off' }, fmt(deadline - Date.now()));
      const bar = h('span.hbar-fill');
      const total = h('span.htotal', null, '0');
      const count = h('span.hcount', null, '0 words');
      const word = h('span.hword-text', null, ' ');
      const verdict = h('span.hword-verdict', { 'aria-live': 'polite' }, '');
      const wordLine = h('div.hword', null, word, verdict);
      const list = h('ul.hfound', { 'aria-label': 'Words you found' });
      const tiles = [];
      const line = s('polyline', { class: 'htrace', points: '' });
      // A copy of the trace that fades out when the finger lifts.
      const ghost = s('polyline', { class: 'htrace htrace-ghost', points: '' });
      const tileNodes = [...grid].map((ch, i) => {
        const t = tile(ch, i);
        // The tiles arrive along the diagonals, quickly: the clock is running.
        vars(t, { k: (i % SIZE) + Math.floor(i / SIZE) });
        tiles.push(t);
        return t;
      });
      const board = h(
        `div.hgrid${ctx.reduced.matches ? '' : '.is-deal'}`,
        { role: 'application', 'aria-label': `Letter grid: ${[...grid].map((c) => tileText(c).toUpperCase()).join(' ')}` },
        tileNodes,
        s('svg', { class: 'hlines', viewBox: '0 0 100 100', 'aria-hidden': 'true' }, ghost, line),
      );
      setTimeout(() => board.classList.remove('is-deal'), 600);
      const typed = h('input.htype', { type: 'text', inputmode: 'text', autocomplete: 'off', autocapitalize: 'none', spellcheck: 'false', enterkeyhint: 'enter', 'aria-label': 'Type a word and press Enter', placeholder: 'Type a word' });
      const finish = h('button.wbtn.quiet.hfinish', { type: 'button', onclick: () => end() }, 'I’m done');

      let path = [];
      let tracing = false;
      // Where the finger is in the grid's 0..100 box: the trace runs on to it.
      let tail = null;
      let shownTotal = 0;
      let stopCount = null;

      const refreshTotals = (added = false) => {
        const sum = found.reduce((t, w) => t + points(w), 0);
        stopCount?.();
        if (added && !ctx.reduced.matches) stopCount = countUp(total, shownTotal, sum, 320);
        else total.textContent = nice(sum);
        shownTotal = sum;
        count.textContent = `${found.length} ${found.length === 1 ? 'word' : 'words'}`;
        list.replaceChildren(...found.slice().reverse().map((w, k) => h(`li${added && k === 0 ? '.is-new' : ''}`, null, w.toUpperCase(), h('span', null, ` ${points(w)}`))));
      };

      const drawLine = () => {
        const pts = path.map((i) => center(i).join(','));
        if (tail && pts.length) pts.push(tail.map((n) => n.toFixed(1)).join(','));
        line.setAttribute('points', pts.join(' '));
      };

      /** The word leaves upward with its score. */
      const float = (w) => {
        const f = h('span.hfloat', { 'aria-hidden': 'true' }, h('span.hword-text', null, w.toUpperCase()), h('span.hword-verdict', null, `+${points(w)}`));
        wordLine.querySelectorAll('.hfloat').forEach((old) => old.remove());
        wordLine.append(f);
        f.addEventListener('animationend', () => f.remove());
      };

      const judge = (w) => (w.length < 3 ? '' : !isWord(w) ? 'no' : found.includes(w) ? 'dup' : 'new');

      const showPath = () => {
        const w = wordFromPath(grid, path);
        const j = judge(w);
        tiles.forEach((t, i) => {
          t.classList.toggle('is-on', path.includes(i));
          t.classList.toggle('is-good', j === 'new' && path.includes(i));
          t.classList.toggle('is-dup', j === 'dup' && path.includes(i));
        });
        drawLine();
        word.textContent = w ? w.toUpperCase() : ' ';
        verdict.textContent = j === 'new' ? `+${points(w)}` : j === 'dup' ? 'Found already' : '';
        wordLine.className = `hword${j ? ` is-${j}` : ''}`;
      };

      const score = (w) => {
        const j = judge(w);
        if (j === 'new') {
          found.push(w);
          store.set(key, found);
          refreshTotals(true);
          verdict.textContent = `+${points(w)}`;
          if (ctx.reduced.matches) wordLine.className = 'hword is-new';
          else {
            // The line goes quiet (its words stay for screen readers) while a copy floats away.
            wordLine.className = 'hword is-new is-scored';
            float(w);
          }
        } else if (j === 'dup') {
          wordLine.className = 'hword is-dup is-shake';
          verdict.textContent = 'Found already';
        } else if (w.length >= 3) {
          wordLine.className = 'hword is-no is-shake';
          verdict.textContent = 'Not in the word list';
        }
        // Restart the little animation each time.
        void wordLine.offsetWidth;
      };

      /** The tile under a point, only near its middle so diagonals are easy. */
      const tileAt = (x, y) => {
        const r = board.getBoundingClientRect();
        const cw = r.width / SIZE;
        const ch = r.height / SIZE;
        const c = Math.floor((x - r.left) / cw);
        const rr = Math.floor((y - r.top) / ch);
        if (c < 0 || c >= SIZE || rr < 0 || rr >= SIZE) return -1;
        const dx = x - (r.left + (c + 0.5) * cw);
        const dy = y - (r.top + (rr + 0.5) * ch);
        return Math.hypot(dx / cw, dy / ch) <= 0.42 ? rr * SIZE + c : -1;
      };

      const extend = (i) => {
        if (i < 0) return;
        const last = path[path.length - 1];
        if (i === last) return;
        if (path.length >= 2 && i === path[path.length - 2]) path.pop();
        else if (!path.includes(i) && (last === undefined || adjacent(last, i))) path.push(i);
        else return;
        showPath();
      };

      board.addEventListener('pointerdown', (e) => {
        if (ended) return;
        e.preventDefault();
        try {
          board.setPointerCapture(e.pointerId);
        } catch {}
        tracing = true;
        path = [];
        tail = null;
        lastPt = [e.clientX, e.clientY];
        extend(tileAt(e.clientX, e.clientY));
      });
      // A quick swipe can jump past a tile between two pointer events: walk the gap in small steps.
      let lastPt = null;
      board.addEventListener('pointermove', (e) => {
        if (!tracing) return;
        const to = [e.clientX, e.clientY];
        const from = lastPt || to;
        const step = board.getBoundingClientRect().width / SIZE / 5;
        const n = Math.max(1, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / step));
        for (let k = 1; k <= n; k++) extend(tileAt(from[0] + ((to[0] - from[0]) * k) / n, from[1] + ((to[1] - from[1]) * k) / n));
        lastPt = to;
        // The line runs on from the last tile to the finger.
        const r = board.getBoundingClientRect();
        tail = [Math.max(0, Math.min(100, ((to[0] - r.left) / r.width) * 100)), Math.max(0, Math.min(100, ((to[1] - r.top) / r.height) * 100))];
        drawLine();
      });
      const release = () => {
        if (!tracing) return;
        tracing = false;
        tail = null;
        const w = wordFromPath(grid, path);
        // The trace fades out where it lay.
        if (path.length > 1 && !ctx.reduced.matches) {
          ghost.setAttribute('points', path.map((i) => center(i).join(',')).join(' '));
          ghost.classList.remove('is-gone');
          void ghost.getBoundingClientRect();
          ghost.classList.add('is-gone');
        }
        path = [];
        tiles.forEach((t) => t.classList.remove('is-on', 'is-good', 'is-dup'));
        line.setAttribute('points', '');
        word.textContent = w ? w.toUpperCase() : ' ';
        if (!ended) score(w);
      };
      for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) board.addEventListener(type, release);

      typed.addEventListener('input', () => {
        const w = typed.value.toLowerCase().replace(/[^a-z]/g, '');
        const p = w.length ? findPath(grid, w) : null;
        path = p || [];
        showPath();
        if (!p && w) {
          word.textContent = w.toUpperCase();
          verdict.textContent = 'Not on the grid';
          wordLine.className = 'hword is-no';
        }
      });
      typed.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        const w = typed.value.toLowerCase().replace(/[^a-z]/g, '');
        typed.value = '';
        path = [];
        tiles.forEach((t) => t.classList.remove('is-on', 'is-good', 'is-dup'));
        line.setAttribute('points', '');
        word.textContent = w ? w.toUpperCase() : ' ';
        if (ended) return;
        if (w && !findPath(grid, w)) {
          wordLine.className = 'hword is-no is-shake';
          verdict.textContent = 'Not on the grid';
          void wordLine.offsetWidth;
        } else score(w);
      });

      const tick = () => {
        const left = deadline - Date.now();
        time.textContent = fmt(left);
        vars(bar, { left: Math.max(0, Math.min(1, left / ROUND_MS)).toFixed(4) });
        el.querySelector('.hclock')?.classList.toggle('is-low', left <= 10000);
        if (left <= 0) end();
      };

      const end = () => {
        if (ended) return;
        ended = true;
        stopTicker();
        tracing = false;
        el.classList.add('is-ended');
        time.textContent = '0:00';
        ctx.submit(found.join(' '));
      };

      play = { tick };
      refreshTotals();
      el.replaceChildren(
        h(
          'div.hplay',
          null,
          h('div.hclock', null, h('span.hbar', { 'aria-hidden': 'true' }, bar), time, h('span.hstat', null, total, h('span.hstat-label', null, ' points · '), count)),
          wordLine,
          tray(board),
          h('div.hunder', null, typed, finish),
          list,
        ),
      );
      tick();
      stopTicker();
      ticker = setInterval(tick, 200);
    }

    function teardownPlay() {
      stopTicker();
      play = null;
      el.classList.remove('is-ended');
    }

    // ─── Sealed, waiting for the other list ────────────────────────────
    function drawSealed(v, info) {
      const me = seatOf(info);
      const other = 1 - me;
      const mine = info.mine ?? found.join(' ');
      const words = listWords(mine);
      el.replaceChildren(
        h(
          `div.hsealed${firstTime(`sealed:${key}`) ? '.is-fresh' : ''}`,
          null,
          h('p.hsealed-title', null, piece(me, 'wicon'), `Your words are in: ${words.length} ${words.length === 1 ? 'word' : 'words'}, ${nice(listPoints(mine))} points.`),
          h('p.hsealed-note', null, v.seats[other]?.bot ? 'Opening both lists…' : `Both lists open once ${plain(info.names[other])} has played their 80 seconds.`),
          words.length ? h('ul.hfound.is-sealed', null, words.map((w) => h('li', null, w.toUpperCase(), h('span', null, ` ${points(w)}`)))) : null,
        ),
      );
    }

    // ─── Both lists ─────────────────────────────────────────────────────
    function drawReveal(v, info) {
      const m = v.match;
      if (!m.done) {
        el.replaceChildren();
        return;
      }
      store.set(key, null);
      const lists = m.lists.map(listWords);
      const both = new Set(lists[0].filter((w) => lists[1].includes(w)));
      const me = seatOf(info);
      const order = info.local ? [0, 1] : [me, 1 - me];
      // The lists arrive once; a redraw while they do carries on from where they were.
      const now = performance.now();
      const first = revealed !== key;
      if (first) {
        revealed = key;
        revealAt = now;
      }
      const skip = Math.round(now - revealAt);
      const fresh = !ctx.reduced.matches && skip < 1800;
      const tiles = [...m.grid].map((ch, i) => tile(ch, i));
      const line = s('polyline', { class: 'htrace', points: '' });
      const board = h('div.hgrid.is-small', { 'aria-hidden': 'true' }, tiles, s('svg', { class: 'hlines', viewBox: '0 0 100 100' }, line));
      const showWord = (w) => {
        const p = (w && findPath(m.grid, w)) || [];
        tiles.forEach((t, i) => t.classList.toggle('is-on', p.includes(i)));
        line.setAttribute('points', p.map((i) => center(i).join(',')).join(' '));
      };
      // Each word arrives a beat after the one above it; a long list catches up at the end.
      const wordItem = (w, cls = '', k = 0) =>
        vars(
          h(
            `li${cls}`,
            null,
            h('button.hword-btn', { type: 'button', onmouseenter: () => showWord(w), onfocus: () => showWord(w), onclick: () => showWord(w), 'aria-label': `${w}, ${points(w)} points${both.has(w) ? ', found by both' : ''}` }, h('span', null, w.toUpperCase()), h('span.hpts', null, String(points(w)))),
          ),
          { k: Math.min(k, 14) },
        );
      const column = (seat) => {
        const sum = listPoints(m.lists[seat]);
        const pts = h('span.hcol-pts', null, nice(fresh && first ? 0 : sum));
        if (fresh && first) countUp(pts, 0, sum, 600, 250);
        return h(
          'div.hcol',
          null,
          h('p.hcol-head', null, piece(seat, 'wicon'), h('span.hcol-name', null, plain(info.names[seat])), pts),
          lists[seat].length ? h('ul.hlist', null, lists[seat].map((w, k) => wordItem(w, both.has(w) ? '.is-both' : '', k))) : h('p.hcol-empty', null, 'No words'),
        );
      };
      const missed = solve(m.grid).filter((w) => !lists[0].includes(w) && !lists[1].includes(w)).slice(0, 6);
      el.replaceChildren(
        vars(
          h(
            `div.hreveal${fresh ? '.is-fresh' : ''}`,
            null,
          h('div.hreveal-board', null, tray(board), h('p.hreveal-hint', null, 'Point at a word to see where it was.')),
          h('div.hcols', null, column(order[0]), column(order[1])),
          both.size ? h('p.hreveal-hint', null, 'Faded words were found by both players.') : null,
          missed.length ? h('div.hmissed', null, h('p.hcol-head', null, 'Best words nobody found'), h('ul.hlist.is-missed', null, missed.map((w, k) => wordItem(w, '', k)))) : null,
          ),
          { skip: `${skip}ms` },
        ),
      );
    }

    function tray(inner) {
      return h('div.hframe', null, inner || h('div.hgrid.is-blank', { 'aria-hidden': 'true' }, Array.from({ length: SIZE * SIZE }, (_, i) => tile(null, i))));
    }

    return { el, render };
  },
};
