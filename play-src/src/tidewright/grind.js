// Station 4, Grind: hold the crown against the wheel and drag along it to
// rock the edge across the stone. Drag up or down to change the lean; the
// sparks fly level when the lean is true, and swing up or down when it is
// not. Stamps Edge.

import * as THREE from 'three';
import { MATERIALS, FORGE, GROUND, GRIT, moltenColor, addOutline } from './look.js';
import { anchorCrown, crownBand, grindstone, CROWN, WHEEL } from './parts.js';
import {
  GRIND, newEdge, trueLean, leanError, sparkTilt, sparkWord, stepGrind, edgeDone, cellQuality, cellDone, cellAt, scoreGrind,
  tierOf, clockText,
} from './order.js';

const SIZE = 0.58;
const REACH = CROWN.radius * SIZE;
const TOP = WHEEL.axle + WHEEL.r;
const SWING = (CROWN.to - CROWN.from) / 2;

export const GRIND_SHOT = {
  target: [WHEEL.x + 0.22, 1.5, WHEEL.z],
  frameW: 2.6,
  frameH: 3.0,
  elev: 0.14,
  yaw: 0.1,
  tall: { target: [WHEEL.x + 0.14, 1.5, WHEEL.z], frameW: 2.15, frameH: 3.0, elev: 0.14, yaw: 0.08 },
};

// When the edge is done the piece is held up to the light, clear of the card.
const GROUND_SHOT = {
  ...GRIND_SHOT,
  target: [WHEEL.x + 0.1, 1.5, WHEEL.z],
  frameW: 2.2,
  frameH: 3.2,
  tall: { target: [WHEEL.x + 0.05, 1.5, WHEEL.z], frameW: 2.3, frameH: 3.0, elev: 0.14, yaw: 0.08 },
};

