// Station 3, Hammer: flaws show on the casting one after another, each with
// a ring closing on it. Tap the flaw as the ring lands. The metal cools as
// you work and stops shaping when it is cold; a reheat costs time. Stamps
// Strength.

import * as THREE from 'three';
import { MATERIALS, FORGE, HOT, makeHotMaterial, setIron, moltenColor, addOutline } from './look.js';
import { anchorBlank, flawMark, closingRing, striker, ANCHOR_FLAT, ANVIL, FLAW_SPOTS, STRIKER } from './parts.js';
import {
  HAMMER, STRIKES, flawCount, judgeStrike, strikeWindow, scoreHammer, warmthOf, coolBy, heatTo, tierOf, clockText,
} from './order.js';

export const HAMMER_SHOT = {
  target: [ANVIL.x + 0.05, ANVIL.top + 0.08, ANVIL.z],
  frameW: 2.7,
  frameH: 2.05,
  elev: 0.62,
  tall: { target: [ANVIL.x, ANVIL.top - 0.12, ANVIL.z + 0.08], frameW: 2.15, frameH: 2.05, elev: 0.66 },
};

// On a phone the finished piece is lifted clear of the passport card.
const FORGED_SHOT = {
  ...HAMMER_SHOT,
  target: [ANVIL.x, ANVIL.top - 0.42, ANVIL.z + 0.25],
  frameW: 2.7,
  frameH: 2.2,
  tall: { target: [ANVIL.x, ANVIL.top - 0.72, ANVIL.z + 0.4], frameW: 2.1, frameH: 2.05, elev: 0.66 },
};

const SIZE = 0.5;
const MAX_FLAWS = 12;
const RINGS = 4;
const FIRST = 1.7;
const IMPACT = 0.075;
const RAISED = -0.8;
const smooth = (t) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };

