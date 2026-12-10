// Tidewright's shared parts library. Every model is built here in code from
// primitives, lathes and extrusions. A part is a list of plain geometries that
// carry position, normal and a per-vertex color, so any set of parts welds
// into one mesh and one draw call.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PALETTE, MOLTEN, SHADE } from './look.js';

const scratch = new THREE.Color();
const DEG = Math.PI / 180;

export function paint(source, hex) {
  const geometry = source.index ? source.toNonIndexed() : source;
  geometry.deleteAttribute('uv');
  geometry.clearGroups();
  scratch.setHex(hex);
  const count = geometry.attributes.position.count;
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    colors[i * 3] = scratch.r;
    colors[i * 3 + 1] = scratch.g;
    colors[i * 3 + 2] = scratch.b;
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geometry;
}

export const weld = (parts) => mergeGeometries(parts, false);

const box = (w, h, d, hex) => paint(new THREE.BoxGeometry(w, h, d), hex);
const cyl = (top, bottom, h, sides, hex) => paint(new THREE.CylinderGeometry(top, bottom, h, sides), hex);
const ball = (r, hex) => paint(new THREE.IcosahedronGeometry(r, 1), hex);
const ring = (r, tube, hex, sides = 6, around = 14) => paint(new THREE.TorusGeometry(r, tube, sides, around), hex);
const lathe = (profile, sides, hex) => paint(new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), sides), hex);
const at = (geometry, x, y, z) => geometry.translate(x, y, z);

// Turns a finished part about its own origin, then sets it down.
export function place(parts, { x = 0, y = 0, z = 0, ry = 0, scale = 1 } = {}) {
  for (const geometry of parts) {
    if (scale !== 1) geometry.scale(scale, scale, scale);
    if (ry) geometry.rotateY(ry);
    geometry.translate(x, y, z);
  }
  return parts;
}

