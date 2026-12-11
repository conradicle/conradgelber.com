// Station 2, Pour: drag to tip the crucible and keep the stream in the cup
// while the mold rolls with the tide. Stamps Fill. The pour is faked: an
// animated tube for the stream and one flat sheet of metal that rises
// through the mold. No fluid is simulated.

import * as THREE from 'three';
import { MATERIALS, FORGE, HOT, makeHotMaterial, makeGlowMaterial, setHeat, moltenColor, addOutline } from './look.js';
import { crucible, mold, tipper, CRUCIBLE, MOLD, POUR_SPOT, TIPPER } from './parts.js';
import {
  POUR, newPour, stepPour, pourEnded, scorePour, pourReach, moldDrift, streamWobble, warmthOf, coolBy, tierOf,
} from './order.js';

const MID = POUR_SPOT.x + 1.07;

export const POUR_SHOT = {
  target: [MID, 1.22, POUR_SPOT.z],
  frameW: 3.35,
  frameH: 2.7,
  elev: 0.46,
  tall: { target: [MID - 0.08, 1.2, POUR_SPOT.z], frameW: 3.3, frameH: 2.7, elev: 0.5 },
};

// When the pour is over the camera looks down into the mold, and on a phone
// lifts it clear of the passport card.
const POURED_SHOT = {
  target: [POUR_SPOT.moldX, POUR_SPOT.moldTop - 0.4, POUR_SPOT.z + 0.3],
  frameW: 2.6,
  frameH: 2.5,
  elev: 0.7,
  tall: { target: [POUR_SPOT.moldX, POUR_SPOT.moldTop - 0.7, POUR_SPOT.z + 0.55], frameW: 2.3, frameH: 2.1, elev: 0.7 },
};

const SEGMENTS = 12;
const SIDES = 6;
const REST_ANGLE = 0.12;
const FLOW_ANGLE = 0.8;
const FULL_ANGLE = 1.5;

// The crucible's lean for a given tilt: a quick swing up to the point where
// metal runs, then a slower one to full tilt.
function angleOf(tilt) {
  if (tilt < POUR.flowStart) return REST_ANGLE + (tilt / POUR.flowStart) * (FLOW_ANGLE - REST_ANGLE);
  return FLOW_ANGLE + ((tilt - POUR.flowStart) / (1 - POUR.flowStart)) * (FULL_ANGLE - FLOW_ANGLE);
}

function makeStream() {
  const geometry = new THREE.BufferGeometry();
  const positions = new THREE.BufferAttribute(new Float32Array((SEGMENTS + 1) * SIDES * 3), 3);
  positions.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position', positions);
  const index = [];
  for (let i = 0; i < SEGMENTS; i += 1) {
    for (let j = 0; j < SIDES; j += 1) {
      const a = i * SIDES + j;
      const b = i * SIDES + ((j + 1) % SIDES);
      index.push(a, a + SIDES, b, b, a + SIDES, b + SIDES);
    }
  }
  geometry.setIndex(index);
  return geometry;
}

