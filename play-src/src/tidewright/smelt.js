// Station 1, Smelt: choose an ore blend, hold to pump the bellows, and let go
// while the heat is inside the band. Stamps Purity and sets the temperature
// the metal carries on to the pour.

import * as THREE from 'three';
import {
  MATERIALS, PALETTE, FORGE, HOT, makeHotMaterial, makeGlowMaterial, setHeat, moltenColor, addOutline,
} from './look.js';
import { crucible, flame, oreLump, BELLOWS, CRUCIBLE, FURNACE } from './parts.js';
import { SMELT, newOrder, stepHeat, zoneOf, scorching, scoreSmelt, tierOf, heatWord } from './order.js';

export const SMELT_SHOT = {
  target: [FURNACE.x + 0.62, 1.58, -0.35],
  frameW: 4.5,
  frameH: 3.5,
  elev: 0.2,
  yaw: 0.12,
  tall: { target: [FURNACE.x + 0.5, 1.5, -0.35], frameW: 3.45, frameH: 3.5, elev: 0.17, yaw: 0.1 },
};

// Once the melt is tapped the camera pushes in, and on a phone lifts the
// furnace clear of the passport card.
const TAPPED_SHOT = {
  ...SMELT_SHOT,
  target: [FURNACE.x + 0.45, 1.5, -0.35],
  frameW: 3.9,
  frameH: 3.1,
  tall: { target: [FURNACE.x + 0.25, 0.62, -0.35], frameW: 3.0, frameH: 3.5, elev: 0.2, yaw: 0.08 },
};

const PUMPS_PER_SECOND = 2.3;
const LUMPS = 6;
const FLAMES = 5;
const smooth = (t) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };

