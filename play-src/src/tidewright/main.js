// Tidewright, a forge-crafting game, built in steps. Step 6 adds the order
// desk: the forecast, three captains, gold, upgrades and a save. /tidewright/?look shows the approved step 1 look test.

import { createStage } from './stage.js';
import { createGlow } from './glow.js';
import { createSparks } from './sparks.js';
import { buildRoom } from './room.js';
import { buildLookTest, BENCH_SHOT } from './look-test.js';
import { createGame } from './game.js';
import { createHud } from './hud.js';

const params = new URLSearchParams(window.location.search);
const canvas = document.getElementById('tw-canvas');
const stage = canvas && createStage(canvas);

if (!stage) {
  const fallback = document.getElementById('tw-fallback');
  if (fallback) fallback.hidden = false;
  if (canvas) canvas.hidden = true;
} else {
  const look = params.has('look');
  const glow = createGlow(stage);
  const sparks = createSparks(stage, glow);
  const room = buildRoom(stage, glow, { bare: look });
  if (params.has('debug')) {
    window.tidewright = stage;
    stage.debug = {};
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
    const game = createGame(stage, room, { glow, sparks, hud: createHud(), storage, forced });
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
