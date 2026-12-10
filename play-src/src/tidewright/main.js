// Tidewright, a forge-crafting game, built in steps. Step 2 is the furnace.
// /tidewright/?look shows the approved step 1 look test instead.

import { createStage } from './stage.js';
import { createGlow } from './glow.js';
import { createSparks } from './sparks.js';
import { buildRoom } from './room.js';
import { buildLookTest, BENCH_SHOT } from './look-test.js';
import { buildSmelt } from './smelt.js';
import { createHud } from './smelt-hud.js';

const params = new URLSearchParams(window.location.search);
const canvas = document.getElementById('tw-canvas');
const stage = canvas && createStage(canvas);

if (!stage) {
  const fallback = document.getElementById('tw-fallback');
  if (fallback) fallback.hidden = false;
  if (canvas) canvas.hidden = true;
} else {
  const glow = createGlow(stage);
  const sparks = createSparks(stage, glow);
  const room = buildRoom(stage, glow);

  if (params.has('look')) {
    buildLookTest(stage, room);
    document.getElementById('tw-step').textContent = 'Look test · step 1 of 7';
    document.getElementById('tw-look').hidden = false;
    canvas.setAttribute('aria-label', 'A steel anchor standing on a wooden workbench in a forge, drawn in flat cartoon shading with dark outlines. A lantern hangs to the right.');
  } else {
    canvas.parentElement.classList.add('tw-playing');
    const smelt = buildSmelt(stage, room, { glow, sparks, hud: createHud(), thermometer: params.has('thermo') });
    // Open on the workbench, then dolly along the room to the furnace.
    stage.setShot(BENCH_SHOT, { cut: true });
    window.setTimeout(() => stage.setShot(smelt.shot), 350);
  }

  if (params.has('debug')) window.tidewright = stage;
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