// Admiralty-pattern anchor, crown at the origin, about 2.2 tall. Returned as
// one geometry because it is a hero object and moves on its own.
export function anchor() {
  // One outline for arms, flukes, shank and eye, so no faces overlap. It runs
  // anticlockwise from the left arm tip: under the crown, up the right fluke,
  // back along the inside of the arm, up and around the eye, and down again.
  const OUTER = { y: 0.15, r: 0.9 };
  const INNER = { y: 0.3, r: 0.78 };
  const EYE = { y: 1.05, r: 0.17 };
  const shankX = (y) => 0.1 - (0.034 * (y + 0.6)) / 1.58;
  // Where the shank's right edge meets a circle centred on the shank.
  const meet = (circle) => {
    let y = circle.y - circle.r;
    for (let i = 0; i < 6; i += 1) y = circle.y - Math.sqrt(circle.r * circle.r - shankX(y) ** 2);
    return Math.atan2(y - circle.y, shankX(y));
  };
  const crown = meet(INNER);
  const neck = meet(EYE);
  // The fluke's inner barb rejoins the inside of the arm at this angle.
  const barb = 329 * DEG;

  // Inside corners are rounded off: a sharp one folds the outline hull over
  // on itself and leaves ink specks on the face.
  const on = (circle, angle) => [Math.cos(angle) * circle.r, circle.y + Math.sin(angle) * circle.r];
  const ROUND = 0.11;
  const crownTurn = ROUND / INNER.r;
  const NECK = 0.05;
  const neckTurn = NECK / EYE.r;
  const barbTurn = 0.07 / INNER.r;
  const crownAt = on(INNER, crown);
  const neckAt = on(EYE, neck);
  const barbAt = on(INNER, barb);
  const flukeSteps = [
    ['line', 0.96, -0.225],
    ['curve', 1.035, -0.25, 1.04, -0.15],
    ['curve', 1.065, 0.15, 0.985, 0.38],
    ['curve', 0.975, 0.445, 0.93, 0.4],
    ['curve', 0.68, 0.24, 0.52, -0.01],
    ['curve', 0.495, -0.055, 0.56, -0.07],
    ['line', 0.602, -0.082],
    ['curve', barbAt[0], barbAt[1], ...on(INNER, barb - barbTurn)],
  ];

  const outline = new THREE.Shape();
  outline.absarc(0, OUTER.y, OUTER.r, 200 * DEG, 340 * DEG, false);
  // Right fluke, then along the inside of the right arm to the shank.
  for (const [kind, ...n] of flukeSteps) {
    if (kind === 'line') outline.lineTo(n[0], n[1]);
    else outline.quadraticCurveTo(n[0], n[1], n[2], n[3]);
  }
  outline.absarc(0, INNER.y, INNER.r, barb - barbTurn, crown + crownTurn + Math.PI * 2, true);
  outline.quadraticCurveTo(crownAt[0], crownAt[1], shankX(crownAt[1] + ROUND), crownAt[1] + ROUND);
  // Up the shank, around the eye, and down the other side.
  outline.lineTo(shankX(neckAt[1] - NECK), neckAt[1] - NECK);
  outline.quadraticCurveTo(neckAt[0], neckAt[1], ...on(EYE, neck + neckTurn));
  outline.absarc(0, EYE.y, EYE.r, neck + neckTurn, Math.PI - neck - neckTurn, false);
  outline.quadraticCurveTo(-neckAt[0], neckAt[1], -shankX(neckAt[1] - NECK), neckAt[1] - NECK);
  outline.lineTo(-shankX(crownAt[1] + ROUND), crownAt[1] + ROUND);
  outline.quadraticCurveTo(-crownAt[0], crownAt[1], ...on(INNER, Math.PI - crown - crownTurn));
  outline.absarc(0, INNER.y, INNER.r, Math.PI - crown - crownTurn, Math.PI * 3 - barb + barbTurn, true);
  // Left fluke: the right one mirrored and walked backwards.
  for (let i = flukeSteps.length - 1; i > 0; i -= 1) {
    const step = flukeSteps[i];
    const prev = flukeSteps[i - 1];
    const x = -prev[prev.length - 2];
    const y = prev[prev.length - 1];
    if (step[0] === 'line') outline.lineTo(x, y);
    else outline.quadraticCurveTo(-step[1], step[2], x, y);
  }
  outline.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, EYE.y, 0.055, 0, Math.PI * 2, true);
  outline.holes.push(hole);

  const body = new THREE.ExtrudeGeometry(outline, {
    depth: 0.18,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.03,
    bevelSegments: 2,
    curveSegments: 10,
  });
  body.translate(0, 0, -0.09);

  const parts = [paint(body, PALETTE.steel)];

  // The stock crosses the shank at right angles to the arms.
  parts.push(at(cyl(0.07, 0.07, 1.5, 6, SHADE.wood).rotateX(Math.PI / 2), 0, 0.78, 0));
  for (const z of [-0.6, -0.2, 0.2, 0.6]) {
    parts.push(at(cyl(0.088, 0.088, 0.07, 6, PALETTE.iron).rotateX(Math.PI / 2), 0, 0.78, z));
  }
  for (const z of [-0.78, 0.78]) parts.push(at(ball(0.11, PALETTE.iron), 0, 0.78, z));

  // The ring hangs through the eye, edge-on to the arms.
  parts.push(at(ring(0.19, 0.04, PALETTE.iron).rotateY(Math.PI / 2), 0, 1.225, 0));

  const geometry = weld(parts);
  geometry.translate(0, 0.75, 0);
  return geometry;
}

// Bench top sits at y = 1.03.
export const BENCH_TOP = 1.03;

