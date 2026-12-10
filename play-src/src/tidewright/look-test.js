// Step 1, the look test: one anchor on a workbench. It exists to approve the
// toon material, the outline and the lighting before any station is built.

import * as THREE from 'three';
import { MATERIALS, LIGHTS, SHADE, addLights, addOutline } from './look.js';
import {
  paint, weld, anchor, workbench, room, hammer, ropeCoil, buoy, ingots, bucket, barrel, lantern, BENCH_TOP,
} from './parts.js';

// Turned toward the key light, so the forge only catches its left edges.
const REST_YAW = 0.45;

export const LOOK_TEST_SHOT = {
  target: [0, 1.85, 0],
  frameW: 5.4,
  frameH: 3.7,
  elev: 0.2,
  tall: { target: [0, 2.3, 0], frameW: 3.1, frameH: 3.7, elev: 0.16 },
};

export function buildLookTest(stage) {
  const { scene, canvas } = stage;
  const lights = addLights(scene);
  lights.forge.position.set(-4.6, 1.3, 1.2);

  const walls = room();
  const lamp = lantern({ x: 1.15, y: 2.8, z: -1.28 });
  const lit = [
    ...walls.lit,
    ...workbench(),
    // The block the anchor stands on.
    new THREE.BoxGeometry(1.0, 0.1, 0.4).translate(0, BENCH_TOP + 0.05, 0),
    ...hammer({ x: -1.0, y: BENCH_TOP, z: 0.3, ry: 0.5 }),
    ...ingots({ x: -1.2, y: BENCH_TOP, z: -0.3, ry: -0.3 }),
    ...ropeCoil({ x: 1.12, y: BENCH_TOP, z: 0.22 }),
    ...buoy({ x: 1.22, y: BENCH_TOP, z: -0.32 }),
    ...bucket({ x: 0.55, y: 0, z: 0.05 }),
    ...barrel({ x: 2.75, y: 0, z: -0.75 }),
    ...lamp.lit,
  ];
  // The stand block was added bare; colored() gives it the bench's dark wood.
  const set = new THREE.Mesh(weld(lit.map(colored)), MATERIALS.paint);
  set.castShadow = true;
  set.receiveShadow = true;
  scene.add(set);

  scene.add(new THREE.Mesh(weld([...walls.flat, ...lamp.flat]), MATERIALS.flat));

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
      lights.forge.intensity = LIGHTS.forgeIntensity * (1 + Math.sin(time * 9.1) * 0.07 + Math.sin(time * 23.7) * 0.04);
    } else {
      lights.forge.intensity = LIGHTS.forgeIntensity;
    }
    hero.rotation.y = yaw;
  });

  stage.setShot(LOOK_TEST_SHOT, { cut: true });
}

function colored(geometry) {
  return geometry.attributes.color ? geometry : paint(geometry, SHADE.woodDark);
}
