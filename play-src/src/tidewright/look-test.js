// Step 1, the approved look test: one anchor on the workbench. Kept at
// /tidewright/?look so later steps can be compared against it.

import * as THREE from 'three';
import { MATERIALS, LIGHTS, addOutline } from './look.js';
import { anchor, BENCH_TOP } from './parts.js';

// Turned toward the key light, so the forge only catches its left edges.
const REST_YAW = 0.45;

export const BENCH_SHOT = {
  target: [0, 1.85, 0],
  frameW: 5.4,
  frameH: 3.7,
  elev: 0.2,
  tall: { target: [0, 2.3, 0], frameW: 3.1, frameH: 3.7, elev: 0.16 },
};

export function buildLookTest(stage, room) {
  const { scene, canvas } = stage;
  const forge = room.lights.forge;
  // The forge light as approved: a steady warm rim from off to the left.
  forge.position.set(...LIGHTS.forgePosition);

  const hero = new THREE.Mesh(anchor(), MATERIALS.paint);
  hero.castShadow = true;
  hero.receiveShadow = true;
  hero.scale.setScalar(0.8);
  hero.position.set(0, BENCH_TOP + 0.09, 0);
  hero.rotation.set(-0.06, REST_YAW, 0);
  addOutline(hero);
  scene.add(hero);

  // Drag sideways to turn the anchor. It eases back to rest when let go.
  let yaw = REST_YAW;
  let grabbed = null;
  canvas.addEventListener('pointerdown', (event) => {
    grabbed = { id: event.pointerId, x: event.clientX };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!grabbed || event.pointerId !== grabbed.id) return;
    yaw += (event.clientX - grabbed.x) * 0.012;
    grabbed.x = event.clientX;
    stage.invalidate();
  });
  const release = (event) => { if (grabbed && event.pointerId === grabbed.id) grabbed = null; };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  stage.onFrame((dt, time, still) => {
    if (!still) {
      if (!grabbed) {
        const rest = REST_YAW + Math.sin(time * 0.55) * 0.14;
        // Unwind full turns first so it never spins the long way home.
        yaw -= Math.round((yaw - rest) / (Math.PI * 2)) * Math.PI * 2;
        yaw += (rest - yaw) * Math.min(1, dt * 2.2);
      }
      forge.intensity = LIGHTS.forgeIntensity * (1 + Math.sin(time * 9.1) * 0.07 + Math.sin(time * 23.7) * 0.04);
    } else {
      forge.intensity = LIGHTS.forgeIntensity;
    }
    hero.rotation.y = yaw;
  });

  stage.setShot(BENCH_SHOT, { cut: true });
}