export function buildSmelt(ctx) {
  const { stage, room, glow, sparks, hud, options } = ctx;
  const { scene, canvas } = stage;
  const { crucibleAt, coals: coalGeometry, bellows } = room.furnace;
  const forge = room.lights.forge;
  const scratch = new THREE.Color();
  const matrix = new THREE.Matrix4();

  // The crucible is this station's hero: outlined, and glowing as it heats.
  const hot = makeHotMaterial();
  const pot = new THREE.Mesh(crucible(), hot);
  pot.position.copy(crucibleAt);
  pot.castShadow = true;
  addOutline(pot);
  scene.add(pot);

  const metalLook = makeGlowMaterial();
  const metal = new THREE.Mesh(new THREE.CircleGeometry(CRUCIBLE.metalRadius, 14).rotateX(-Math.PI / 2), metalLook);
  metal.visible = false;
  pot.add(metal);

  const lumps = new THREE.InstancedMesh(oreLump(), MATERIALS.paint, LUMPS);
  const lumpSpots = [[-0.11, 0.36, 0.07], [0.12, 0.37, -0.04], [0.0, 0.36, -0.14], [-0.03, 0.5, 0.0], [0.11, 0.49, 0.09], [-0.13, 0.5, -0.08]];
  lumps.visible = false;
  pot.add(lumps);

  const coalLook = makeGlowMaterial();
  const coals = new THREE.Mesh(coalGeometry, coalLook);
  scene.add(coals);

  // Each tongue of flame is two cones: an orange outside, a brighter heart.
  const flames = new THREE.InstancedMesh(flame(), MATERIALS.ember, FLAMES * 2);
  const flameSpots = [[-0.36, -0.28, 1], [0.02, -0.36, 1.2], [0.37, -0.27, 0.92], [-0.5, 0.08, 0.62], [0.5, 0.12, 0.66]];
  flames.position.set(crucibleAt.x, crucibleAt.y - 0.02, crucibleAt.z);
  // The flames move every frame, so they are given fixed bounds to cull by.
  flames.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.5, 0), 1.4);
  scene.add(flames);
  glow.mark(metal, coals, flames);

  const fireAt = new THREE.Vector3(crucibleAt.x, crucibleAt.y + 0.45, crucibleAt.z + 0.1);
  const mouthAt = new THREE.Vector3(crucibleAt.x, crucibleAt.y + 0.5, crucibleAt.z);
  const fireGlow = glow.source({ size: 2.6 });
  fireGlow.position.set(fireAt.x, fireAt.y, fireAt.z + 0.45);

  // Bellows: the top board swings on its hinge, the leather fills the gap.
  const blower = new THREE.Group();
  blower.position.copy(bellows.hinge);
  blower.rotation.y = bellows.turn;
  const board = new THREE.Mesh(bellows.board, MATERIALS.paint);
  const leather = new THREE.Mesh(bellows.leather, MATERIALS.paint);
  board.castShadow = true;
  leather.castShadow = true;
  blower.add(board, leather);
  scene.add(blower);

  let on = false;
  let phase = 'pick';
  let order = null;
  let band = null;
  let heat = 0.1;
  let holding = false;
  let slips = 0;
  let scorch = 0;
  let melt = 0;
  let drop = 1;
  let pump = 0;
  let squeeze = 0;
  let kick = 0;
  let pop = 0;
  let ember = 0;

  function setBellows(amount) {
    const angle = BELLOWS.open + (BELLOWS.closed - BELLOWS.open) * amount;
    board.rotation.z = angle;
    leather.scale.set(Math.cos(angle), Math.sin(angle) * BELLOWS.length, 1);
  }

  function dressLumps() {
    const dark = Math.round((order.blend.tough / (order.blend.tough + order.blend.light)) * LUMPS);
    for (let i = 0; i < LUMPS; i += 1) lumps.setColorAt(i, scratch.setHex(i < dark ? PALETTE.iron : PALETTE.steel));
    lumps.instanceColor.needsUpdate = true;
  }

  function pick(blend) {
    if (!on || phase !== 'pick') return;
    ctx.sound.play('pick');
    order = newOrder(blend);
    ctx.order = order;
    band = blend.band;
    slips = 0; scorch = 0; melt = 0; heat = Math.max(heat, 0.1);
    drop = stage.reduced ? 1 : 0;
    dressLumps();
    lumps.visible = true;
    phase = 'pump';
    hud.showPump(band, options.thermometer);
    hud.say('Hold to pump the bellows. Let go when the heat is in the band.');
  }

  function press() {
    if (!on || phase !== 'pump' || holding) return;
    holding = true;
    hud.pressed(true);
  }

  function release() {
    if (!holding) return;
    holding = false;
    hud.pressed(false);
    if (!on || phase !== 'pump') return;
    const zone = zoneOf(heat, band);
    if (zone === 'band') { finish(); return; }
    // A quick tap before the fire has caught is a false start, not a slip.
    if (heat < SMELT.freeBelow) return;
    slips += 1;
    hud.slip(zone);
    ctx.sound.play('slip');
    hud.say(zone === 'cool' ? 'Too cool. That let some slag in. Pump again.' : 'Too hot. Let it settle into the band, then pump and let go.');
    sparks.emit(mouthAt, 4, { heat: 0.25, speed: 1.2 });
  }

  function finish() {
    const quality = scoreSmelt({ heat, band, slips, scorch });
    const tier = tierOf(quality);
    order.passport.purity = quality;
    order.temperature = heat;
    phase = 'done';
    pop = 1;
    stage.setShot(TAPPED_SHOT);
    ctx.sound.play('verdict', { tier: tier.id });
    sparks.emit(mouthAt, tier.id === 'perfect' ? 46 : 22, { heat: 1, speed: 3, lift: 1.8 });
    stage.shake(tier.id === 'perfect' ? 0.7 : 0.4);
    if (tier.id === 'perfect') stage.hitstop();
    hud.hidePump();
    hud.say(`${tier.label} melt.`);
    const notes = [`${order.blend.name}, tapped ${heatWord(order)}.`];
    if (slips) notes.push(slips === 1 ? 'One slip let slag in.' : `${slips} slips let slag in.`);
    if (scorch > 0.05) notes.push('It scorched a little.');
    ctx.finish({ title: `${tier.label} melt`, line: notes.join(' ') });
  }

  hud.onPick(pick);
  hud.onHold(press, release);

  canvas.addEventListener('pointerdown', (event) => {
    if (!on || event.button !== 0 || phase !== 'pump') return;
    canvas.setPointerCapture(event.pointerId);
    press();
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(type, release);
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  window.addEventListener('blur', release);
  setBellows(0);

  return {
    shot: SMELT_SHOT,
    enter() {
      on = true;
      phase = 'pick';
      order = null;
      band = null;
      melt = 0;
      pot.visible = true;
      pot.scale.setScalar(1);
      lumps.visible = false;
      metal.visible = false;
      forge.position.set(crucibleAt.x, crucibleAt.y + 0.42, crucibleAt.z + 0.92);
      forge.decay = FORGE.decay;
      forge.distance = FORGE.reach;
      hud.showPick();
      hud.say('Choose your ore.');
    },
    // The crucible leaves with the order.
    leave() {
      on = false;
      holding = false;
      ctx.sound.fire(0);
      pot.visible = false;
    },
    update(dt, time, still, active) {
      // Rules.
      if (active && phase === 'pump') {
        heat = stepHeat(heat, holding, dt);
        order.seconds += dt;
        if (holding && scorching(heat, band)) scorch += dt;
        melt = Math.max(melt, smooth((heat - 0.22) / 0.3));
      } else if (active && phase === 'done') {
        // Out of the blast the melt slowly loses heat.
        heat = Math.max(0.3, heat - dt * 0.025);
      } else {
        heat += (0.1 - heat) * Math.min(1, dt * 1.5);
      }
      drop = Math.min(1, drop + dt * 2.4);
      if (active) ctx.sound.fire(heat);

      // Bellows. Each squeeze sends a puff through the fire.
      if (active && holding && phase === 'pump') {
        const before = pump;
        pump += dt * PUMPS_PER_SECOND;
        if (Math.floor(pump + 0.5) > Math.floor(before + 0.5)) {
          kick = 1;
          ctx.sound.play('puff', { level: heat });
          sparks.emit(fireAt, 3 + Math.round(heat * 7), { heat: 0.45 + heat * 0.5, speed: 1.6 + heat });
        }
        const target = still ? 1 : 0.5 - 0.5 * Math.cos(pump * Math.PI * 2);
        squeeze += (target - squeeze) * Math.min(1, dt * 22);
      } else {
        pump = 0;
        squeeze += (0 - squeeze) * Math.min(1, dt * 7);
      }
      setBellows(squeeze);
      kick = Math.max(0, kick - dt * 5);

      // A stray ember now and then while the fire is up.
      ember += dt * (0.5 + heat * 3);
      if (ember > 1 && !still) {
        ember = 0;
        if (active && heat > 0.18) sparks.emit(fireAt, 1, { heat: 0.4 + heat * 0.4, speed: 0.9, lift: 2.4, spread: 0.5 });
      }

      // Everything molten takes its color from the one temperature.
      const flicker = still ? 0 : Math.sin(time * 9.1) * 0.05 + Math.sin(time * 23.7) * 0.03;
      const blast = heat + kick * 0.06;
      setHeat(hot, heat, HOT.crucible);
      moltenColor(heat * 0.95 + 0.05, metalLook.color);
      moltenColor(0.2 + blast * 0.4, coalLook.color);
      if (active) {
        forge.intensity = (FORGE.idle + heat * FORGE.perHeat) * (1 + kick * FORGE.kick + flicker);
        moltenColor(FORGE.cool + heat * (FORGE.hot - FORGE.cool), forge.color);
      }

      for (let i = 0; i < FLAMES; i += 1) {
        const [x, z, tall] = flameSpots[i];
        const lick = still ? 0 : Math.sin(time * (7 + i * 1.7) + i * 2.1) * 0.16 + Math.sin(time * (15 + i) + i) * 0.08;
        const h = Math.max(0.02, (0.3 + blast * 0.95) * tall * (1 + lick));
        const w = 0.8 + blast * 0.5;
        matrix.makeScale(w, h, w);
        matrix.setPosition(x, 0.04, z);
        flames.setMatrixAt(i, matrix);
        flames.setColorAt(i, moltenColor(0.26 + blast * 0.12, scratch));
        matrix.makeScale(w * 0.52, h * 0.6, w * 0.52);
        matrix.setPosition(x, 0.04, z + 0.05);
        flames.setMatrixAt(i + FLAMES, matrix);
        flames.setColorAt(i + FLAMES, moltenColor(0.5 + blast * 0.3, scratch));
      }
      flames.instanceMatrix.needsUpdate = true;
      flames.instanceColor.needsUpdate = true;

      // Ore drops in, then sinks into the melt as it softens.
      if (lumps.visible) {
        for (let i = 0; i < LUMPS; i += 1) {
          const [x, y, z] = lumpSpots[i];
          const fall = 1 - smooth(drop * 1.6 - i * 0.1);
          const size = 1 - melt * 0.96;
          matrix.makeScale(size, size * (1 - melt * 0.4), size);
          matrix.setPosition(x, y - melt * 0.22 + fall * fall * 1.5, z);
          lumps.setMatrixAt(i, matrix);
        }
        lumps.instanceMatrix.needsUpdate = true;
      }
      metal.visible = melt > 0.03;
      metal.position.y = CRUCIBLE.empty + (CRUCIBLE.full - CRUCIBLE.empty) * melt;
      const fill = 0.86 + 0.14 * melt;
      metal.scale.set(fill, 1, fill);

      // The tap: the crucible jumps once, squashed then stretched.
      if (pop > 0) {
        pop = Math.max(0, pop - dt * 3.2);
        const wave = still ? 0 : Math.sin((1 - pop) * Math.PI * 3) * pop * 0.16;
        pot.scale.set(1 - wave * 0.6, 1 + wave, 1 - wave * 0.6);
      }

      fireGlow.level = 0.25 + blast * 0.75;
      moltenColor(0.3 + heat * 0.5, fireGlow.color);
      fireGlow.update();

      // What the smith can read of the heat. Without a thermometer it wavers.
      if (active && phase === 'pump') {
        const waver = options.thermometer || still ? 0 : (Math.sin(time * 6.1) + Math.sin(time * 9.7 + 1.3)) * 0.5 * SMELT.fuzz;
        hud.heat((heat + waver) / SMELT.max, zoneOf(heat, band));
      }
    },
  };
}