export function buildPour(ctx) {
  const { stage, room, glow, sparks, hud, options } = ctx;
  const { scene, canvas } = stage;
  const forge = room.lights.forge;
  const scratch = new THREE.Color();
  const spot = new THREE.Vector3();
  const lip = new THREE.Vector3();
  let drift = POUR.drift;
  const lipRest = POUR_SPOT.x + POUR_SPOT.lip;
  const tableTop = POUR_SPOT.table + POUR_SPOT.rail;

  // The tipping arm stays at the mold. The crucible arrives with the order.
  const tip = new THREE.Group();
  tip.position.set(POUR_SPOT.x, POUR_SPOT.pivotY, POUR_SPOT.z);
  const arm = new THREE.Mesh(tipper(), MATERIALS.paint);
  arm.castShadow = true;
  const hot = makeHotMaterial();
  const pot = new THREE.Mesh(crucible(), hot);
  pot.position.y = -TIPPER.grip;
  pot.castShadow = true;
  pot.visible = false;
  addOutline(pot);
  const molten = makeGlowMaterial({ twoSided: true });
  const metal = new THREE.Mesh(new THREE.CircleGeometry(CRUCIBLE.metalRadius, 14).rotateX(-Math.PI / 2), molten);
  pot.add(metal);
  tip.add(arm, pot);
  tip.rotation.z = -REST_ANGLE;
  scene.add(tip);

  // The mold on its trolley, and the sheet of metal that rises inside it.
  const cast = mold();
  const trolley = new THREE.Group();
  trolley.position.set(POUR_SPOT.moldX, POUR_SPOT.moldTop, POUR_SPOT.z);
  const flask = new THREE.Mesh(cast.body, MATERIALS.paint);
  flask.castShadow = true;
  flask.receiveShadow = true;
  const sheet = new THREE.Mesh(cast.fill, molten);
  sheet.visible = false;
  trolley.add(flask, sheet);
  scene.add(trolley);

  const stream = new THREE.Mesh(makeStream(), molten);
  stream.frustumCulled = false;
  stream.visible = false;
  const splash = new THREE.Mesh(new THREE.IcosahedronGeometry(0.075, 0), molten);
  splash.visible = false;
  scene.add(stream, splash);
  glow.mark(metal, sheet, stream, splash);
  const halo = glow.source({ size: 1.5 });

  let on = false;
  let phase = 'idle';
  let order = null;
  let pour = newPour();
  let clock = 0;
  let tilt = 0;
  let target = 0;
  let started = false;
  let warned = false;
  let head = 0;
  let tail = 0;
  let spillSparks = 0;
  let cupSparks = 0;
  let grab = null;

  const reachPx = () => Math.min(canvas.clientWidth * 0.45, 300);

  function shapeStream(toX, toY, radius, time) {
    const positions = stream.geometry.attributes.position;
    const dx = toX - lip.x;
    const dy = toY - lip.y;
    for (let i = 0; i <= SEGMENTS; i += 1) {
      const s = tail + (head - tail) * (i / SEGMENTS);
      const x = lip.x + dx * s;
      const y = lip.y + dy * s * s;
      const tx = dx;
      const ty = 2 * s * dy;
      const length = Math.hypot(tx, ty) || 1;
      const pulse = 1 + 0.2 * Math.sin(s * 11 - time * 16);
      const r = radius * (1 - 0.3 * s) * pulse * (i === 0 ? 0.6 : 1);
      for (let j = 0; j < SIDES; j += 1) {
        const turn = (j / SIDES) * Math.PI * 2;
        const across = Math.cos(turn) * r;
        positions.setXYZ(i * SIDES + j, x + (-ty / length) * across, y + (tx / length) * across, lip.z + Math.sin(turn) * r);
      }
    }
    positions.needsUpdate = true;
  }

  function finish(reason) {
    phase = 'done';
    target = 0;
    grab = null;
    const quality = scorePour(pour);
    const tier = tierOf(quality);
    order.passport.fill = quality;
    const full = Math.round(pour.fill * 100);
    const spilled = Math.round((pour.spill / POUR.supply) * 100);
    let line = spilled >= 3 ? `The mold is full. ${spilled}% of the metal was spilled.` : 'The mold is full, with hardly a drop spilled.';
    if (reason === 'empty') line = `The crucible ran dry with the mold ${full}% full.`;
    if (reason === 'frozen') line = `The metal set in the crucible with the mold ${full}% full.`;
    hud.hidePour();
    ctx.sound.hold('pour', 0);
    ctx.sound.hold('sizzle', 0);
    ctx.sound.play(reason === 'frozen' ? 'set' : 'verdict', { tier: tier.id });
    hud.say(`${tier.label} pour.`);
    stage.setShot(POURED_SHOT);
    if (reason === 'full') {
      spot.set(trolley.position.x + MOLD.anchorX, POUR_SPOT.moldTop + 0.05, POUR_SPOT.z);
      sparks.emit(spot, tier.id === 'perfect' ? 36 : 16, { heat: 0.9, speed: 2.4, lift: 1.6 });
      stage.shake(tier.id === 'perfect' ? 0.55 : 0.3);
      if (tier.id === 'perfect') stage.hitstop();
    }
    ctx.finish({ title: `${tier.label} pour`, line });
  }

  function setTarget(value) {
    if (!on || phase !== 'pour') return;
    target = Math.max(0, Math.min(1, value));
    if (target > 0.02) started = true;
  }

  canvas.addEventListener('pointerdown', (event) => {
    if (!on || phase !== 'pour' || event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    grab = { id: event.pointerId, x: event.clientX, y: event.clientY };
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!grab || event.pointerId !== grab.id) return;
    // Right or down tips further. The start of the drag slides along with an
    // overshoot, so turning back always answers at once.
    const full = reachPx();
    let raw = ((event.clientX - grab.x) + (event.clientY - grab.y) * 0.6) / full;
    if (raw < 0) { grab.x += raw * full; raw = 0; }
    if (raw > 1) { grab.x += (raw - 1) * full; raw = 1; }
    setTarget(raw);
    hud.tilt(target);
  });
  const letGo = (event) => {
    if (!grab || (event.pointerId !== undefined && event.pointerId !== grab.id)) return;
    grab = null;
    setTarget(0);
    hud.tilt(0);
  };
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(type, letGo);
  window.addEventListener('blur', letGo);

  if (stage.debug) {
    // For scripted play: the tilt that puts the stream on the cup right now.
    stage.debug.pour = {
      aim() {
        const reach = trolley.position.x + MOLD.cupX - lipRest;
        const along = (reach - POUR.reach[0]) / (POUR.reach[1] - POUR.reach[0]);
        return POUR.flowStart + Math.max(0, Math.min(1, along)) * (1 - POUR.flowStart);
      },
      reachPx,
      state: () => ({ phase, ...pour, warmth: order ? warmthOf(order) : 0 }),
    };
  }

  return {
    shot: POUR_SHOT,
    enter(incoming) {
      on = true;
      order = incoming;
      phase = 'pour';
      drift = options.steady ? POUR.steadyDrift : POUR.drift;
      pour = newPour();
      coolBy(order, POUR.carry);
      clock = 0; tilt = 0; target = 0; head = 0; tail = 0;
      started = false; warned = false; grab = null;
      pot.visible = true;
      sheet.visible = false;
      forge.decay = FORGE.decay;
      forge.distance = FORGE.reach;
      hud.showPour(setTarget);
      if (options.thermometer) hud.showThermometer(POUR.freeze);
      hud.say('Drag to tip the crucible. Keep the stream in the cup as the mold rolls with the tide.');
    },
    // The empty crucible goes back to the fire and the casting to the anvil.
    leave() {
      on = false;
      phase = 'idle';
      ctx.sound.hold('pour', 0);
      ctx.sound.hold('sizzle', 0);
      pot.visible = false;
      sheet.visible = false;
      stream.visible = false;
      splash.visible = false;
      halo.level = 0;
      halo.update();
      tip.rotation.z = -REST_ANGLE;
      trolley.position.x = POUR_SPOT.moldX;
    },
    update(dt, time, still, active) {
      if (!active) return;
      const warmth = warmthOf(order);
      let flow = 0;
      let landX = 0;
      let landY = 0;
      let inCup = 0;

      // The house sways whether or not anyone is pouring.
      clock += dt;
      if (phase === 'pour') trolley.position.x = POUR_SPOT.moldX + moldDrift(clock, drift);
      const cupX = trolley.position.x + MOLD.cupX;

      tilt += (target - tilt) * Math.min(1, dt * (6 + 10 * warmth));
      const angle = angleOf(tilt);
      tip.rotation.z = -angle;
      const [lx, ry] = TIPPER.lip;
      lip.set(
        POUR_SPOT.x + lx * Math.cos(angle) + ry * Math.sin(angle),
        POUR_SPOT.pivotY - lx * Math.sin(angle) + ry * Math.cos(angle),
        POUR_SPOT.z,
      );

      if (phase === 'pour') {
        if (started) {
          coolBy(order, POUR.cool * dt);
          order.seconds += dt;
        }
        landX = lipRest + pourReach(tilt) + (still ? 0 : streamWobble(clock, warmth));
        const off = landX - cupX;
        const step = stepPour(pour, { tilt, warmth, offset: off, dt });
        flow = dt > 0 ? step.out / dt : 0;
        inCup = step.out > 0 ? step.into / step.out : 0;
        const onMold = Math.abs(landX - trolley.position.x) < MOLD.halfX + 0.07;
        landY = Math.abs(off) < MOLD.cupR ? POUR_SPOT.moldTop - MOLD.deep * 0.6 : onMold ? POUR_SPOT.moldTop : tableTop;

        // Sparks where the stream lands: a few in the cup, many off it.
        if (step.out > 0 && head >= 1) {
          spillSparks += (step.out - step.into) * 110;
          cupSparks += step.into * 9;
          spot.set(landX, landY + 0.03, POUR_SPOT.z);
          if (spillSparks >= 1) {
            sparks.emit(spot, Math.floor(spillSparks), { heat: 0.5 + warmth * 0.4, speed: 1.7, lift: 1.2 });
            spillSparks %= 1;
            stage.shake(0.12);
          }
          if (cupSparks >= 1) {
            sparks.emit(spot, 1, { heat: 0.6 + warmth * 0.4, speed: 1.0, lift: 1.6, spread: 0.5 });
            cupSparks %= 1;
          }
        }

        // The stream is heard: fuller as it runs harder, and it hisses when
        // it misses the cup.
        const running = head >= 1 ? Math.min(1, flow / (POUR.rate[0] + POUR.rate[1])) : 0;
        ctx.sound.hold('pour', running > 0 ? 0.3 + 0.7 * running : 0, 0.8 + 0.5 * inCup);
        ctx.sound.hold('sizzle', running > 0 ? (1 - inCup) * (0.4 + 0.6 * running) : 0);
        hud.levels(pour.supply / POUR.supply, pour.fill);
        hud.chip('wave', pour.spill > 0.04 ? `Spilled ${Math.round((pour.spill / POUR.supply) * 100)}%` : '');
        if (!warned && started && warmth < POUR.freeze + 0.09) {
          warned = true;
          hud.say('The metal is setting. Pour now, before it goes solid.');
        }
        const reason = pourEnded(pour, warmth);
        if (reason) finish(reason);
      }

      // The stream grows from the lip when metal starts to run, and its tail
      // falls away when it stops.
      if (flow > 0) {
        head = Math.min(1, head + dt * 5);
        tail = 0;
      } else if (head > 0) {
        tail = Math.min(head, tail + dt * 6);
        if (tail >= head) { head = 0; tail = 0; }
      }
      stream.visible = head > tail;
      if (stream.visible) {
        if (flow > 0) { stream.userData.x = landX; stream.userData.y = landY; stream.userData.r = 0.026 + 0.05 * Math.sqrt(flow); }
        shapeStream(stream.userData.x, stream.userData.y, stream.userData.r, clock);
      }
      splash.visible = flow > 0 && head >= 1;
      if (splash.visible) {
        const size = 0.7 + Math.sqrt(flow) * 1.3 + (still ? 0 : Math.sin(clock * 21) * 0.12);
        splash.position.set(landX, landY + 0.01, POUR_SPOT.z);
        splash.scale.set(size * (1.4 - inCup * 0.4), size * 0.45, size * (1.4 - inCup * 0.4));
      }

      // Metal in the crucible sinks as it empties; metal in the mold rises.
      const left = pour.supply / POUR.supply;
      metal.visible = left > 0.01;
      metal.position.y = CRUCIBLE.empty + (CRUCIBLE.full - CRUCIBLE.empty) * left;
      const wide = 0.84 + 0.16 * left;
      metal.scale.set(wide, 1, wide);
      sheet.visible = pour.fill > 0.004;
      sheet.position.y = -MOLD.deep + 0.004 + (MOLD.deep - 0.004 - MOLD.top) * pour.fill;

      // Everything molten takes its color from the one temperature.
      const glowHeat = 0.3 + warmth * 0.38;
      setHeat(hot, left > 0.01 ? glowHeat : glowHeat * 0.5, HOT.crucible);
      moltenColor(glowHeat + 0.08, molten.color);
      const flowing = Math.min(1, flow / 0.5);
      forge.position.set(cupX - 0.2, POUR_SPOT.moldTop + 0.6, POUR_SPOT.z + 0.7);
      forge.intensity = FORGE.pour.base + warmth * FORGE.pour.warm + flowing * FORGE.pour.flow;
      moltenColor(FORGE.cool + warmth * (FORGE.hot - FORGE.cool), forge.color);
      halo.position.set(flow > 0 ? landX : lip.x - 0.2, flow > 0 ? landY + 0.1 : lip.y, POUR_SPOT.z + 0.3);
      halo.level = 0.3 + warmth * 0.4 + flowing * 0.3;
      moltenColor(glowHeat, scratch);
      halo.color.copy(scratch);
      halo.update();

      if (options.thermometer && phase === 'pour') hud.warmth(warmth);
    },
  };
}
