// Station 6, the Storm Run: the crew take the anchor out to a sailor
// stranded on a channel marker. It plays itself. Each beat puts one stat
// from the passport to the test, and one well timed tap can lift it.

import * as THREE from 'three';
import { MATERIALS, LIGHTS, PALETTE, STORM_LOOK as LOOK, CAPTAIN_LOOK, WEATHER, addOutline, makeSeeThrough } from './look.js';
import {
  anchor, bendAnchor, rigPart, slotMark, skiff, crew, crewArm, seabed, bedHeight, channelMarker, stormBackdrop, stormClouds,
  farHouse, farMangrove, stormLine, speck, rainStreak, weld, place, SKIFF,
} from './parts.js';
import { STORM, STORM_BEATS, STATS, stormSeconds, judgeBoost, stormOutcome, scoreStorm, tierOf } from './order.js';

const X = LOOK.at;
const W = LOOK.waterline;
// The skiff holds its place on screen and the bay slides past it.
const SKIFF_X = -0.35;
const TRIP = 6;
const HOME_RUN = 6.5;
const MARKER_X = TRIP + 0.88;
const MARKER_Z = -0.2;
const OVER_X = SKIFF_X + 0.82;
const SIZE = 0.3;
// From the middle of the anchor to its ring, at that size.
const TO_RING = 0.8 * SIZE;
const FRONT = 0.6;
const BACK = -3.1;
const NX = 36;
const NZ = 5;
const HALF = 5.4;
const MOTES = 56;
const RAIN = 64;
const T0 = STORM.ringAt + STORM.approach;
const STAT_LABEL = Object.fromEntries(STATS.map((stat) => [stat.id, stat.label]));

export const STORM_SHOT = {
  target: [X, 1.8, 0],
  frameW: 6.2,
  frameH: 4.7,
  elev: 0.1,
  tall: { target: [X - 0.02, 1.7, 0], frameW: 2.6, frameH: 5, elev: 0.08 },
};

// Home again: the skiff is lifted clear of the card.
const HOME_SHOT = {
  ...STORM_SHOT,
  target: [X, 1.3, 0],
  tall: { target: [X - 0.02, 1.2, 0], frameW: 2.6, frameH: 5, elev: 0.08 },
};

const ease = (t) => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); };
const easeIn = (t) => { const u = Math.max(0, Math.min(1, t)); return u * u; };
const mix = (a, b, t) => a + (b - a) * t;
const UP = new THREE.Vector3(0, 1, 0);

