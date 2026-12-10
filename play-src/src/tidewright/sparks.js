// Sparks: one instanced mesh, one draw call, shared by every station.
// Settings live in look.js.

import * as THREE from 'three';
import { MATERIALS, SPARKS, moltenColor } from './look.js';

export function createSparks(stage, glow) {
  const max = SPARKS.max;
  const mesh = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), MATERIALS.ember, max);
  mesh.frustumCulled = false;
  const position = new Float32Array(max * 3);
  const velocity = new Float32Array(max * 3);
  const life = new Float32Array(max);
  const span = new Float32Array(max);
  const heat = new Float32Array(max);
  const matrix = new THREE.Matrix4();
  const color = new THREE.Color();
  let next = 0;
  let alive = 0;

  matrix.makeScale(0, 0, 0);
  for (let i = 0; i < max; i += 1) {
    mesh.setMatrixAt(i, matrix);
    mesh.setColorAt(i, color.setHex(0x000000));
  }
  stage.scene.add(mesh);
  glow.mark(mesh);

  stage.onFrame((dt) => {
    if (!alive || !dt) return;
    alive = 0;
    for (let i = 0; i < max; i += 1) {
      if (life[i] <= 0) continue;
      life[i] -= dt;
      const p = i * 3;
      if (life[i] <= 0) {
        matrix.makeScale(0, 0, 0);
        mesh.setMatrixAt(i, matrix);
        continue;
      }
      alive += 1;
      const slow = Math.max(0, 1 - SPARKS.drag * dt);
      velocity[p] *= slow; velocity[p + 2] *= slow;
      velocity[p + 1] = velocity[p + 1] * slow - SPARKS.gravity * dt;
      position[p] += velocity[p] * dt;
      position[p + 1] += velocity[p + 1] * dt;
      position[p + 2] += velocity[p + 2] * dt;
      const left = life[i] / span[i];
      const s = SPARKS.size * (0.4 + 0.6 * left);
      matrix.makeScale(s, s * 1.6, s);
      matrix.setPosition(position[p], position[p + 1], position[p + 2]);
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, moltenColor(heat[i] * (0.25 + 0.75 * left), color));
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor.needsUpdate = true;
  });

  return {
    // A burst from `origin`. `heat` picks the starting color, `lift` the
    // upward push, `spread` the sideways scatter.
    emit(origin, count, { heat: h = 0.8, speed = 2.2, lift = 1.6, spread = 1 } = {}) {
      const n = stage.reduced ? Math.min(count, SPARKS.reducedBurst) : count;
      for (let k = 0; k < n; k += 1) {
        const i = next;
        next = (next + 1) % max;
        const p = i * 3;
        const turn = Math.random() * Math.PI * 2;
        const out = Math.random() * speed * spread;
        position[p] = origin.x + (Math.random() - 0.5) * 0.12;
        position[p + 1] = origin.y;
        position[p + 2] = origin.z + (Math.random() - 0.5) * 0.12;
        velocity[p] = Math.cos(turn) * out;
        velocity[p + 1] = lift * (0.5 + Math.random()) * speed * 0.6;
        velocity[p + 2] = Math.sin(turn) * out * 0.6 + out * 0.25;
        span[i] = SPARKS.life[0] + Math.random() * (SPARKS.life[1] - SPARKS.life[0]);
        life[i] = span[i];
        heat[i] = Math.min(1, h + Math.random() * 0.2);
      }
      alive += n;
      stage.invalidate();
    },
    // A stream thrown one way, as off a grindstone: `x`, `y`, `z` aim it and
    // `spread` loosens it.
    stream(origin, count, { x = 1, y = 0, z = 0, speed = 3, spread = 0.14, heat: h = 0.8 } = {}) {
      for (let k = 0; k < count; k += 1) {
        const i = next;
        next = (next + 1) % max;
        const p = i * 3;
        const push = speed * (0.65 + Math.random() * 0.6);
        position[p] = origin.x;
        position[p + 1] = origin.y;
        position[p + 2] = origin.z + (Math.random() - 0.5) * 0.08;
        velocity[p] = (x + (Math.random() - 0.5) * spread) * push;
        velocity[p + 1] = (y + (Math.random() - 0.5) * spread) * push;
        velocity[p + 2] = (z + (Math.random() - 0.5) * spread) * push;
        span[i] = SPARKS.life[0] + Math.random() * (SPARKS.life[1] - SPARKS.life[0]) * 0.7;
        life[i] = span[i];
        heat[i] = Math.min(1, h + Math.random() * 0.2);
      }
      alive += count;
      stage.invalidate();
    },
  };
}
