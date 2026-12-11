// Tidewright, a forge-crafting game: take a captain's order, work it through
// five stations, then watch the gear face the storm. /tidewright/?look shows
// the look test every station was matched against.

import { createStage } from './stage.js';
import { createGlow } from './glow.js';
import { createSparks } from './sparks.js';
import { buildRoom } from './room.js';
import { buildLookTest, BENCH_SHOT } from './look-test.js';
import { createGame } from './game.js';
import { createHud } from './hud.js';
import { createSound } from './sound.js';

const params = new URLSearchParams(window.location.search);
// How long each part of starting up took, for ?debug.
const boot = { begin: performance.now() };
const lap = (name) => { boot[name] = Math.round(performance.now() - boot.begin); };
const canvas = document.getElementById('tw-canvas');
const stage = canvas && createStage(canvas);

if (!stage) {
  const fallback = document.getElementById('tw-fallback');
  if (fallback) fallback.hidden = false;
  if (canvas) canvas.hidden = true;
} else {
  const look = params.has('look');
  lap('stage');
  const glow = createGlow(stage);
  const sparks = createSparks(stage, glow);
  const room = buildRoom(stage, glow, { bare: look });
  lap('room');
  if (params.has('debug')) {
    window.tidewright = stage;
    // ?hold keeps the stations not yet needed from being built, to check
    // that building them later changes nothing on screen.
    stage.debug = { boot, holdBuild: params.has('hold') };
  }

  if (look) {
    buildLookTest(stage, room);
    document.getElementById('tw-step').textContent = 'Look test · step 1 of 7';
    document.getElementById('tw-look').hidden = false;
    document.getElementById('tw-how').hidden = true;
    canvas.setAttribute('aria-label', 'A steel anchor standing on a wooden workbench in a forge, drawn in flat cartoon shading with dark outlines. A lantern hangs to the right.');
  } else {
    canvas.parentElement.classList.add('tw-playing');
    // Upgrades are bought with gold. For testing, the URL can turn one on.
    const forced = {
      thermometer: params.has('thermo'), steady: params.has('steady'), guide: params.has('guide'), pinned: params.has('pin'),
      heavy: params.has('heavy'), calm: params.has('calm'),
    };
    // Some browsers refuse storage outright. The game then plays unsaved.
    let storage = null;
    try {
      storage = window.localStorage;
    } catch {
      storage = null;
    }
    const sound = createSound({ storage });
    wireSound(sound);
    if (stage.debug) stage.debug.sound = sound;
    stage.onFrame((dt) => sound.frame(dt));
    const game = createGame(stage, room, { glow, sparks, hud: createHud(), sound, storage, forced });
    lap('stations');
    if (stage.debug) stage.debug.go = (at) => game.start({ at });
    const at = params.get('at');
    if (at) {
      game.start({ at, warm: Number(params.get('warm') || 0.75), strength: Number(params.get('strength') || 0.7),
        pass: params.has('pass') ? params.get('pass').split(',').map(Number) : null, blend: params.get('blend') || 'even', cut: true });
    } else {
      // Open on the workbench, then ease over to the captain waiting by it.
      stage.setShot(BENCH_SHOT, { cut: true });
      window.setTimeout(() => game.start(), 350);
    }
  }

  stage.start();
  let drawn = 0;
  stage.onFrame(() => { drawn += 1; if (drawn === 2) lap('firstFrame'); });

  // Draw calls and triangles, to hold the scene to its budget on a phone.
  const readout = document.getElementById('tw-stats');
  const report = () => {
    const { calls, triangles, dpr } = stage.stats();
    if (readout && calls) {
      readout.textContent = `${calls} draw calls · ${(triangles / 1000).toFixed(1)}k triangles · pixel ratio ${dpr} · ${glow.mode === 'bloom' ? 'bloom' : 'glow billboards'}`;
    }
  };
  setTimeout(report, 600);
  setInterval(report, 2000);
}

// The sound button, the M key, and the first tap that browsers ask for
// before a page may make any sound.
function wireSound(sound) {
  const button = document.getElementById('tw-sound');
  const use = document.getElementById('tw-sound-icon');
  if (!button || !sound.able) return;
  const show = (muted) => {
    button.setAttribute('aria-pressed', String(!muted));
    button.title = muted ? 'Sound is off (M)' : 'Sound is on (M)';
    use.setAttribute('href', muted ? '#tw-i-mute' : '#tw-i-sound');
  };
  button.hidden = false;
  show(sound.muted);
  sound.onChange(show);
  button.addEventListener('click', () => sound.toggle());
  // Which of these counts as a tap differs by browser, so all of them wake it.
  for (const type of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) window.addEventListener(type, () => sound.wake(), { capture: true, passive: true });
  window.addEventListener('keydown', (event) => {
    if (event.key !== 'm' && event.key !== 'M') return;
    if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;
    if (/^(input|textarea|select)$/i.test(event.target.tagName) || event.target.isContentEditable) return;
    sound.toggle();
  });
  document.addEventListener('visibilitychange', () => sound.setHidden(document.hidden));
}