export function workbench() {
  const parts = [];
  const planks = [SHADE.wood, SHADE.woodLight, SHADE.wood];
  planks.forEach((hex, i) => parts.push(at(box(3.4, 0.14, 0.42, hex), 0, 0.96, -0.44 + i * 0.44)));
  for (const z of [-0.52, 0.52]) parts.push(at(box(3.1, 0.18, 0.06, SHADE.woodDark), 0, 0.8, z));
  for (const x of [-1.45, 1.45]) {
    for (const z of [-0.5, 0.5]) parts.push(at(box(0.16, 0.89, 0.16, SHADE.woodDark), x, 0.445, z));
    parts.push(at(box(0.1, 0.08, 0.9, SHADE.woodDark), x, 0.26, 0));
  }
  parts.push(at(box(2.9, 0.08, 0.1, SHADE.woodDark), 0, 0.26, 0));
  // Iron straps at the front corners.
  for (const x of [-1.62, 1.62]) parts.push(at(box(0.18, 0.2, 0.05, PALETTE.iron), x, 0.95, 0.66));
  return parts;
}

export function hammer(where) {
  const parts = [
    cyl(0.034, 0.042, 0.72, 6, SHADE.woodDark).rotateZ(Math.PI / 2),
    at(box(0.17, 0.17, 0.38, PALETTE.iron), 0.3, 0, 0),
    at(box(0.19, 0.19, 0.06, PALETTE.steel), 0.3, 0, 0.2),
  ];
  for (const geometry of parts) geometry.translate(0, 0.085, 0);
  return place(parts, where);
}

export function ropeCoil(where) {
  const parts = [0, 1, 2].map((i) => at(ring(0.21 - i * 0.012, 0.045, SHADE.rope, 5, 12).rotateX(Math.PI / 2), 0, 0.045 + i * 0.078, 0));
  return place(parts, where);
}

export function buoy(where, hex = PALETTE.coral) {
  const parts = [
    lathe([[0, 0], [0.09, 0.02], [0.15, 0.11], [0.15, 0.2], [0.09, 0.3], [0, 0.32]], 8, hex),
    at(cyl(0.156, 0.156, 0.06, 8, PALETTE.sand), 0, 0.155, 0),
  ];
  return place(parts, where);
}

export function ingots(where) {
  const bar = () => paint(new THREE.CylinderGeometry(0.075, 0.105, 0.09, 4).rotateY(Math.PI / 4).scale(1.9, 1, 0.8), PALETTE.steel);
  const parts = [at(bar(), -0.16, 0.045, 0), at(bar(), 0.16, 0.045, 0), at(bar(), 0, 0.135, 0)];
  return place(parts, where);
}

export function paintPot(where, hex = PALETTE.coral) {
  const parts = [
    lathe([[0, 0], [0.11, 0], [0.12, 0.18], [0.1, 0.2]], 8, PALETTE.iron),
    at(cyl(0.1, 0.1, 0.02, 8, hex), 0, 0.2, 0),
  ];
  return place(parts, where);
}

export function bucket(where) {
  const parts = [
    lathe([[0, 0], [0.17, 0], [0.22, 0.36], [0.2, 0.36], [0.16, 0.03], [0, 0.03]], 8, PALETTE.iron),
    at(ring(0.215, 0.018, PALETTE.steel, 4, 8).rotateX(Math.PI / 2), 0, 0.33, 0),
  ];
  return place(parts, where);
}

export function barrel(where) {
  const parts = [
    lathe([[0, 0], [0.3, 0], [0.38, 0.3], [0.38, 0.6], [0.3, 0.9], [0, 0.9]], 10, SHADE.woodDark),
    at(cyl(0.375, 0.345, 0.07, 10, PALETTE.iron), 0, 0.2, 0),
    at(cyl(0.345, 0.375, 0.07, 10, PALETTE.iron), 0, 0.7, 0),
  ];
  return place(parts, where);
}

