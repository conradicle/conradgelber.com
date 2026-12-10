// The forge room that every station shares: walls, the workbench and its
// props, the furnace and bellows, and the lights. Stations add their own
// moving pieces and point the camera at their corner of it.

import * as THREE from 'three';
import { MATERIALS, SHADE, MOLTEN, addLights, LIGHTS } from './look.js';
import {
  paint, weld, place, workbench, room, hammer, ropeCoil, buoy, ingots, bucket, barrel, lantern, furnace, bellows,
  castingTable, pourPost, anvil, wheelStand, BENCH_TOP, FURNACE, BELLOWS, POUR_SPOT, ANVIL, WHEEL,
} from './parts.js';

// `bare` leaves out the fixtures added since the look test, so that page
// still shows exactly what was approved.
export function buildRoom(stage, glow, { bare = false } = {}) {
  const { scene } = stage;
  const lights = addLights(scene);

  const walls = room();
  const lampAt = { x: 1.15, y: 2.8, z: -1.28 };
  const lamp = lantern(lampAt);

  const hearth = furnace();
  const where = { x: FURNACE.x, z: FURNACE.z };
  place(hearth.lit, where);
  hearth.coals.translate(where.x, 0, where.z);
  const world = ([x, y, z]) => new THREE.Vector3(x + where.x, y, z + where.z);
  const pipeEnd = world(hearth.pipeEnd);

  // The bellows nozzle meets the pipe; the boards angle out toward the camera.
  const turn = FURNACE.bellowsTurn;
  const hinge = new THREE.Vector3(
    pipeEnd.x + BELLOWS.nozzle * Math.cos(turn),
    pipeEnd.y,
    pipeEnd.z - BELLOWS.nozzle * Math.sin(turn),
  );
  const blower = bellows(hinge.y);
  place(blower.fixed, { x: hinge.x, y: hinge.y, z: hinge.z, ry: turn });

  const lit = [
    ...walls.lit,
    ...workbench(),
    // The block a finished piece stands on.
    paint(new THREE.BoxGeometry(1.0, 0.1, 0.4).translate(0, BENCH_TOP + 0.05, 0), SHADE.woodDark),
    ...hammer({ x: -1.0, y: BENCH_TOP, z: 0.3, ry: 0.5 }),
    ...ingots({ x: -1.2, y: BENCH_TOP, z: -0.3, ry: -0.3 }),
    ...bucket({ x: 0.55, y: 0, z: 0.05 }),
    ...barrel({ x: 2.75, y: 0, z: -0.75 }),
    ...lamp.lit,
    ...hearth.lit,
    ...blower.fixed,
  ];
  if (bare) {
    lit.push(...ropeCoil({ x: 1.12, y: BENCH_TOP, z: 0.22 }), ...buoy({ x: 1.22, y: BENCH_TOP, z: -0.32 }));
  } else {
    // In the game the right of the bench is kept clear for rigging, and its
    // rope and float wait at the back.
    lit.push(
      ...ropeCoil({ x: -0.55, y: BENCH_TOP, z: -0.42 }),
      ...place(wheelStand(), { x: WHEEL.x, z: WHEEL.z }),
      ...place(castingTable(2.3), { x: POUR_SPOT.moldX, z: POUR_SPOT.z }),
      ...place(pourPost(), { x: POUR_SPOT.x, z: POUR_SPOT.z }),
      ...place(anvil(), { x: ANVIL.x, z: ANVIL.z }),
      // The quench tub by the anvil.
      ...bucket({ x: ANVIL.x + 1.15, z: ANVIL.z - 0.55, scale: 1.25 }),
    );
  }
  const set = new THREE.Mesh(weld(lit), MATERIALS.paint);
  set.castShadow = true;
  set.receiveShadow = true;
  scene.add(set);
  scene.add(new THREE.Mesh(weld(walls.flat), MATERIALS.flat));

  // The lantern flame glows.
  const flame = new THREE.Mesh(weld(lamp.flat), MATERIALS.flat);
  scene.add(flame);
  glow.mark(flame);
  const lampGlow = glow.source({ size: 1.1 });
  lampGlow.position.set(lampAt.x, lampAt.y + 0.17, lampAt.z + 0.12);
  lampGlow.color.setHex(MOLTEN.mid);
  lampGlow.level = 0.7;
  lampGlow.update();

  // The key light and its one shadow map follow the camera along the room.
  const [kx, ky, kz] = LIGHTS.keyPosition;
  stage.onFrame(() => {
    const x = stage.viewTarget.x;
    lights.key.position.set(x + kx, ky, kz);
    lights.key.target.position.set(x, 1.2, 0);
  });

  return {
    lights,
    furnace: {
      crucibleAt: world(hearth.crucibleAt),
      coals: hearth.coals,
      bellows: { hinge, turn, board: blower.board, leather: blower.leather },
    },
  };
}
