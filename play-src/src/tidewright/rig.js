// Station 5, Rig: the captain's order is a picture of four fittings. It is
// shown for a moment and then put away. Drag a grip, a rope, a float and a
// paint onto the anchor to match it. Stamps Fit.

import * as THREE from 'three';
import { MATERIALS, LIGHTS, addOutline } from './look.js';
import { anchor, rigPart, slotMark, BENCH_TOP, RIG_AT } from './parts.js';
import { RIG, RIG_SLOTS, newClue, rigComplete, scoreRig, tierOf, clockText } from './order.js';

const SIZE = 0.8;
const YAW = 0.5;

export const RIG_SHOT = {
  target: [0.2, 1.58, 0],
  frameW: 3.1,
  frameH: 3.25,
  elev: 0.2,
  tall: { target: [0.14, 1.6, 0], frameW: 2.3, frameH: 3.9, elev: 0.18 },
};

// Rigged and handed over: the anchor is lifted clear of the card.
const RIGGED_SHOT = {
  ...RIG_SHOT,
  target: [0.2, 1.12, 0],
  frameH: 4.0,
  tall: { target: [0.14, 1.0, 0], frameW: 2.3, frameH: 3.9, elev: 0.18 },
};

export function buildRig(ctx) {
  const { stage, room, hud, options } = ctx;
  const { scene, canvas, camera } = stage;
  const forge = room.lights.forge;
  const point = new THREE.Vector3();

  // Everything on the bench is built in one space, the anchor's foot at its
  // origin. The anchor turns a little; rope and float stay with the bench.
  const bench = new THREE.Group();
  bench.position.set(0, BENCH_TOP + 0.1, 0);
  bench.scale.setScalar(SIZE);
  bench.visible = false;
  const hero = new THREE.Mesh(anchor({ bands: false }), MATERIALS.paint);
  hero.castShadow = true;
  hero.receiveShadow = true;
  hero.rotation.set(-0.06, YAW, 0);
  addOutline(hero);
  bench.add(hero);

  const fittings = {};
  for (const slot of RIG_SLOTS) {
    fittings[slot.id] = {};
    for (const option of slot.options) {
      const geometry = rigPart(slot.id, option.id);
      geometry.computeBoundingBox();
      const mesh = new THREE.Mesh(geometry, MATERIALS.paint);
      mesh.castShadow = true;
      mesh.visible = false;
      mesh.userData.middle = geometry.boundingBox.getCenter(new THREE.Vector3());
      // Grips and paint turn with the anchor.
      (slot.id === 'grip' || slot.id === 'paint' ? hero : bench).add(mesh);
      fittings[slot.id][option.id] = mesh;
    }
  }

  const mark = new THREE.Mesh(slotMark(), MATERIALS.mark);
  mark.renderOrder = 5;
  mark.visible = false;
  bench.add(mark);
  scene.add(bench);

  let on = false;
  let phase = 'idle';
  let order = null;
  let clue = null;
  let fitted = {};
  let slot = 'grip';
  let showing = 0;
  let showFor = 1;
  let wait = 0;
  let peeks = 0;
  let pop = null;
  let shown = '';

  // Where the current slot's mark sits, in the bench's space.
  function spotOf(id, out) {
    out.set(...RIG_AT.spots[id]);
    if (id === 'grip' || id === 'paint') out.applyEuler(hero.rotation);
    return out;
  }

  function choose(id) {
    slot = id;
    hud.slot(id, fitted[id]);
  }

  function fit(slotId, optionId) {
    if (!on || phase !== 'rig') return false;
    for (const mesh of Object.values(fittings[slotId])) mesh.visible = false;
    const mesh = fittings[slotId][optionId];
    mesh.visible = true;
    fitted[slotId] = optionId;
    pop = { mesh, t: 0 };
    stage.shake(0.14);
    ctx.sound.play('fit');
    hud.fitted(slotId, optionId);
    hud.say('Fitted. Drag another on to change it.');
    // On to the next empty slot, if there is one.
    const open = RIG_SLOTS.find((candidate) => !fitted[candidate.id]);
    if (open) choose(open.id);
    else {
      hud.slot(slot, fitted[slot]);
      hud.say('All four are on. Hand it over when it matches the order.');
    }
    hud.ready(rigComplete(fitted));
    return true;
  }

  // A fitting let go over the stage: it takes if it lands near its mark.
  function drop(slotId, optionId, x, y) {
    if (!on || phase !== 'rig') return false;
    const box = canvas.getBoundingClientRect();
    bench.localToWorld(spotOf(slotId, point)).project(camera);
    const sx = box.left + ((point.x + 1) / 2) * box.width;
    const sy = box.top + ((1 - point.y) / 2) * box.height;
    const reach = Math.max(70, box.width * 0.2);
    if (Math.hypot(x - sx, y - sy) > reach) {
      hud.say('Drop it on the ring to fit it.');
      ctx.sound.play('nope');
      return false;
    }
    return fit(slotId, optionId);
  }

  function showClue(seconds) {
    showing = seconds;
    showFor = seconds;
    hud.clue(true);
  }

  function peek() {
    if (!on || phase !== 'rig' || showing > 0 || options.pinned) return;
    peeks += 1;
    order.seconds += RIG.peekCost;
    showClue(RIG.peekSeconds);
    ctx.sound.play('peek');
    hud.say(`Another look. That is ${RIG.peekCost} seconds on the clock.`);
  }

  function finish() {
    if (!on || phase !== 'rig' || !rigComplete(fitted)) return;
    phase = 'done';
    const { matches, quality } = scoreRig(clue, fitted);
    const tier = tierOf(quality);
    order.passport.fit = quality;
    // The storm run carries the anchor as it was rigged.
    order.rig = { fitted: { ...fitted }, clue: { ...clue }, matches };
    mark.visible = false;
    const notes = [`${matches} of ${RIG_SLOTS.length} fittings match the order.`];
    if (peeks) notes.push(peeks === 1 ? 'One more look at it.' : `${peeks} more looks at it.`);
    notes.push(`${clockText(order.seconds)} on the clock.`);
    hud.hideRig();
    ctx.sound.play('verdict', { tier: tier.id });
    hud.chip('', '');
    hud.say(`${tier.label} fit.`);
    stage.setShot(RIGGED_SHOT);
    if (tier.id === 'perfect') stage.hitstop();
    ctx.finish({ title: `${tier.label} fit`, line: notes.join(' '), detail: hud.rigResult(clue, fitted) });
  }

  if (stage.debug) {
    stage.debug.rig = {
      state: () => ({ phase, slot, clue: { ...clue }, fitted: { ...fitted }, showing }),
      // Where to drop a fitting for a slot, in page coordinates.
      spot(id) {
        const box = canvas.getBoundingClientRect();
        bench.localToWorld(spotOf(id, point)).project(camera);
        return { x: box.left + ((point.x + 1) / 2) * box.width, y: box.top + ((1 - point.y) / 2) * box.height };
      },
    };
  }

  return {
    shot: RIG_SHOT,
    enter(incoming) {
      on = true;
      order = incoming;
      phase = 'rig';
      clue = newClue();
      fitted = {};
      peeks = 0; pop = null; shown = '';
      for (const set of Object.values(fittings)) for (const mesh of Object.values(set)) mesh.visible = false;
      bench.visible = true;
      // The bench is lit as the look test was: a steady warm rim from the left.
      forge.position.set(...LIGHTS.forgePosition);
      forge.decay = 2;
      forge.distance = LIGHTS.forgeReach;
      forge.color.setHex(LIGHTS.forge);
      forge.intensity = LIGHTS.forgeIntensity;
      hud.showRig({
        clue, pinned: options.pinned, peekCost: RIG.peekCost,
        on: { drop, fit, slot: choose, peek, done: finish },
      });
      choose('grip');
      hud.ready(false);
      // The order shows once the camera has arrived.
      wait = stage.reduced ? 0.1 : 0.9;
      showing = 0;
      hud.clue(options.pinned);
      hud.say('Look at the order. Then drag each fitting onto the anchor to match it.');
    },
    leave() {
      on = false;
      phase = 'idle';
      bench.visible = false;
    },
    update(dt, time, still, active) {
      if (!active) return;
      if (phase === 'rig') {
        order.seconds += dt;
        if (wait > 0) {
          wait -= dt;
          if (wait <= 0 && !options.pinned) showClue(RIG.clueSeconds);
        } else if (showing > 0) {
          showing -= dt;
          hud.clueLeft(Math.max(0, showing / showFor));
          if (showing <= 0) {
            hud.clue(false);
            hud.say('Drag each fitting onto the anchor to match the order.');
          }
        }
        const text = clockText(order.seconds);
        if (text !== shown) { shown = text; hud.chip('clock', text); }
      }

      // The anchor sways a little, and turns for show once it is rigged.
      const sway = still ? 0 : Math.sin(time * 0.6) * (phase === 'done' ? 0.3 : 0.07);
      hero.rotation.y = YAW + sway;
      forge.intensity = LIGHTS.forgeIntensity * (still ? 1 : 1 + Math.sin(time * 9.1) * 0.06);

      // A fitting pops as it goes on: squashed small, a little over, then home.
      if (pop) {
        pop.t += dt * 4.5;
        const t = Math.min(1, pop.t);
        const size = still ? 1 : t < 0.6 ? 0.55 + (t / 0.6) * 0.6 : 1.15 - ((t - 0.6) / 0.4) * 0.15;
        const { mesh } = pop;
        mesh.scale.setScalar(size);
        mesh.position.copy(mesh.userData.middle).multiplyScalar(1 - size);
        if (t >= 1) pop = null;
      }

      // The mark shows where the current slot's fitting goes.
      mark.visible = phase === 'rig';
      if (mark.visible) {
        spotOf(slot, mark.position);
        mark.quaternion.copy(camera.quaternion);
        mark.scale.setScalar(1.7 * (still ? 1 : 1 + Math.sin(time * 5) * 0.1));
      }
    },
  };
}