// A lantern cage. The lit parts glow; `flat` holds the flame.
export function lantern(where) {
  const lit = [
    at(cyl(0.012, 0.012, 0.5, 4, PALETTE.iron), 0, 0.67, 0),
    // The arm it hangs from reaches back to the wall beam.
    at(box(0.05, 0.05, 0.34, PALETTE.iron), 0, 0.93, -0.14),
    at(cyl(0.03, 0.17, 0.12, 6, PALETTE.iron), 0, 0.37, 0),
    at(cyl(0.16, 0.13, 0.05, 6, PALETTE.iron), 0, 0.025, 0),
  ];
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    lit.push(at(cyl(0.012, 0.012, 0.28, 4, PALETTE.iron), Math.cos(a) * 0.14, 0.18, Math.sin(a) * 0.14));
  }
  const flat = [
    at(cyl(0.085, 0.085, 0.2, 6, MOLTEN.mid), 0, 0.17, 0),
    at(cyl(0.045, 0.045, 0.21, 6, MOLTEN.core), 0, 0.17, 0),
  ];
  return { lit: place(lit, where), flat: place(flat, where) };
}

// The forge room: plank floor, plank wall, a beam, a window onto the bay on
// the right and a porthole up high. `flat` holds the sky and the sea.
export function room() {
  const lit = [];
  const flat = [];
  // The room runs from x = -10.5 to 7.7. The furnace stands at its left end.
  const width = 18.6, mid = -1.24;
  for (let i = 0; i < 11; i += 1) {
    lit.push(at(box(width, 0.1, 0.78, i % 2 ? SHADE.floorA : SHADE.floorB), mid, -0.05, -1.3 + i * 0.8));
  }
  for (let i = 0; i < 29; i += 1) {
    lit.push(at(box(0.6, 8, 0.1, i % 2 ? SHADE.wallA : SHADE.wallB), -9.92 + i * 0.62, 4, -1.7));
  }
  lit.push(at(box(width, 0.2, 0.2, SHADE.beam), mid, 3.72, -1.55));
  lit.push(at(box(width, 0.16, 0.08, SHADE.beam), mid, 0.08, -1.62));

  // Window, right of the bench.
  const wx = 2.55, wy = 2.5;
  lit.push(at(box(1.24, 1.5, 0.08, SHADE.woodDark), wx, wy, -1.63));
  flat.push(at(box(1.0, 0.76, 0.02, PALETTE.seafoam), wx, wy + 0.25, -1.585));
  flat.push(at(box(1.0, 0.5, 0.02, PALETTE.teal), wx, wy - 0.38, -1.585));
  flat.push(at(cyl(0.13, 0.13, 0.02, 12, PALETTE.sand).rotateX(Math.PI / 2), wx + 0.25, wy + 0.3, -1.578));
  lit.push(at(box(0.07, 1.26, 0.07, SHADE.wood), wx, wy, -1.56));
  lit.push(at(box(1.0, 0.07, 0.07, SHADE.wood), wx, wy + 0.02, -1.56));
  lit.push(at(box(1.3, 0.08, 0.22, SHADE.wood), wx, wy - 0.7, -1.55));

  // Porthole, high on the wall. It fills the tall frame on a phone.
  const py = 4.62;
  lit.push(at(ring(0.36, 0.07, PALETTE.iron, 6, 18), 0, py, -1.62));
  const sky = paint(new THREE.CircleGeometry(0.36, 18, 0, Math.PI), PALETTE.seafoam);
  const sea = paint(new THREE.CircleGeometry(0.36, 18, Math.PI, Math.PI), PALETTE.teal);
  flat.push(at(sky, 0, py - 0.05, -1.63), at(sea, 0, py - 0.05, -1.63));

  // Shelf, left of the bench.
  const sx = -2.55, sy = 2.45;
  lit.push(at(box(1.3, 0.07, 0.34, SHADE.wood), sx, sy, -1.48));
  for (const dx of [-0.48, 0.48]) lit.push(at(box(0.06, 0.24, 0.28, PALETTE.iron), sx + dx, sy - 0.15, -1.5));
  lit.push(...paintPot({ x: sx - 0.4, y: sy + 0.035, z: -1.47 }));
  lit.push(...paintPot({ x: sx - 0.1, y: sy + 0.035, z: -1.45, scale: 0.85 }, PALETTE.teal));
  lit.push(...buoy({ x: sx + 0.36, y: sy + 0.035, z: -1.47 }, PALETTE.seafoam));

  // Rope on a peg.
  lit.push(at(cyl(0.03, 0.03, 0.2, 6, SHADE.woodDark).rotateX(Math.PI / 2), -1.0, 4.82, -1.56));
  lit.push(at(ring(0.24, 0.05, SHADE.rope, 5, 14), -1.0, 4.6, -1.56));
  lit.push(at(ring(0.21, 0.05, SHADE.rope, 5, 14), -0.98, 4.57, -1.5));

  return { lit, flat };
}