export function buildGrind(ctx) {
  const { stage, room, glow, sparks, hud, options } = ctx;
  const { scene, canvas } = stage;
  const forge = room.lights.forge;
  const raw = new THREE.Color(GROUND.raw);
  const dull = new THREE.Color(GROUND.dull);
  const keen = new THREE.Color(GROUND.keen);
  const tint = new THREE.Color();
  const spot = new THREE.Vector3();

  const stone = new THREE.Mesh(grindstone(), MATERIALS.paint);
  stone.position.set(WHEEL.x, WHEEL.axle, WHEEL.z);
  stone.castShadow = true;
  stone.receiveShadow = true;
  scene.add(stone);

  // The piece pivots where it meets the stone: leaning tips it about that
  // point, and rocking turns it about the centre of the crown's arc.
  const hold = new THREE.Group();
  hold.position.set(WHEEL.x, TOP, WHEEL.z);
  hold.visible = false;
  const piece = new THREE.Mesh(anchorCrown(), MATERIALS.paint);
  piece.scale.setScalar(SIZE);
  piece.position.y = REACH;
  piece.castShadow = true;
  addOutline(piece);
  const band = new THREE.Mesh(crownBand(GRIND.cells), MATERIALS.flat);
  piece.add(band);
  hold.add(piece);
  scene.add(hold);
  const bandColor = band.geometry.attributes.color;
  const halo = glow.source({ size: 0.9 });
  const contact = new THREE.Vector3(WHEEL.x + 0.03, TOP + 0.015, WHEEL.z + WHEEL.thick / 2);

  let on = false;
  let phase = 'idle';
  let order = null;
  let edge = null;
  let along = 0.5;
  let lean = 0.5;
  let pressing = false;
  let keyHeld = false;
  let grab = null;
  let touch = 0;
  let owed = 0;
  let word = '';
  let cutting = 0;
  let started = false;
  let lastCell = -1;
  let shownCell = -1;

  const reachPx = () => Math.min(canvas.clientWidth * 0.7, 440);
  const leanPx = () => Math.min(canvas.clientHeight * 0.45, 300);
  const clamp = (value) => Math.max(0, Math.min(1, value));

  function paintCell(cell) {
    const total = edge ? edge.good[cell] + edge.bad[cell] : 0;
    tint.copy(raw);
    if (total > 0) tint.lerp(dull.clone().lerp(keen, cellQuality(edge, cell)), Math.min(1, total));
    for (let i = cell * 6; i < cell * 6 + 6; i += 1) bandColor.setXYZ(i, tint.r, tint.g, tint.b);
    bandColor.needsUpdate = true;
  }

  function finish() {
    phase = 'done';
    pressing = false;
    grab = null;
    const quality = scoreGrind(edge);
    const tier = tierOf(quality);
    order.passport.edge = quality;
    const fine = edge.good.filter((good, cell) => cellQuality(edge, cell) >= 0.65).length;
    hud.hideGrind();
    ctx.sound.hold('grind', 0);
    ctx.sound.play('verdict', { tier: tier.id });
    hud.chip('', '');
    hud.say(`${tier.label} edge.`);
    stage.setShot(GROUND_SHOT);
    sparks.emit(contact, tier.id === 'perfect' ? 30 : 12, { heat: 0.8, speed: 2.2, lift: 1.4 });
    if (tier.id === 'perfect') stage.hitstop();
    ctx.finish({
      title: `${tier.label} edge`,
      line: `${fine} of ${GRIND.cells} lengths of the edge cut true. ${clockText(order.seconds)} on the clock.`,
    });
  }

  canvas.addEventListener('pointerdown', (event) => {
    if (!on || phase !== 'grind' || event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    grab = { id: event.pointerId, x: event.clientX, y: event.clientY, along, lean };
    pressing = true;
    started = true;
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!grab || event.pointerId !== grab.id) return;
    // Sideways rocks the crown along the stone; up and down changes the lean.
    const wantAlong = grab.along + (event.clientX - grab.x) / reachPx();
    const wantLean = grab.lean - (event.clientY - grab.y) / leanPx();
    along = clamp(wantAlong);
    lean = clamp(wantLean);
    // Past either end the grip slides, so turning back answers at once.
    grab.x += (wantAlong - along) * reachPx();
    grab.y -= (wantLean - lean) * leanPx();
  });
  const letGo = (event) => {
    if (!grab || (event.pointerId !== undefined && event.pointerId !== grab.id)) return;
    grab = null;
    pressing = false;
  };
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(type, letGo);
  window.addEventListener('blur', letGo);

  if (stage.debug) {
    stage.debug.grind = {
      reachPx,
      leanPx,
      state: () => ({
        phase, along, lean, want: edge ? trueLean(edge, along) : 0.5,
        cells: edge ? edge.good.map((good, cell) => good + edge.bad[cell]) : [],
        score: edge ? scoreGrind(edge) : 0,
      }),
      // The lean that cuts true at any point of the edge.
      trueAt: (where) => (edge ? trueLean(edge, where) : 0.5),
    };
  }

  return {
    shot: GRIND_SHOT,
    enter(incoming) {
      on = true;
      order = incoming;
      phase = 'grind';
      edge = newEdge(order);
      along = 0.5; lean = 0.5;
      pressing = false; keyHeld = false; grab = null; touch = 0; owed = 0; word = ''; cutting = 0; started = false;
      lastCell = -1; shownCell = -1;
      for (let cell = 0; cell < GRIND.cells; cell += 1) paintCell(cell);
      hold.visible = true;
      forge.decay = FORGE.decay;
      forge.distance = FORGE.reach;
      forge.position.set(contact.x + 0.35, contact.y + 0.25, contact.z + 0.6);
      hud.showGrind(GRIND.cells, {
        // From the keyboard: arrows rock and lean, and the piece stays on the
        // stone for as long as the pad is held down.
        onNudge(dx, dy) { along = clamp(along + dx * 0.012); lean = clamp(lean + dy * 0.012); started = true; },
        onHold(down) { keyHeld = down; if (down) started = true; },
      });
      if (options.guide) hud.showLean();
      hud.say('Drag along the crown to grind its edge. Drag up or down until the sparks fly level.');
    },
    leave() {
      on = false;
      phase = 'idle';
      ctx.sound.hold('grind', 0);
      hold.visible = false;
      halo.level = 0;
      halo.update();
    },
    update(dt, time, still, active) {
      if (!active) return;
      const down = phase === 'grind' && (pressing || keyHeld);
      let cut = 0;
      let error = 0;
      let quality = 0;

      touch += ((down ? 1 : 0) - touch) * Math.min(1, dt * 16);
      if (phase === 'grind') {
        if (started) order.seconds += dt;
        error = leanError(edge, along, lean);
        if (down && touch > 0.7) {
          const step = stepGrind(edge, { along, lean, dt });
          cut = step.off;
          quality = step.quality;
          if (cut > 0) {
            paintCell(step.cell);
            hud.cell(step.cell, edge.good[step.cell] + edge.bad[step.cell], cellQuality(edge, step.cell));
          }
          // Which way the sparks are going, in words as well.
          const now = cellDone(edge, step.cell) && cut === 0 ? 'done' : sparkWord(error);
          if (now !== word) {
            word = now;
            if (now === 'done') hud.chip('check', 'This length is done');
            else hud.chip(now === 'level' ? 'level' : now === 'high' ? 'up' : 'down', `Sparks ${now}`);
          }
        } else if (word) {
          word = '';
          hud.chip('', '');
        }
        const cell = cellAt(along);
        if (cell !== shownCell) { shownCell = cell; hud.cellOn(cell); }
        if (options.guide) hud.lean(trueLean(edge, along), lean);
        if (edgeDone(edge)) finish();
      }

      // Sparks leave the top of the stone the way it turns, swung up or down
      // by how far off the lean is.
      cutting += ((cut > 0 ? 1 : 0) - cutting) * Math.min(1, dt * 10);
      // The stone sings higher the truer the lean, and drops to a murmur
      // over a length that is already done.
      const off = Math.min(1, Math.abs(error) / (GRIND.level * 4));
      ctx.sound.hold('grind', down && touch > 0.7 ? (cut > 0 ? 1 : 0.3) : 0, 1.3 - 0.6 * off);
      if (down && touch > 0.7) {
        const rate = cut > 0 ? (still ? GRIT.quietRate : GRIT.rate) : GRIT.doneRate;
        owed += rate * dt;
        if (owed >= 1) {
          const angle = sparkTilt(error) * GRIT.turn + GRIT.rise;
          sparks.stream(contact, Math.floor(owed), {
            x: Math.cos(angle), y: Math.sin(angle), z: 0.12,
            speed: cut > 0 ? GRIT.speed : GRIT.speed * 0.45,
            heat: cut > 0 ? 0.5 + quality * 0.45 : 0.28,
          });
          owed %= 1;
        }
        if (cut > 0 && cellAt(along) !== lastCell) lastCell = cellAt(along);
      }

      // The piece: rocked along the crown, tipped by the lean, lifted clear
      // of the stone when let go.
      const rock = (0.5 - along) * 2 * SWING;
      const settle = Math.min(1, dt * (phase === 'done' ? 4 : 20));
      piece.rotation.z += ((phase === 'done' ? 0 : rock) - piece.rotation.z) * settle;
      hold.rotation.x += ((phase === 'done' ? 0 : (lean - 0.5) * 0.7) - hold.rotation.x) * settle;
      const lift = phase === 'done' ? 0.34 : (1 - touch) * 0.07;
      const chatter = cut > 0 && !still ? Math.sin(time * 71) * 0.0035 : 0;
      hold.position.y += (TOP + lift - hold.position.y) * Math.min(1, dt * (phase === 'done' ? 3 : 30));
      piece.position.y = REACH + chatter;

      if (!still) stone.rotation.z -= dt * GRIT.spin;

      forge.intensity = cutting * FORGE.grind.cut * (still ? 1 : 0.85 + Math.sin(time * 37) * 0.15);
      moltenColor(FORGE.grind.heat, forge.color);
      spot.copy(contact);
      halo.position.set(spot.x + 0.1, spot.y + 0.03, spot.z + 0.1);
      halo.level = cutting * 0.55;
      moltenColor(0.55, halo.color);
      halo.update();
    },
  };
}