export function buildStorm(ctx) {
  const { stage, room, glow, hud, options } = ctx;
  const { scene, canvas, camera } = stage;
  const { lights } = room;
  let widen = 1;
  let weather = WEATHER.shifting;

  const set = new THREE.Group();
  set.position.x = X;
  set.visible = false;
  scene.add(set);
  const far = new THREE.Group();
  const world = new THREE.Group();
  set.add(far, world);

  // Sky, deep water and cloud.
  set.add(new THREE.Mesh(
    stormBackdrop({ width: 26, waterline: W, top: 9, floor: -2.6, z: BACK - 0.15, sky: LOOK.sky, deep: LOOK.deep }),
    MATERIALS.flat,
  ));
  const clouds = new THREE.Mesh(weld(stormClouds(30, 5.0, BACK - 0.05, LOOK.cloud)), MATERIALS.flat);
  clouds.position.x = 3;
  far.add(clouds);
  const flash = new THREE.Mesh(new THREE.PlaneGeometry(26, 7).translate(0, W + 3.3, BACK - 0.1), makeSeeThrough(LOOK.flash, 0, { additive: true }));
  flash.visible = false;
  set.add(flash);

  // The bottom, the marker standing in it, and the far shore.
  const marker = channelMarker(W + 1.08);
  const markerFoot = bedHeight(MARKER_X) - 0.08;
  const bed = new THREE.Mesh(weld([
    ...seabed(-7.2, 22, { front: FRONT, back: BACK, colors: LOOK }),
    ...place(marker.parts, { x: MARKER_X, y: markerFoot, z: MARKER_Z }),
  ]), MATERIALS.paint);
  world.add(bed);
  const shore = [];
  for (const [x, size] of [[2.4, 1], [4.3, 0.7], [8.9, 1.1], [10.4, 0.8], [15.5, 0.9]]) {
    shore.push(...place(farMangrove(LOOK.far, size), { x, y: W - 0.08, z: BACK + 0.12 }));
  }
  world.add(new THREE.Mesh(weld(shore), MATERIALS.flat));
  const house = farHouse(LOOK.far);
  const home = new THREE.Group();
  const homeWindow = new THREE.Mesh(house.window, MATERIALS.flat);
  glow.mark(homeWindow);
  home.add(new THREE.Mesh(weld(house.dark), MATERIALS.flat), homeWindow);
  home.scale.setScalar(0.85);
  home.position.set(0, W - 0.1, BACK + 0.2);
  world.add(home);

  // The sea: a sheet of facets set every frame, a line of foam along its
  // near edge, and the water's near face to look through.
  const seaCount = NX * NZ * 6 + NX * 6;
  const seaSpot = new Float32Array(seaCount * 3);
  const seaTint = new Float32Array(seaCount * 3);
  const seaGeometry = new THREE.BufferGeometry();
  seaGeometry.setAttribute('position', new THREE.BufferAttribute(seaSpot, 3));
  seaGeometry.setAttribute('color', new THREE.BufferAttribute(seaTint, 3));
  const sea = new THREE.Mesh(seaGeometry, MATERIALS.flat);
  sea.frustumCulled = false;
  const glassSpot = new Float32Array(NX * 6 * 3);
  const glassGeometry = new THREE.BufferGeometry();
  glassGeometry.setAttribute('position', new THREE.BufferAttribute(glassSpot, 3));
  const glass = new THREE.Mesh(glassGeometry, makeSeeThrough(LOOK.glass.color, LOOK.glass.opacity));
  glass.frustumCulled = false;
  glass.renderOrder = 2;
  set.add(sea, glass);
  const tones = LOOK.sea.map((hex) => new THREE.Color(hex));
  const foam = new THREE.Color(LOOK.foam);
  const heights = new Float32Array((NX + 1) * (NZ + 1));
  const tint = new THREE.Color();

  // The skiff. The captain who gave the order is at the helm, and the hand
  // at the bow leans to work.
  const boat = new THREE.Group();
  const built = skiff();
  const hull = new THREE.Mesh(weld(built.lit), MATERIALS.paint);
  const helm = new THREE.Mesh(undefined, MATERIALS.paint);
  helm.position.set(...SKIFF.helm);
  hull.castShadow = true;
  hull.receiveShadow = true;
  addOutline(hull);
  const flame = new THREE.Mesh(weld(built.flat), MATERIALS.flat);
  glow.mark(flame);
  const hand = new THREE.Mesh(weld(crew({ coat: PALETTE.seafoam, hat: PALETTE.coral })), MATERIALS.paint);
  hand.position.set(...SKIFF.hand);
  hand.castShadow = true;
  boat.add(hull, flame, hand, helm);
  set.add(boat);
  const lampGlow = glow.source({ size: 0.9 });
  lampGlow.color.setHex(LOOK.lantern.color);
  lampGlow.level = 0;
  lampGlow.update();

  // The stranded sailor: on the marker, then across on a line, then aboard.
  const sailor = new THREE.Group();
  const sailorBody = new THREE.Mesh(weld([
    ...crew({ coat: PALETTE.steel, hat: PALETTE.coral, arms: false }),
    crewArm(PALETTE.steel).rotateZ(-0.25).translate(-0.11, 0.3, 0),
  ]), MATERIALS.paint);
  const sailorArm = new THREE.Mesh(crewArm(PALETTE.steel), MATERIALS.paint);
  sailorArm.position.set(0.11, 0.3, 0);
  sailor.add(sailorBody, sailorArm);
  set.add(sailor);
  const perch = new THREE.Vector3(0, markerFoot + marker.perch + 0.02, MARKER_Z + 0.03);

  // The anchor as it was rigged: one copy straight, one bent, built for each
  // order and only one of them shown.
  const hook = new THREE.Group();
  hook.scale.setScalar(SIZE);
  set.add(hook);
  const cache = new Map();
  const kept = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };
  const heroOf = (bent) => {
    const mesh = new THREE.Mesh(kept(`anchor${bent}`, () => (bent ? bendAnchor(anchor({ bands: false })) : anchor({ bands: false }))), MATERIALS.paint);
    mesh.position.y = -1;
    mesh.rotation.y = 0.35;
    mesh.castShadow = true;
    addOutline(mesh);
    const fittings = { grip: new THREE.Mesh(undefined, MATERIALS.paint), paint: new THREE.Mesh(undefined, MATERIALS.paint) };
    mesh.add(fittings.grip, fittings.paint);
    hook.add(mesh);
    return { mesh, fittings, bent };
  };
  const heroes = [heroOf(false), heroOf(true)];
  const float = new THREE.Mesh(undefined, MATERIALS.paint);
  float.scale.setScalar(0.42);
  set.add(float);
  const rope = new THREE.Mesh(undefined, MATERIALS.paint);
  const lifeline = new THREE.Mesh(stormLine('line'), MATERIALS.paint);
  set.add(rope, lifeline);

  // The ring to tap on: one that waits, one that closes on it.
  const target = new THREE.Mesh(slotMark(), MATERIALS.mark);
  const closing = new THREE.Mesh(slotMark(), MATERIALS.mark);
  target.renderOrder = 5;
  closing.renderOrder = 5;
  set.add(target, closing);

  // Specks: bubbles, sand, spray and scale. One instanced mesh for them all.
  const motes = new THREE.InstancedMesh(speck(), MATERIALS.ember, MOTES);
  motes.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  motes.frustumCulled = false;
  set.add(motes);
  const mote = { spot: new Float32Array(MOTES * 3), speed: new Float32Array(MOTES * 3), life: new Float32Array(MOTES), span: new Float32Array(MOTES), size: new Float32Array(MOTES), pull: new Float32Array(MOTES), next: 0 };
  const KINDS = {
    bubble: { hex: LOOK.bubble, pull: 1.5, size: 0.028, life: 1.5, push: 0.25 },
    puff: { hex: LOOK.puff, pull: -0.9, size: 0.04, life: 0.9, push: 0.75 },
    spray: { hex: LOOK.spray, pull: -6, size: 0.03, life: 0.7, push: 1.7 },
    flake: { hex: LOOK.flake, pull: -1.1, size: 0.03, life: 1.3, push: 0.5 },
    shine: { hex: LOOK.shine, pull: 0.4, size: 0.026, life: 0.7, push: 0.8 },
  };
  for (const kind of Object.values(KINDS)) kind.color = new THREE.Color(kind.hex);
  const rain = new THREE.InstancedMesh(rainStreak(), makeSeeThrough(LOOK.rain, 0.42), RAIN);
  rain.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  rain.frustumCulled = false;
  set.add(rain);
  const drops = Array.from({ length: RAIN }, (unused, i) => ({ x: -HALF + ((i * 0.618) % 1) * HALF * 2, y: W + ((i * 0.377) % 1) * 4.4, z: -2.4 + ((i * 0.271) % 1) * 3.2 }));
  const dummy = new THREE.Object3D();
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();

  // The run so far.
  let on = false;
  let phase = 'idle';
  let order = null;
  let clock = 0;
  let index = -2;
  let bt = 0;
  let tap = null;
  let resolved = null;
  let outcomes = [];
  let scroll = 0;
  let back = 0;
  let swell = 1;
  let hump = 0;
  let humpX = 0;
  let seaTime = 0;
  let anchorWX = 0;
  let sinkFrom = 0;
  let landed = false;
  let dug = false;
  let bent = false;
  let stowed = 0;
  let aboard = false;
  let floatGone = false;
  let floatFly = null;
  let lean = 0;
  let owed = 0;
  let flashFor = 0;
  let flashed = -1;
  let heard = -1;
  let pulse = 0;
  let still = false;
  const fired = new Set();
  const once = (key) => { if (fired.has(key)) return false; fired.add(key); return true; };
  const pose = { x: 0, y: 0, turn: 0 };

  function wave(x, z) {
    const xs = x + scroll;
    let h = swell * (0.085 * Math.sin(1.7 * xs - 1.9 * seaTime + 0.55 * z) + 0.045 * Math.sin(3.3 * xs + 1.4 * seaTime - 0.8 * z + 1.3));
    if (hump > 0) { const d = (x - humpX) / 0.95; h += hump * Math.exp(-d * d); }
    return h;
  }

  function drawSea() {
    const dx = (HALF * 2) / NX;
    const dz = (FRONT - BACK) / NZ;
    for (let j = 0; j <= NZ; j += 1) {
      for (let i = 0; i <= NX; i += 1) heights[j * (NX + 1) + i] = W + wave(-HALF + i * dx, FRONT - j * dz);
    }
    let n = 0;
    const put = (x, y, z) => { seaSpot[n * 3] = x; seaSpot[n * 3 + 1] = y; seaSpot[n * 3 + 2] = z; seaTint[n * 3] = tint.r; seaTint[n * 3 + 1] = tint.g; seaTint[n * 3 + 2] = tint.b; n += 1; };
    // Each facet takes one of three tones from which way it leans, or foam
    // where it stands tall.
    const shade = (rise, tall, row) => {
      if (tall > W + 0.1 * swell + hump * 0.72) tint.copy(foam).lerp(tones[2], 0.25);
      else tint.copy(tones[rise > 0.05 ? 2 : rise < -0.06 ? 0 : 1]);
      tint.lerp(tones[0], row * 0.11);
    };
    for (let j = 0; j < NZ; j += 1) {
      const z0 = FRONT - j * dz;
      const z1 = z0 - dz;
      for (let i = 0; i < NX; i += 1) {
        const x0 = -HALF + i * dx;
        const x1 = x0 + dx;
        const ha = heights[j * (NX + 1) + i];
        const hb = heights[j * (NX + 1) + i + 1];
        const hc = heights[(j + 1) * (NX + 1) + i + 1];
        const hd = heights[(j + 1) * (NX + 1) + i];
        shade((hb - ha) / dx, Math.max(ha, hb, hc), j);
        put(x0, ha, z0); put(x1, hb, z0); put(x1, hc, z1);
        shade((hc - hd) / dx, Math.max(ha, hc, hd), j);
        put(x0, ha, z0); put(x1, hc, z1); put(x0, hd, z1);
      }
    }
    tint.copy(foam);
    for (let i = 0; i < NX; i += 1) {
      const x0 = -HALF + i * dx;
      const x1 = x0 + dx;
      const ha = heights[i];
      const hb = heights[i + 1];
      const z = FRONT + 0.03;
      put(x0, ha - 0.045, z); put(x1, hb - 0.045, z); put(x1, hb, z);
      put(x0, ha - 0.045, z); put(x1, hb, z); put(x0, ha, z);
      const g = i * 18;
      const floor = -1.6;
      const face = [x0, floor, x1, floor, x1, hb, x0, floor, x1, hb, x0, ha];
      for (let k = 0; k < 6; k += 1) { glassSpot[g + k * 3] = face[k * 2]; glassSpot[g + k * 3 + 1] = face[k * 2 + 1]; glassSpot[g + k * 3 + 2] = FRONT + 0.02; }
    }
    seaGeometry.attributes.position.needsUpdate = true;
    seaGeometry.attributes.color.needsUpdate = true;
    glassGeometry.attributes.position.needsUpdate = true;
  }

  function throwMotes(kind, x, y, z, count, { vx = 0, vy = 0 } = {}) {
    const k = KINDS[kind];
    const n = still ? Math.ceil(count / 3) : count;
    for (let i = 0; i < n; i += 1) {
      const m = mote.next;
      mote.next = (mote.next + 1) % MOTES;
      mote.spot.set([x + (Math.random() - 0.5) * 0.1, y + (Math.random() - 0.5) * 0.06, z + (Math.random() - 0.5) * 0.12], m * 3);
      mote.speed.set([vx + (Math.random() - 0.5) * k.push, vy + (Math.random() - 0.2) * k.push, (Math.random() - 0.5) * k.push * 0.4], m * 3);
      mote.span[m] = k.life * (0.6 + Math.random() * 0.6);
      mote.life[m] = mote.span[m];
      mote.size[m] = k.size * (0.7 + Math.random() * 0.6);
      mote.pull[m] = k.pull;
      motes.setColorAt(m, k.color);
    }
    if (motes.instanceColor) motes.instanceColor.needsUpdate = true;
  }

  function moveMotes(dt) {
    for (let m = 0; m < MOTES; m += 1) {
      if (mote.life[m] > 0) {
        mote.life[m] -= dt;
        const p = m * 3;
        mote.speed[p + 1] += mote.pull[m] * dt;
        const drag = Math.max(0, 1 - 1.4 * dt);
        mote.speed[p] *= drag; mote.speed[p + 1] *= mote.pull[m] > 0 || mote.pull[m] < -3 ? 1 : drag;
        mote.spot[p] += mote.speed[p] * dt; mote.spot[p + 1] += mote.speed[p + 1] * dt; mote.spot[p + 2] += mote.speed[p + 2] * dt;
        // A bubble is gone at the surface.
        if (mote.pull[m] > 1 && mote.spot[p + 1] > W - 0.03) mote.life[m] = 0;
      }
      const alive = mote.life[m] > 0;
      const size = alive ? mote.size[m] * Math.min(1, (mote.life[m] / mote.span[m]) * 3) : 0;
      dummy.position.set(mote.spot[m * 3], mote.spot[m * 3 + 1], mote.spot[m * 3 + 2]);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(size);
      dummy.updateMatrix();
      motes.setMatrixAt(m, dummy.matrix);
    }
    motes.instanceMatrix.needsUpdate = true;
  }

  function moveRain(dt) {
    const shown = still ? 22 : RAIN;
    for (let i = 0; i < RAIN; i += 1) {
      const drop = drops[i];
      if (!still) {
        drop.y -= 8.5 * weather.gust * dt;
        drop.x -= 2.6 * weather.gust * weather.gust * dt;
        if (drop.y < W - 0.1) { drop.y += 4.5; drop.x += 1.4; }
        if (drop.x < -HALF) drop.x += HALF * 2;
      }
      dummy.position.set(drop.x, drop.y, drop.z);
      dummy.rotation.set(0, 0, -0.3 * weather.gust);
      dummy.scale.setScalar(i < shown ? 1 : 0);
      dummy.updateMatrix();
      rain.setMatrixAt(i, dummy.matrix);
    }
    rain.instanceMatrix.needsUpdate = true;
  }

  // A point on the skiff, in the set's space.
  const aboardAt = (spot, out) => out.set(...spot).applyMatrix4(boat.matrix);

  function stretch(mesh, from, to) {
    c.subVectors(to, from);
    const length = c.length();
    mesh.position.copy(from);
    mesh.scale.set(1, Math.max(0.001, length), 1);
    mesh.quaternion.setFromUnitVectors(UP, c.divideScalar(length || 1));
  }

  // The anchor by where its ring is, or by its middle, and how far it is
  // turned from upright.
  function hangBy(x, y, turn) { pose.x = x + Math.sin(turn) * TO_RING; pose.y = y - Math.cos(turn) * TO_RING; pose.turn = turn; }
  function layAt(x, y, turn) { pose.x = x; pose.y = y; pose.turn = turn; }
  const onDeck = () => {
    aboardAt(SKIFF.bow, a);
    layAt(a.x, a.y + 0.02, 1.3 + boat.rotation.z);
  };
  const restY = (wx) => bedHeight(wx) + 0.2;

  function dress(order) {
    const fitted = (order.rig && order.rig.fitted) || {};
    for (const hero of heroes) {
      for (const slot of ['grip', 'paint']) {
        const id = fitted[slot];
        hero.fittings[slot].visible = Boolean(id);
        if (!id) continue;
        hero.fittings[slot].geometry = kept(`${slot}:${id}:${hero.bent}`, () => (hero.bent ? bendAnchor(rigPart(slot, id)) : rigPart(slot, id)));
      }
    }
    float.visible = Boolean(fitted.float);
    if (fitted.float) float.geometry = kept(`float:${fitted.float}`, () => rigPart('float', fitted.float).center());
    rope.geometry = kept(`rope:${fitted.rope}`, () => stormLine(fitted.rope));
  }

  function boost() {
    if (!on || phase !== 'run' || index < 0 || index >= STORM_BEATS.length || tap || resolved || bt < STORM.ringAt) return;
    const grade = judgeBoost(bt - T0, widen);
    tap = { at: bt, grade };
    pulse = 1;
    ctx.sound.play('boost', { grade });
    if (grade === 'perfect') hud.chip('star', 'Perfect tap');
    else if (grade === 'good') hud.chip('check', 'Good tap');
    else hud.chip('dash', bt < T0 ? 'Too early' : 'Too late');
  }

  function resolve(grade) {
    const beat = STORM_BEATS[index];
    const outcome = stormOutcome(order.passport[beat.stat], grade);
    outcomes[index] = { ...outcome, stat: beat.stat };
    resolved = { at: bt, ...outcome };
    hud.say(beat[outcome.level]);
    hud.stormPip(index, outcome, beat[outcome.level]);
    if (!tap) hud.chip('dash', 'No tap');
    if (grade === 'perfect') stage.hitstop();
  }

  function finish() {
    phase = 'done';
    const result = scoreStorm(outcomes);
    const tier = tierOf(result.quality);
    order.storm = { ...result, outcomes };
    const lost = Math.round(result.seconds - stormSeconds());
    const cost = lost > 0 ? ` and cost the crew ${lost} seconds` : '';
    const trouble = result.troubles === 0 ? 'The gear never faltered.'
      : `${result.troubles === 1 ? 'One thing' : `${result.troubles} things`} gave trouble${cost}.`;
    hud.hideStorm();
    ctx.sound.play('verdict', { tier: tier.id });
    hud.chip('', '');
    hud.say(`${tier.label} rescue.`);
    stage.setShot(HOME_SHOT);
    // The day is paid for and saved here, before the card is even up.
    const paid = ctx.settle(order, result.quality);
    ctx.finish({
      title: `${tier.label} rescue`,
      line: `The sailor is safe aboard. ${trouble}`,
      detail: hud.payResult(outcomes, paid),
      stamps: false,
      note: `${paid.gold} gold in the purse.`,
      paid: true,
    });
  }

  // A tap anywhere on the scene counts, the strip of beats included.
  canvas.parentElement.addEventListener('pointerdown', (event) => {
    if (on && event.button === 0 && !event.target.closest('button, a')) boost();
  });

  if (stage.debug) {
    stage.debug.storm = {
      boost,
      state: () => ({
        phase, beat: index, time: bt, closesIn: T0 - bt, ring: target.visible, tapped: tap ? tap.grade : null,
        outcomes: outcomes.map((outcome) => outcome && `${outcome.stat}:${outcome.level}:${outcome.grade}`), scroll, aboard, bent,
      }),
    };
  }

  // What each beat does with the anchor, the sea and the crew. `since` is
  // seconds since the beat's outcome was settled, or -1 before that.
  function play(dt, time) {
    const level = resolved ? resolved.level : '';
    const since = resolved ? bt - resolved.at : -1;
    const beat = index >= 0 && index < STORM_BEATS.length ? STORM_BEATS[index].stat : index < 0 ? 'out' : 'home';
    let wantSwell = 1;
    let wantLean = 0;
    let lurch = 0;
    hump = 0;
    rope.visible = false;
    lifeline.visible = false;

    if (beat === 'out') {
      scroll = -1.2 + 1.2 * ease(bt / STORM.intro);
    } else if (beat === 'fit') {
      // The ride out, through the worst of the chop.
      scroll = TRIP * ease(bt / STORM.beat);
      wantSwell = 1.45;
      if (since >= 0 && level === 'bad' && once('float') && float.visible) { floatFly = { vx: 1.5, vy: 2.5 }; ctx.sound.play('snap'); }
      if (since >= 0 && level === 'bad' && once('grip')) {
        heroes[0].fittings.grip.visible = false;
        heroes[1].fittings.grip.visible = false;
        throwMotes('spray', pose.x, pose.y + 0.1, 0.1, 6, { vy: 1.5 });
        ctx.sound.play('rattle');
        stage.shake(0.4);
      }
      if (since >= 0 && level === 'clean' && once('tight')) throwMotes('shine', pose.x, pose.y + 0.08, 0.15, 5, { vy: 0.4 });
    } else if (beat === 'fill') {
      scroll = TRIP;
      if (since < 0) {
        wantLean = -0.5;
      } else {
        if (once('drop')) { anchorWX = scroll + OVER_X; sinkFrom = W + 0.1; throwMotes('spray', OVER_X, W, 0.12, 8, { vy: 1.6 }); ctx.sound.play('splash'); }
        const span = { clean: 1.15, shaky: 1.8, bad: 2.6 }[level];
        if (since < span) {
          owed += { clean: 0, shaky: 7, bad: 22 }[level] * dt;
          while (owed >= 1) { owed -= 1; throwMotes('bubble', pose.x, pose.y + 0.05, 0.12, 1); }
        } else if (once('land')) {
          landed = true;
          ctx.sound.play('thud');
          throwMotes('puff', anchorWX - scroll, bedHeight(anchorWX) + 0.05, 0.12, 8, { vy: 0.5 });
          stage.shake(0.15);
        }
      }
    } else if (beat === 'edge') {
      // The skiff falls back on the wind until the flukes take hold.
      const slip = { clean: 0, shaky: 0.15, bad: 0.32 }[level] || 0;
      const span = { clean: 0.01, shaky: 1.2, bad: 2.2 }[level] || 1;
      const slid = since < 0 ? 0 : slip * ease(since / span);
      back = slid;
      scroll = TRIP - back;
      if (since >= 0) {
        anchorWX = TRIP + OVER_X - slid;
        if (since < span && level !== 'clean') {
          owed += (level === 'bad' ? 15 : 8) * dt;
          while (owed >= 1) { owed -= 1; throwMotes('puff', anchorWX - scroll, bedHeight(anchorWX) + 0.04, 0.12, 1, { vx: 0.4, vy: 0.3 }); }
        } else if (once('dig')) {
          dug = true;
          ctx.sound.play('bite', { level: level === 'clean' ? 1 : 0.3 });
          throwMotes('puff', anchorWX - scroll, bedHeight(anchorWX) + 0.05, 0.12, level === 'clean' ? 12 : 6, { vy: 0.6 });
          stage.shake(level === 'clean' ? 0.3 : 0.15);
        }
      }
    } else if (beat === 'strength') {
      // One great swell runs in from seaward and the line comes up hard.
      scroll = TRIP - back;
      wantSwell = 1.3;
      wantLean = -0.3;
      if (since < 0) {
        hump = 0.42 * ease(bt / 1.2);
        humpX = SKIFF_X + 3.4 * (1 - bt / T0);
      } else {
        hump = 0.42 * (1 - ease(since / 1.6));
        humpX = SKIFF_X - since * 2.1;
        if (once('surge')) {
          ctx.sound.play(level === 'clean' ? 'splash' : 'strain');
          stage.shake({ clean: 0.2, shaky: 0.4, bad: 0.65 }[level]);
          throwMotes('spray', SKIFF_X + 0.6, W + 0.3, 0.2, 9, { vx: -0.8, vy: 1.6 });
        }
        if (level === 'bad' && since > 0.18 && once('bend')) {
          bent = true;
          ctx.sound.play('snap');
          throwMotes('flake', pose.x, pose.y, 0.12, 9, { vy: 0.5 });
        }
        if (level === 'bad') lurch = -0.14 * Math.sin(Math.min(1, since / 0.9) * Math.PI);
      }
      // The line across to the marker, and the sailor along it.
      const cross = since < 0 ? 0 : ease((since - 0.3) / { clean: 1.4, shaky: 1.8, bad: 2.2 }[level]);
      if (cross >= 1) aboard = true;
      sailor.userData.cross = cross;
      lifeline.visible = bt > 0.5 && !aboard;
    } else if (beat === 'purity') {
      scroll = TRIP - back;
      aboard = true;
      wantLean = -0.3 + (stowed < 1 ? 0.12 * Math.sin(time * 9) : 0.3);
      if (since >= 0) {
        if (level === 'clean' && once('ring')) throwMotes('shine', pose.x, pose.y + TO_RING, 0.14, 7, { vy: 0.3 });
        if (level === 'shaky' && once('ring')) throwMotes('flake', pose.x, pose.y + TO_RING, 0.14, 5);
        if (level === 'bad' && once('ring')) { throwMotes('flake', pose.x, pose.y + TO_RING, 0.14, 14, { vy: 0.4 }); stage.shake(0.5); ctx.sound.play('snap'); }
      }
    } else {
      // Home, with the lit window coming up out of the rain.
      scroll = TRIP - back + HOME_RUN * ease(bt / STORM.outro);
      wantSwell = 1.2;
      aboard = true;
      stowed = 1;
      if (bt >= STORM.outro && phase === 'run') finish();
    }

    swell += (wantSwell * weather.heave - swell) * Math.min(1, dt * 2.2);
    lean += (wantLean - lean) * Math.min(1, dt * 7);

    // The skiff rides the water under it.
    const rise = wave(SKIFF_X, 0);
    const slope = (wave(SKIFF_X + 0.5, 0) - wave(SKIFF_X - 0.5, 0)) * 0.8;
    const underway = beat === 'fit' || beat === 'home' ? 0.07 : 0;
    boat.position.set(SKIFF_X + lurch, W + rise - 0.03, 0);
    boat.rotation.z = Math.atan(slope) + underway;
    boat.rotation.x = still ? 0 : Math.sin(time * 1.3) * 0.03 * swell;
    boat.updateMatrix();
    hand.rotation.z = lean;

    // The anchor.
    const rattle = (amount) => (still ? 0 : Math.sin(time * 31) * amount);
    if (beat === 'out' || beat === 'home' || (beat === 'fit')) {
      onDeck();
      if (beat === 'fit') pose.turn += since < 0 ? rattle(0.03) : rattle({ clean: 0.01, shaky: 0.09, bad: 0.2 }[level] * Math.max(0, 1 - since / 2.4));
    } else if (beat === 'fill') {
      if (since < 0) {
        // Swung out over the bow and held at the water.
        const out = ease(bt / 1.1);
        onDeck();
        const fromX = pose.x; const fromY = pose.y; const fromTurn = pose.turn;
        hangBy(OVER_X, W + 0.1 + rise * 0.6, still ? 0 : Math.sin(time * 3.1) * 0.1);
        layAt(mix(fromX, pose.x, out), mix(fromY, pose.y, out) + Math.sin(out * Math.PI) * 0.18, mix(fromTurn, pose.turn, out));
      } else if (!landed) {
        const span = { clean: 1.15, shaky: 1.8, bad: 2.6 }[level];
        const down = level === 'clean' ? easeIn(since / span) : ease(since / span);
        const wobble = { clean: 0.04, shaky: 0.2, bad: 0.5 }[level] * Math.sin(since * 8) * (1 - down);
        hangBy(anchorWX - scroll + wobble * 0.2, mix(sinkFrom, restY(anchorWX) + TO_RING, down), wobble);
      } else {
        const over = ease((since - { clean: 1.15, shaky: 1.8, bad: 2.6 }[level]) / 0.45);
        layAt(anchorWX - scroll, restY(anchorWX) + (1 - over) * 0.04, 1.3 * over);
      }
    } else if (beat === 'edge') {
      const span = { clean: 0.01, shaky: 1.2, bad: 2.2 }[level] || 1;
      let lift = 0;
      let turn = 1.3;
      if (since >= 0 && since < span) {
        if (level === 'shaky') lift = Math.abs(Math.sin((since / span) * Math.PI * 2)) * 0.1;
        if (level === 'bad') { lift = Math.abs(Math.sin(since * 13)) * 0.035; turn += Math.sin(since * 17) * 0.08; }
      }
      const set0 = dug ? ease((since - span) / 0.25) : 0;
      layAt(anchorWX - scroll, restY(anchorWX) + lift - set0 * (level === 'bad' ? 0.03 : 0.07), turn + set0 * 0.12);
    } else if (beat === 'strength') {
      const strain = since < 0 ? 0 : { clean: 0.015, shaky: 0.1, bad: 0.05 }[level] * Math.max(0, 1 - since / 1.3);
      layAt(anchorWX - scroll, restY(anchorWX) - 0.06, 1.42 + rattle(strain));
    } else if (beat === 'purity') {
      // Broken out of the sand, brought under the bow, then hauled.
      const start = restY(anchorWX) - 0.06;
      const free = ease((bt - 0.3) / (T0 - 0.3));
      const midX = mix(anchorWX - scroll, OVER_X, free);
      const midY = mix(start, start + 0.75, free);
      if (since < 0) {
        layAt(midX, midY, mix(1.42, 0, free));
      } else {
        const span = { clean: 1.2, shaky: 1.9, bad: 2.2 }[level];
        const wait = level === 'bad' ? 0.35 : 0;
        const slip = level === 'bad' ? 0.4 * ease(since / 0.3) : 0;
        let up = ease((since - wait) / span);
        // A cracked ring is hauled a hand at a time.
        if (level === 'bad') up = Math.floor(up * 5) / 5 + ease((up * 5) % 1) / 5;
        const ringY = mix(midY + TO_RING - slip, W + 0.1, up);
        hangBy(OVER_X, ringY, 0);
        if (up >= 1) stowed = Math.min(1, stowed + dt / 0.45);
        if (stowed > 0) {
          const hx = pose.x; const hy = pose.y;
          onDeck();
          const s = ease(stowed);
          layAt(mix(hx, pose.x, s), mix(hy, pose.y, s) + Math.sin(s * Math.PI) * 0.16, pose.turn * s);
        }
      }
    }
    hook.position.set(pose.x, pose.y, 0.1);
    hook.rotation.z = pose.turn;
    heroes[0].mesh.visible = !bent;
    heroes[1].mesh.visible = bent;

    // The line from the bow to the ring, whenever the anchor is over the side.
    const over = (beat === 'fill' && bt > 0.6) || beat === 'edge' || beat === 'strength' || (beat === 'purity' && stowed < 1);
    if (over) {
      aboardAt(SKIFF.line, a);
      b.set(pose.x - Math.sin(pose.turn) * TO_RING, pose.y + Math.cos(pose.turn) * TO_RING, 0.1);
      stretch(rope, a, b);
      rope.visible = true;
    }

    // The float rides on deck, unless it has gone over the side.
    if (float.visible) {
      if (floatFly) {
        floatFly.vy -= 7 * dt;
        float.position.x += floatFly.vx * dt;
        float.position.y += floatFly.vy * dt;
        float.rotation.z -= 9 * dt;
        if (float.position.y < W) { throwMotes('spray', float.position.x, W, 0.15, 8, { vy: 1.5 }); float.visible = false; floatGone = true; floatFly = null; }
      } else {
        aboardAt([0.34, 0.215, 0.12], float.position);
        const jig = beat === 'fit' && since >= 0 && level === 'shaky' ? Math.abs(rattle(0.035)) * Math.max(0, 1 - since / 2) : 0;
        float.position.y += jig;
        float.rotation.z = boat.rotation.z;
      }
    }

    // The sailor.
    perch.x = MARKER_X - scroll;
    aboardAt(SKIFF.saved, b);
    if (aboard) {
      sailor.position.copy(b);
      sailor.rotation.z = boat.rotation.z;
      sailorArm.rotation.z = 0.25;
    } else {
      const cross = beat === 'strength' ? sailor.userData.cross || 0 : 0;
      sailor.position.lerpVectors(perch, b, cross);
      sailor.position.y -= Math.sin(cross * Math.PI) * 0.12;
      sailor.rotation.z = 0;
      // Waving for help, then both hands on the line.
      sailorArm.rotation.z = cross > 0 ? 2.6 : 2.55 + (still ? 0 : Math.sin(time * 7) * 0.45);
    }
    if (lifeline.visible) {
      aboardAt([SKIFF.hand[0] + 0.12, SKIFF.hand[1] + 0.34, 0], a);
      c.set(perch.x, perch.y + 0.34, perch.z);
      stretch(lifeline, a, c.clone());
    }

    world.position.x = -scroll;
    far.position.x = -scroll * 0.3;
    // Home is behind at the start and ahead at the end.
    home.position.x = beat === 'home' ? TRIP - back + HOME_RUN + SKIFF_X + 1.0 : -1.75;
  }

  return {
    shot: STORM_SHOT,
    // Out in the bay, a long way from the room: no dolly gets here.
    apart: true,
    enter(incoming) {
      on = true;
      order = incoming;
      phase = 'run';
      clock = 0; index = -2; bt = 0; tap = null; resolved = null; outcomes = [];
      scroll = -1.2; back = 0; swell = 1; hump = 0; seaTime = 0;
      anchorWX = 0; landed = false; dug = false; bent = false; stowed = 0; aboard = false;
      floatGone = false; floatFly = null; lean = 0; owed = 0; flashFor = 0; flashed = -1; heard = -1; pulse = 0;
      fired.clear();
      mote.life.fill(0);
      sailor.userData.cross = 0;
      dress(order);
      widen = options.calm ? STORM.drilled : 1;
      weather = WEATHER[ctx.job.forecast.id] || WEATHER.shifting;
      const look = CAPTAIN_LOOK[ctx.job.captain.id];
      helm.geometry = kept(`helm:${ctx.job.captain.id}`, () => weld(crew({ coat: look.coat, hat: look.hat })));
      set.visible = true;
      lights.sky.intensity = LOOK.lights.sky;
      lights.key.intensity = LOOK.lights.key;
      lights.forge.color.setHex(LOOK.lantern.color);
      lights.forge.decay = LOOK.lantern.decay;
      lights.forge.distance = LOOK.lantern.reach;
      hud.showStorm(STORM_BEATS.map((beat) => ({ id: beat.stat, label: STAT_LABEL[beat.stat] })), { onBoost: boost });
      hud.say('The crew cast off with your anchor at the bow.');
      // The forecast is heard too: more rain in a squall, a deeper sea in a swell.
      ctx.sound.hold('rain', Math.min(1, 0.4 * weather.gust));
      ctx.sound.hold('sea', Math.min(1, 0.45 * weather.heave));
    },
    leave() {
      on = false;
      phase = 'idle';
      set.visible = false;
      lampGlow.level = 0;
      lampGlow.update();
      lights.sky.intensity = LIGHTS.skyIntensity;
      lights.key.intensity = LIGHTS.keyIntensity;
      // The lantern goes back to being the forge's fire.
      lights.forge.color.setHex(LIGHTS.forge);
      lights.forge.decay = LIGHTS.forgeDecay;
      lights.forge.distance = LIGHTS.forgeReach;
    },
    update(dt, time, quiet, active) {
      if (!active) return;
      still = quiet;
      if (phase === 'run') clock += dt;
      if (!still) seaTime += dt;

      // Which beat this is, and how far into it.
      const beats = STORM_BEATS.length;
      let now;
      if (clock < STORM.intro) { now = -1; bt = clock; }
      else if (clock < STORM.intro + beats * STORM.beat) { now = Math.floor((clock - STORM.intro) / STORM.beat); bt = clock - STORM.intro - now * STORM.beat; }
      else { now = beats; bt = clock - STORM.intro - beats * STORM.beat; }
      if (now !== index && phase === 'run') {
        index = now;
        tap = null;
        resolved = null;
        owed = 0;
        if (index >= 0 && index < beats) {
          hud.say(`${STORM_BEATS[index].name}. ${STORM_BEATS[index].ask}`);
          hud.stormBeat(index);
          hud.chip('', '');
        } else if (index === beats) {
          hud.say('Home, with the sailor aboard.');
          ctx.sound.play('bell');
          hud.stormBeat(-1);
          hud.chip('', '');
        }
      }
      const inBeat = phase === 'run' && index >= 0 && index < beats;
      if (inBeat && !resolved && bt >= (tap ? Math.max(T0, tap.at) : T0 + STORM.window * widen)) resolve(tap ? tap.grade : 'miss');

      play(dt, time);
      drawSea();
      moveMotes(dt);
      moveRain(dt);

      // The ring: it waits on the gear and closes as the moment comes.
      const ringOn = inBeat && !resolved && bt >= STORM.ringAt;
      target.visible = ringOn;
      closing.visible = ringOn && !tap;
      if (ringOn) {
        if (STORM_BEATS[index].stat === 'strength') aboardAt(SKIFF.line, target.position);
        else target.position.set(pose.x, pose.y, 0.3);
        target.position.z = 0.35;
        closing.position.copy(target.position);
        target.quaternion.copy(camera.quaternion);
        closing.quaternion.copy(camera.quaternion);
        pulse = Math.max(0, pulse - dt * 5);
        target.scale.setScalar(1.7 * (1 + pulse * 0.35));
        closing.scale.setScalar(1.7 * (1 + 2.3 * Math.max(0, (T0 - bt) / STORM.approach)));
      }

      // Lightning, once on the way out and once with the surge. Never under
      // reduced motion.
      const strike = index === 0 && bt > 3.7 ? 0 : index === 1 && bt > 4.2 && weather.gust > 1 ? 1 : index === 3 && resolved ? 2 : -1;
      // The wind comes and goes in gusts.
      ctx.sound.hold('wind', Math.min(1, (0.32 + 0.2 * Math.sin(time * 0.7)) * weather.gust), 1 + 0.3 * Math.sin(time * 0.43));
      // Thunder is heard even when reduced motion holds back the flash.
      if (strike > heard) { heard = strike; ctx.sound.play('thunder', { level: strike === 1 ? 0.7 : 1 }); }
      if (strike > flashed && !still) { flashed = strike; flashFor = 0.3; }
      flashFor = Math.max(0, flashFor - dt);
      flash.visible = flashFor > 0;
      flash.material.opacity = 0.3 * Math.sin((flashFor / 0.3) * Math.PI);

      // The lantern lights the skiff.
      aboardAt(SKIFF.lamp, a);
      const flicker = still ? 1 : 1 + Math.sin(time * 11.3) * LOOK.lantern.flicker * 0.5 + Math.sin(time * 23.1) * LOOK.lantern.flicker * 0.5;
      lights.forge.position.set(X + a.x + 0.15, a.y + 0.1, a.z + 0.5);
      lights.forge.intensity = LOOK.lantern.intensity * flicker;
      lampGlow.position.set(X + a.x, a.y, a.z + 0.1);
      lampGlow.level = 0.75;
      lampGlow.update();
    },
  };
}
