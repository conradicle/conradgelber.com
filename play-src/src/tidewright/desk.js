// The order desk: where each day starts. A captain stands by the bench with
// an order, the forecast is posted, and gold buys upgrades.

import * as THREE from 'three';
import { MATERIALS, LIGHTS, CAPTAIN_LOOK, addOutline } from './look.js';
import { captain, weld } from './parts.js';
import { CAPTAINS, UPGRADES, owns } from './trade.js';

// Where the captain stands: off the right end of the bench, turned a little
// toward it.
const STAND = { x: 2.35, z: 0.35, turn: -0.32 };

export const DESK_SHOT = {
  target: [1.46, 0.95, 0],
  frameW: 4.0,
  frameH: 3.4,
  elev: 0.14,
  tall: { target: [2.35, 0.1, 0], frameW: 1.7, frameH: 3.7, elev: 0.1 },
};

export function buildDesk(ctx) {
  const { stage, room, hud } = ctx;
  const forge = room.lights.forge;
  const stand = new THREE.Group();
  stand.position.set(STAND.x, 0, STAND.z);
  stand.rotation.y = STAND.turn;
  stand.visible = false;
  stage.scene.add(stand);

  const figures = {};
  for (const who of CAPTAINS) {
    const look = CAPTAIN_LOOK[who.id];
    // Sized in the geometry and not on the mesh, so the outline keeps the
    // same weight as every other outline in the room.
    const wide = look.build[0] * CAPTAIN_LOOK.size;
    const figure = new THREE.Mesh(weld(captain(who.id, look)).scale(wide, look.build[1] * CAPTAIN_LOOK.size, wide), MATERIALS.paint);
    figure.castShadow = true;
    figure.visible = false;
    addOutline(figure);
    stand.add(figure);
    figures[who.id] = figure;
  }

  let on = false;
  let view = 'order';
  let arrive = 0;

  function show() {
    const { job, save } = ctx;
    hud.showDesk({
      job, gold: save.gold, view, saved: ctx.saved,
      upgrades: UPGRADES.map((upgrade) => ({ ...upgrade, owned: owns(save, upgrade.id), reach: save.gold >= upgrade.price })),
      on: {
        take: () => ctx.take(),
        view: (to) => { view = to; ctx.sound.play('click'); show(); },
        buy: (id) => { if (ctx.buy(id)) show(); },
        reset: () => { ctx.reset(); ctx.sound.play('click'); view = 'order'; enter(); },
      },
    });
  }

  function enter() {
    on = true;
    arrive = 0;
    for (const who of CAPTAINS) figures[who.id].visible = who.id === ctx.job.captain.id;
    stand.visible = true;
    // Lit as the bench is: a steady warm rim from the forge on the left.
    forge.position.set(...LIGHTS.forgePosition);
    forge.decay = LIGHTS.forgeDecay;
    forge.distance = LIGHTS.forgeReach;
    forge.color.setHex(LIGHTS.forge);
    forge.intensity = LIGHTS.forgeIntensity;
    // The card says it all, so the prompt stays out of the captain's way.
    hud.say('');
    show();
  }

  if (stage.debug) {
    stage.debug.desk = { state: () => ({ on, view, day: ctx.job.day, captain: ctx.job.captain.id, forecast: ctx.job.forecast.id, gold: ctx.save.gold, owned: [...ctx.save.owned] }) };
  }

  return {
    shot: DESK_SHOT,
    enter() { view = 'order'; enter(); },
    leave() {
      on = false;
      stand.visible = false;
      hud.hideDesk();
    },
    update(dt, time, still, active) {
      if (!active) return;
      // The captain steps in, then shifts from foot to foot while waiting.
      arrive = Math.min(1, arrive + dt / 0.5);
      const ease = still ? 1 : 1 - (1 - arrive) * (1 - arrive);
      stand.position.x = STAND.x + (1 - ease) * 0.5;
      stand.position.y = still ? 0 : Math.abs(Math.sin(time * 1.6)) * 0.018;
      stand.rotation.y = STAND.turn + (still ? 0 : Math.sin(time * 0.8) * 0.06);
    },
  };
}
