// Tidewright, a forge-crafting game. Step 1 of the build is the look test.

import { createStage } from './stage.js';
import { buildLookTest } from './look-test.js';

const canvas = document.getElementById('tw-canvas');
const stage = canvas && createStage(canvas);

if (!stage) {
  const fallback = document.getElementById('tw-fallback');
  if (fallback) fallback.hidden = false;
  if (canvas) canvas.hidden = true;
} else {
  buildLookTest(stage);
  if (new URLSearchParams(window.location.search).has('debug')) window.tidewright = stage;
  stage.start();

  // Draw calls and triangles, to hold the scene to its budget on a phone.
  const readout = document.getElementById('tw-stats');
  const report = () => {
    const { calls, triangles, dpr } = stage.stats();
    if (readout && calls) {
      readout.textContent = `${calls} draw calls · ${(triangles / 1000).toFixed(1)}k triangles · pixel ratio ${dpr}`;
    }
  };
  setTimeout(report, 400);
  setInterval(report, 2000);
}