// The furnace: a stone hearth with an open firebox under an iron hood. Built
// around its own origin (centre of the hearth, on the floor) and set down by
// the room. `coals` is left unpainted because it takes one live color.
export const FURNACE = { x: -5.2, z: -0.7, top: 0.86, bellowsTurn: -1.18 };

export function furnace() {
  const lit = [];
  const top = FURNACE.top;
  const course = (y, widths, flip) => {
    let x = -0.95;
    widths.forEach((w, i) => {
      lit.push(at(box(w - 0.025, 0.35, 1.3, (i + flip) % 2 ? SHADE.stone : SHADE.stoneDark), x + w / 2, y + 0.185, 0));
      x += w;
    });
  };
  course(0, [0.63, 0.64, 0.63], 0);
  course(0.37, [0.33, 0.62, 0.62, 0.33], 1);
  lit.push(at(box(2.04, 0.12, 1.4, SHADE.stoneDark), 0, top - 0.06, 0));

  // Firebox: back wall, two cheeks, sooty lining, lintel.
  lit.push(at(box(1.9, 1.2, 0.22, SHADE.stoneDark), 0, top + 0.6, -0.54));
  for (const side of [-1, 1]) {
    lit.push(at(box(0.28, 0.59, 1.3, SHADE.stone), side * 0.81, top + 0.3, 0));
    lit.push(at(box(0.28, 0.59, 1.3, SHADE.stoneDark), side * 0.81, top + 0.9, 0));
    lit.push(at(box(0.03, 1.2, 1.0, SHADE.soot), side * 0.66, top + 0.6, -0.12));
  }
  lit.push(at(box(1.34, 1.2, 0.03, SHADE.soot), 0, top + 0.6, -0.42));
  lit.push(at(box(2.04, 0.18, 1.4, SHADE.stoneDark), 0, top + 1.29, 0));

  // Hood and chimney.
  const hood = new THREE.CylinderGeometry(0.36, 1.4, 0.85, 4).rotateY(Math.PI / 4).scale(1, 1, 0.68);
  lit.push(at(paint(hood, PALETTE.iron), 0, top + 1.38 + 0.425, 0));
  lit.push(at(box(2.0, 0.07, 1.36, PALETTE.steel), 0, top + 1.41, 0));
  lit.push(at(box(0.5, 6.4, 0.34, PALETTE.iron), 0, top + 2.2 + 3.2, 0));

  // Coal bed, dead coals, and the pipe the bellows blows through.
  lit.push(at(box(1.32, 0.08, 1.0, SHADE.soot), 0, top + 0.04, 0));
  const dead = [[-0.5, 0.12], [-0.36, -0.26], [0.46, 0.16], [0.52, -0.22], [-0.16, 0.38], [0.22, 0.4], [-0.56, -0.08], [0.06, -0.38], [0.36, 0.42]];
  dead.forEach(([x, z], i) => lit.push(at(paint(new THREE.IcosahedronGeometry(0.09 + (i % 3) * 0.015, 0), SHADE.coal), x, top + 0.13, z)));
  lit.push(at(cyl(0.06, 0.06, 0.5, 6, PALETTE.iron).rotateZ(Math.PI / 2), 0.9, top + 0.22, 0.2));

  const live = [[-0.42, 0.3], [0.4, 0.3], [-0.24, -0.04], [0.3, -0.02], [-0.02, 0.44], [-0.48, -0.3], [0.5, -0.36], [0.14, -0.3], [-0.3, 0.44]];
  const coals = mergeGeometries(live.map(([x, z], i) => new THREE.IcosahedronGeometry(0.07 + (i % 2) * 0.02, 0).translate(x, top + 0.14, z)), false);

  return { lit, coals, crucibleAt: [0, top + 0.08, 0], pipeEnd: [1.15, top + 0.22, 0.2] };
}