export function buildHammer(ctx) {
  const { stage, room, glow, sparks, hud, options } = ctx;
  const { scene, canvas, camera } = stage;
  const forge = room.lights.forge;
  const matrix = new THREE.Matrix4();
  const scratch = new THREE.Vector3();
  const ray = new THREE.Vector3();
  const half = ANCHOR_FLAT.half * SIZE;
  const home = new THREE.Vector3(ANVIL.x, ANVIL.top + half, ANVIL.z);

  // The casting, with its flaws and their rings riding on it.
  const work = new THREE.Group();
  work.position.copy(home);
  work.visible = false;
  const hot = makeHotMaterial();
  const piece = new THREE.Mesh(anchorBlank(), hot);
  piece.scale.setScalar(SIZE);
  piece.castShadow = true;
  addOutline(piece);
  const haloColor = glow.halo(piece);
  const marks = new THREE.InstancedMesh(flawMark(), MATERIALS.flat, MAX_FLAWS);
  const rings = new THREE.InstancedMesh(closingRing(), MATERIALS.flat, RINGS);
  for (const set of [marks, rings]) {
    set.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1.2);
    set.renderOrder = 2;
  }
  work.add(piece, marks, rings);
  scene.add(work);
  const halo = glow.source({ size: 1.9 });

  // The hammer swings about its grip.
  const tool = new THREE.Group();
  const head = new THREE.Mesh(striker(), MATERIALS.paint);
  head.castShadow = true;
  tool.add(head);
  tool.visible = false;
  scene.add(tool);
  const rest = new THREE.Vector3(ANVIL.x + 0.62 + STRIKER.reach, ANVIL.top + 0.42 + STRIKER.drop, ANVIL.z + 0.12);
  const strikeFrom = new THREE.Vector3();
  const strikeTo = new THREE.Vector3();

  let on = false;
  let phase = 'idle';
  let order = null;
  let flaws = [];
  let results = [];
  let clock = 0;
  let reheats = 0;
  let reheating = 0;
  let reheated = false;
  let wasCold = false;
  let swing = -1;
  let pending = null;
  let squash = 0;
  let ending = -1;
  let shown = '';

  const spotOf = (flaw, out) => out.set(FLAW_SPOTS[flaw.spot][0] * SIZE, half + 0.006, FLAW_SPOTS[flaw.spot][1] * SIZE);
  const live = (flaw) => !flaw.kind && clock >= flaw.at - HAMMER.approach;

  function schedule(count) {
    flaws = [];
    let at = FIRST;
    for (let i = 0; i < count; i += 1) {
      let spot = 0;
      do { spot = Math.floor(Math.random() * FLAW_SPOTS.length); }
      while (flaws.slice(-3).some((flaw) => flaw.spot === spot));
      flaws.push({ spot, at, kind: null, shown: 1 });
      at += HAMMER.gap + (Math.random() - 0.5) * 0.24;
    }
  }

  function resolve(flaw, kind) {
    flaw.kind = kind;
    flaw.shown = kind === 'miss' ? 0.8 : kind === 'weak' ? 0.5 : 0;
    results.push(kind);
    hud.pip(flaws.indexOf(flaw), kind);
  }

  // Where the hammer comes down, in the casting's own space.
  function strike(x, z, flaw) {
    if (!on || phase !== 'work' || swing >= 0) return;
    const warmth = warmthOf(order);
    let kind = null;
    if (flaw) {
      kind = judgeStrike(clock - flaw.at, warmth, options.heavy ? HAMMER.heavy : 1);
      resolve(flaw, kind);
    }
    strikeFrom.copy(tool.position);
    strikeTo.set(home.x + x + STRIKER.reach, home.y + half + STRIKER.drop, home.z + z);
    swing = 0;
    pending = { kind, x, z, warmth };
  }

  function land() {
    const { kind, x, z, warmth } = pending;
    pending = null;
    scratch.set(home.x + x, home.y + half + 0.03, home.z + z);
    if (!kind) {
      // Bare metal: a dull knock and nothing gained.
      ctx.sound.play('clang', { kind: 'miss' });
      sparks.emit(scratch, 2, { heat: 0.2 + warmth * 0.3, speed: 1.2 });
      squash = Math.max(squash, 0.25);
      return;
    }
    const cold = warmth < HAMMER.cold;
    ctx.sound.play('clang', { kind, level: warmth });
    const count = { perfect: 26, good: 14, weak: 6, miss: 2 }[kind];
    sparks.emit(scratch, Math.round(count * (0.4 + warmth * 0.6)), { heat: 0.3 + warmth * 0.6, speed: kind === 'perfect' ? 3 : 2.2, lift: 1.5 });
    squash = { perfect: 1, good: 0.75, weak: 0.4, miss: 0.25 }[kind];
    stage.shake({ perfect: 0.6, good: 0.38, weak: 0.2, miss: 0.1 }[kind]);
    if (kind === 'perfect') stage.hitstop();
    hud.say(cold ? `${STRIKES[kind].label}. Too cold to shape: reheat it.` : `${STRIKES[kind].label}.`);
  }

  function nearest(x, z) {
    let best = null;
    let bestOff = HAMMER.hitRadius;
    for (const flaw of flaws) {
      if (!live(flaw)) continue;
      spotOf(flaw, scratch);
      const off = Math.hypot(scratch.x - x, scratch.z - z);
      if (off < bestOff) { best = flaw; bestOff = off; }
    }
    return best;
  }

  // The flaw whose ring is closest to landing, for the keyboard.
  function mostDue() {
    let best = null;
    for (const flaw of flaws) {
      if (live(flaw) && (!best || Math.abs(clock - flaw.at) < Math.abs(clock - best.at))) best = flaw;
    }
    return best;
  }

  function reheat() {
    if (!on || phase !== 'work') return;
    phase = 'reheat';
    reheating = 0;
    reheated = false;
    reheats += 1;
    hud.reheat({ busy: true });
    ctx.sound.play('whoosh');
    hud.say('Back in the fire. A reheat costs time.');
  }

  function finish() {
    phase = 'done';
    const quality = scoreHammer(results);
    const tier = tierOf(quality);
    order.passport.strength = quality;
    const closed = results.filter((kind) => kind === 'perfect' || kind === 'good').length;
    const notes = [`${closed} of ${flaws.length} flaws closed clean.`];
    if (reheats) notes.push(reheats === 1 ? 'One reheat.' : `${reheats} reheats.`);
    notes.push(`${clockText(order.seconds)} on the clock.`);
    hud.hideHammer();
    ctx.sound.play('verdict', { tier: tier.id });
    hud.say(`${tier.label} forging.`);
    stage.setShot(FORGED_SHOT);
    ctx.finish({ title: `${tier.label} forging`, line: notes.join(' ') });
  }

  canvas.addEventListener('pointerdown', (event) => {
    if (!on || phase !== 'work' || event.button !== 0) return;
    // Cast the tap onto the top of the casting.
    const box = canvas.getBoundingClientRect();
    ray.set(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2, 0.5).unproject(camera).sub(camera.position);
    if (ray.y >= -1e-4) return;
    const reach = (home.y + half - camera.position.y) / ray.y;
    const x = camera.position.x + ray.x * reach - home.x;
    const z = camera.position.z + ray.z * reach - home.z;
    strike(x, z, nearest(x, z));
  });

  if (stage.debug) {
    // For scripted play: each live flaw, where it is on the page and how
    // long until its ring lands.
    stage.debug.hammer = {
      live() {
        const box = canvas.getBoundingClientRect();
        return flaws.filter(live).map((flaw) => {
          spotOf(flaw, scratch).add(home).project(camera);
          return { x: box.left + (scratch.x + 1) / 2 * box.width, y: box.top + (1 - scratch.y) / 2 * box.height, due: flaw.at - clock };
        });
      },
      state: () => ({ phase, clock, results: [...results], warmth: order ? warmthOf(order) : 0, flaws: flaws.length }),
    };
  }

  return {
    shot: HAMMER_SHOT,
    enter(incoming) {
      on = true;
      order = incoming;
      phase = 'work';
      coolBy(order, HAMMER.carry);
      results = [];
      clock = 0; reheats = 0; swing = -1; pending = null; squash = 0; ending = -1; shown = '';
      wasCold = false;
      schedule(Math.min(MAX_FLAWS, flawCount(order.passport)));
      work.visible = true;
      work.position.copy(home);
      tool.visible = true;
      tool.position.copy(rest);
      tool.rotation.z = RAISED * 0.6;
      forge.decay = FORGE.decay;
      forge.distance = FORGE.reach;
      hud.showHammer(flaws.length, {
        onReheat: reheat,
        onStrike() {
          const flaw = mostDue();
          if (flaw) { spotOf(flaw, scratch); strike(scratch.x, scratch.z, flaw); }
        },
      });
      if (options.thermometer) hud.showThermometer(HAMMER.cold);
      hud.say('Tap each flaw as its ring closes on it.');
    },
    leave() {
      on = false;
      phase = 'idle';
      work.visible = false;
      tool.visible = false;
      halo.level = 0;
      halo.update();
    },
    update(dt, time, still, active) {
      if (!active) return;
      let warmth = warmthOf(order);

      if (phase === 'work') {
        clock += dt;
        order.seconds += dt;
        coolBy(order, HAMMER.cool * dt);
        warmth = warmthOf(order);
        const cold = warmth < HAMMER.cold;
        if (cold !== wasCold) {
          wasCold = cold;
          hud.reheat({ urgent: cold });
          if (cold) hud.say('Too cold to shape. Reheat it.');
        }
        // A ring that closes and is left alone is a flaw left in.
        const late = strikeWindow(warmth, options.heavy ? HAMMER.heavy : 1) * HAMMER.weak;
        for (const flaw of flaws) if (!flaw.kind && clock > flaw.at + late) resolve(flaw, 'miss');
        if (ending < 0 && swing < 0 && flaws.every((flaw) => flaw.kind)) ending = 0.55;
      } else if (phase === 'reheat') {
        // Off to the fire and back. The clock keeps running; the rings wait.
        reheating += dt;
        order.seconds += dt;
        const total = HAMMER.reheatSeconds;
        if (!reheated && reheating >= total / 2) {
          reheated = true;
          heatTo(order, HAMMER.reheatTo);
        }
        const away = Math.min(smooth(reheating / 0.55), smooth((total - reheating) / 0.55));
        if (still) {
          work.visible = reheating < 0.1 || reheating > total - 0.1;
          work.position.copy(home);
        } else {
          work.position.set(home.x - away * 3.6, home.y + away * 0.35, home.z);
        }
        if (reheating >= total) {
          phase = 'work';
          work.visible = true;
          work.position.copy(home);
          wasCold = false;
          // Give the next ring time to be read again.
          const waiting = flaws.filter((flaw) => !flaw.kind);
          if (waiting.length) {
            const push = Math.max(0, clock + 0.9 - waiting[0].at);
            for (const flaw of waiting) flaw.at += push;
          }
          hud.reheat({});
          ctx.sound.play('puff', { level: 0.9 });
          hud.say('Hot again. Tap each flaw as its ring closes on it.');
          scratch.copy(home).y += half;
          sparks.emit(scratch, 10, { heat: 0.8, speed: 1.6 });
        }
        warmth = warmthOf(order);
      }

      if (ending >= 0) {
        ending -= dt;
        if (ending < 0 && phase === 'work') finish();
      }

      // Hammer: down fast, a beat on the metal, then back up to rest.
      if (swing >= 0) {
        const before = swing;
        swing += dt;
        if (swing < IMPACT) {
          const t = swing / IMPACT;
          tool.position.lerpVectors(strikeFrom, strikeTo, t);
          tool.rotation.z = RAISED * (1 - t * t);
        } else {
          tool.position.copy(strikeTo);
          tool.rotation.z = 0;
          if (before < IMPACT && pending) land();
          if (swing > IMPACT + 0.09) swing = -1;
        }
      } else {
        tool.position.lerp(rest, Math.min(1, dt * 9));
        tool.rotation.z += (RAISED * 0.6 - tool.rotation.z) * Math.min(1, dt * 9);
      }

      // The casting squashes under each blow and springs back.
      squash = Math.max(0, squash - dt * 6);
      const press = still ? 0 : squash * squash;
      piece.scale.set(SIZE * (1 + press * 0.07), SIZE * (1 - press * 0.3), SIZE * (1 + press * 0.07));
      piece.position.y = -half * press * 0.3;

      // Flaws and their rings.
      let ring = 0;
      const showRings = phase === 'work';
      for (let i = 0; i < MAX_FLAWS; i += 1) {
        const flaw = flaws[i];
        const size = flaw && clock >= flaw.at - HAMMER.approach ? flaw.shown : 0;
        if (size > 0) spotOf(flaw, scratch);
        matrix.makeScale(size, size, size);
        matrix.setPosition(scratch.x, scratch.y, scratch.z);
        marks.setMatrixAt(i, matrix);
        if (flaw && showRings && live(flaw) && ring < RINGS) {
          const ahead = (flaw.at - clock) / HAMMER.approach;
          const wide = ahead > 0 ? 1 + ahead * 1.7 : Math.max(0.6, 1 + ahead * 1.2);
          matrix.makeScale(wide, 1, wide);
          matrix.setPosition(scratch.x, scratch.y + 0.004, scratch.z);
          rings.setMatrixAt(ring, matrix);
          ring += 1;
        }
      }
      matrix.makeScale(0, 0, 0);
      for (; ring < RINGS; ring += 1) rings.setMatrixAt(ring, matrix);
      marks.instanceMatrix.needsUpdate = true;
      rings.instanceMatrix.needsUpdate = true;

      // The iron glows by its warmth and fades to bare steel as it cools.
      setIron(hot, warmth);
      haloColor.copy(hot.emissive).multiplyScalar(HOT.halo);
      forge.position.set(work.position.x - 0.1, work.position.y + 0.5, work.position.z + 0.55);
      forge.intensity = FORGE.anvil.base + warmth * FORGE.anvil.warm;
      moltenColor(FORGE.cool + warmth * (FORGE.hot - FORGE.cool), forge.color);
      halo.position.set(work.position.x, work.position.y + 0.1, work.position.z + 0.3);
      halo.level = warmth * 0.8;
      moltenColor(HOT.ironFrom + warmth * HOT.ironSpan, halo.color);
      halo.update();

      const text = clockText(order.seconds);
      if (text !== shown) { shown = text; hud.clock(text); }
      if (options.thermometer && phase !== 'done') hud.warmth(warmth);
    },
  };
}