// The crucible, a hero object: a fireclay cup, open at the top.
export function crucible() {
  const cup = lathe([[0, 0], [0.23, 0], [0.31, 0.1], [0.35, 0.44], [0.385, 0.48], [0.34, 0.5], [0.3, 0.44], [0.26, 0.13], [0, 0.11]], 12, SHADE.clay);
  cup.computeVertexNormals();
  return cup;
}

export const CRUCIBLE = { metalRadius: 0.285, empty: 0.14, full: 0.39 };

// Bellows, built around the hinge: the nozzle points down -x, the boards run
// out along +x. `board` swings about the hinge; `leather` is one unit tall
// at the far end and is scaled to fill the gap under the board.
export const BELLOWS = { length: 1.15, open: 0.42, closed: 0.09, nozzle: 0.6 };

export function bellows(height) {
  const L = BELLOWS.length;
  const leg = height - 0.06;
  const fixed = [
    at(box(L, 0.06, 0.62, SHADE.wood), L / 2, -0.03, 0),
    at(box(0.24, 0.16, 0.22, SHADE.woodDark), -0.1, 0.02, 0),
    at(cyl(0.05, 0.07, 0.4, 6, PALETTE.iron).rotateZ(Math.PI / 2), -0.4, 0.02, 0),
    at(box(L - 0.4, 0.07, 0.07, SHADE.woodDark), L / 2 + 0.02, -0.06 - leg * 0.6, 0),
  ];
  for (const x of [0.22, L - 0.18]) {
    for (const z of [-0.24, 0.24]) fixed.push(at(box(0.09, leg, 0.09, SHADE.woodDark), x, -0.06 - leg / 2, z));
    fixed.push(at(box(0.07, 0.07, 0.48, SHADE.woodDark), x, -0.06 - leg * 0.6, 0));
  }
  const board = weld([
    at(box(L, 0.06, 0.62, SHADE.wood), L / 2, 0.03, 0),
    at(box(0.07, 0.07, 0.84, SHADE.woodDark), L - 0.1, 0.095, 0),
    at(box(0.12, 0.025, 0.64, PALETTE.iron), 0.06, 0.07, 0),
  ]);
  const fold = (from, to, hex) => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(L - 0.03, from);
    shape.lineTo(L - 0.03, to);
    shape.closePath();
    return paint(new THREE.ExtrudeGeometry(shape, { depth: 0.54, bevelEnabled: false }).translate(0, 0, -0.27), hex);
  };
  const leather = weld([fold(0, 0.34, PALETTE.coral), fold(0.34, 0.67, SHADE.leatherDark), fold(0.67, 1, PALETTE.coral)]);
  return { fixed, board, leather };
}

// One flame tongue and one lump of ore, white so each instance sets its color.
export function flame() {
  return new THREE.ConeGeometry(0.15, 0.5, 5).translate(0, 0.25, 0);
}

export function oreLump() {
  return paint(new THREE.IcosahedronGeometry(0.1, 0), 0xffffff);
}
