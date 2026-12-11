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

// The anchor's flat outline: arms, flukes, shank and eye. Every anchor part
// starts from it: the finished anchor, the rough casting and the mold.
function anchorShape() {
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

  return outline;
}

function anchorBody() {
  const body = new THREE.ExtrudeGeometry(anchorShape(), {
    depth: 0.18,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.03,
    bevelSegments: 2,
    curveSegments: 10,
  });
  return body.translate(0, 0, -0.09);
}

// Admiralty-pattern anchor, crown at the origin, about 2.2 tall. Returned as
// one geometry because it is a hero object and moves on its own.
export function anchor({ bands = true } = {}) {
  const body = anchorBody();

  const parts = [paint(body, PALETTE.steel)];

  // The stock crosses the shank at right angles to the arms. Its iron bands
  // are a fitting, so an anchor waiting to be rigged goes without them.
  parts.push(at(cyl(0.07, 0.07, 1.5, 6, SHADE.wood).rotateX(Math.PI / 2), 0, 0.78, 0));
  if (bands) parts.push(...stockBands(0.78));
  for (const z of [-0.78, 0.78]) parts.push(at(ball(0.11, PALETTE.iron), 0, 0.78, z));

  // The ring hangs through the eye, edge-on to the arms.
  parts.push(at(ring(0.19, 0.04, PALETTE.iron).rotateY(Math.PI / 2), 0, 1.225, 0));

  const geometry = weld(parts);
  geometry.translate(0, 0.75, 0);
  return geometry;
}

function stockBands(y) {
  return [-0.6, -0.2, 0.2, 0.6].map((z) => at(cyl(0.088, 0.088, 0.07, 6, PALETTE.iron).rotateX(Math.PI / 2), 0, y, z));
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
  // The room runs from x = -10.5 to 9.5. The furnace stands at its left end
  // and the grinding wheel at its right.
  const width = 20, mid = -0.5;
  for (let i = 0; i < 11; i += 1) {
    lit.push(at(box(width, 0.1, 0.78, i % 2 ? SHADE.floorA : SHADE.floorB), mid, -0.05, -1.3 + i * 0.8));
  }
  for (let i = 0; i < 32; i += 1) {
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
export const FURNACE = { x: -7.0, z: -0.7, top: 0.86, bellowsTurn: -1.18 };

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

// The anchor lying flat: shank along x with the crown at -x, arms along z,
// thickness along y. `half` is half its thickness, bevel included.
export const ANCHOR_FLAT = { center: 0.235, halfLength: 0.985, halfWidth: 1.04, half: 0.135 };

const FLAT = new THREE.Matrix4().set(0, 1, 0, -ANCHOR_FLAT.center, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1);

// A point on the upright outline, as [x, z] on the anchor lying flat.
export const anchorFlat = (x, y) => [y - ANCHOR_FLAT.center, x];

// The rough casting: the anchor's body alone, lying flat, before any stock
// or ring is rigged to it. A hero object.
export function anchorBlank() {
  return paint(anchorBody(), PALETTE.steel).applyMatrix4(FLAT);
}

// The outline of the anchor lying flat, as [x, z] pairs.
export function anchorOutline() {
  const points = anchorShape().getPoints(6);
  const last = points[points.length - 1];
  if (last.distanceTo(points[0]) < 1e-6) points.pop();
  return points.map((point) => anchorFlat(point.x, point.y));
}

// Places on the flat anchor where a flaw can show, as [x, z].
export const FLAW_SPOTS = [
  anchorFlat(0, -0.6), anchorFlat(-0.5, -0.47), anchorFlat(0.5, -0.47), anchorFlat(-0.86, 0.08), anchorFlat(0.86, 0.08),
  anchorFlat(0, -0.12), anchorFlat(0, 0.4), anchorFlat(0, 0.86),
];

// The sand mold, on its trolley. The origin is the middle of the mold's top
// face. `fill` is the molten metal's surface, one flat sheet that rises
// through the cavity; the cavity floor slopes, so the sheet spreads from the
// cup end to the far end as it comes up.
export const MOLD = {
  scale: 0.4, anchorX: 0.13, cupX: -0.54, cupR: 0.14, halfX: 0.74, halfZ: 0.56,
  thick: 0.16, deep: 0.145, floor: [0.13, 0.03], top: 0.012, under: 0.44,
};

export function mold() {
  const { scale, anchorX, cupX, cupR, halfX, halfZ, thick, deep, floor, under } = MOLD;
  const points = anchorOutline().map(([x, z]) => new THREE.Vector2(x * scale + anchorX, z * scale));
  const lo = anchorX - ANCHOR_FLAT.halfLength * scale;
  const span = ANCHOR_FLAT.halfLength * scale * 2;
  const flat = (geometry) => geometry.rotateX(-Math.PI / 2);

  const plate = new THREE.Shape();
  plate.moveTo(-halfX, -halfZ);
  plate.lineTo(halfX, -halfZ);
  plate.lineTo(halfX, halfZ);
  plate.lineTo(-halfX, halfZ);
  plate.closePath();
  const cup = new THREE.Path();
  cup.absarc(cupX, 0, cupR, 0, Math.PI * 2, true);
  plate.holes.push(new THREE.Path(points), cup);
  const sand = flat(new THREE.ExtrudeGeometry(plate, { depth: thick, bevelEnabled: false, curveSegments: 8 })).translate(0, -thick, 0);

  // Sloped floor of the cavity, deepest at the cup end.
  const bed = flat(new THREE.ShapeGeometry(new THREE.Shape(points)));
  const spot = bed.attributes.position;
  for (let i = 0; i < spot.count; i += 1) {
    const along = (spot.getX(i) - lo) / span;
    spot.setY(i, -(floor[0] + (floor[1] - floor[0]) * along));
  }
  const cupBed = flat(new THREE.CircleGeometry(cupR, 14)).translate(cupX, -deep, 0);

  const body = [paint(sand, SHADE.sandMold), paint(bed, SHADE.soot), paint(cupBed, SHADE.soot)];
  body[1].computeVertexNormals();
  // Wooden flask around the sand, iron-bound, on four wheels.
  // The flask is a frame, so the cavity looks down onto its own dark floor.
  for (const z of [-halfZ - 0.025, halfZ + 0.025]) body.push(at(box(halfX * 2 + 0.1, thick - 0.03, 0.05, SHADE.wood), 0, -thick / 2 - 0.02, z));
  for (const x of [-halfX - 0.025, halfX + 0.025]) body.push(at(box(0.05, thick - 0.03, halfZ * 2, SHADE.wood), x, -thick / 2 - 0.02, 0));
  body.push(at(box(halfX * 2 + 0.14, 0.12, halfZ * 2 + 0.14, SHADE.woodDark), 0, -thick - 0.06, 0));
  for (const x of [-halfX - 0.03, halfX + 0.03]) {
    for (const z of [-halfZ - 0.03, halfZ + 0.03]) body.push(at(box(0.1, thick + 0.1, 0.1, PALETTE.iron), x, -thick / 2 - 0.05, z));
  }
  for (const x of [-0.48, 0.48]) {
    body.push(at(cyl(0.022, 0.022, 1.0, 6, PALETTE.iron).rotateX(Math.PI / 2), x, -under + 0.07, 0));
    for (const z of [-0.45, 0.45]) body.push(at(cyl(0.07, 0.07, 0.06, 10, PALETTE.iron).rotateX(Math.PI / 2), x, -under + 0.07, z));
  }

  const fill = mergeGeometries([
    flat(new THREE.ShapeGeometry(new THREE.Shape(points))),
    flat(new THREE.CircleGeometry(cupR, 14)).translate(cupX, 0, 0),
  ], false);
  return { body: weld(body), fill };
}

// Where the pour happens. `x` and `z` are the crucible's pivot; the stream
// leaves the lip `lip` further along and the cup rests `cup` beyond that.
export const POUR_SPOT = { x: -4.4, z: 0.2, table: 0.48, rail: 0.03, lip: 0.38, cup: 0.55, drop: 0.8 };
POUR_SPOT.moldTop = POUR_SPOT.table + POUR_SPOT.rail + MOLD.under;
POUR_SPOT.pivotY = POUR_SPOT.moldTop + POUR_SPOT.drop;
POUR_SPOT.moldX = POUR_SPOT.x + POUR_SPOT.lip + POUR_SPOT.cup - MOLD.cupX;

// The low table the mold trolley rolls along, with its two rails. Built
// around the floor under its middle.
export function castingTable(length) {
  const h = POUR_SPOT.table;
  const parts = [];
  [SHADE.wood, SHADE.woodLight, SHADE.wood].forEach((hex, i) => parts.push(at(box(length, 0.1, 0.44, hex), 0, h - 0.05, -0.44 + i * 0.44)));
  for (const x of [-length / 2 + 0.14, length / 2 - 0.14]) {
    for (const z of [-0.52, 0.52]) parts.push(at(box(0.14, h - 0.1, 0.14, SHADE.woodDark), x, (h - 0.1) / 2, z));
    parts.push(at(box(0.08, 0.08, 1.0, SHADE.woodDark), x, 0.16, 0));
  }
  for (const z of [-0.58, 0.58]) parts.push(at(box(length - 0.2, 0.12, 0.05, SHADE.woodDark), 0, h - 0.16, z));
  for (const z of [-0.45, 0.45]) {
    parts.push(at(box(length - 0.06, POUR_SPOT.rail, 0.05, PALETTE.iron), 0, h + POUR_SPOT.rail / 2, z));
    for (const x of [-length / 2 + 0.05, length / 2 - 0.05]) parts.push(at(box(0.05, 0.13, 0.09, PALETTE.iron), x, h + 0.065, z));
  }
  return parts;
}

// The post behind the crucible that carries its tipping arm. Built around the
// floor under the pivot.
export const TIPPER = { post: -0.8, grip: 0.27, lip: [0.385, 0.21] };

export function pourPost() {
  const top = POUR_SPOT.pivotY;
  const z = TIPPER.post;
  return [
    at(box(0.1, top + 0.14, 0.1, PALETTE.iron), 0, (top + 0.14) / 2, z),
    at(box(0.56, 0.07, 0.3, PALETTE.iron), 0, 0.035, z),
    at(box(0.07, 0.5, 0.07, PALETTE.iron).rotateZ(0.5), -0.13, 0.26, z),
    at(box(0.07, 0.5, 0.07, PALETTE.iron).rotateZ(-0.5), 0.13, 0.26, z),
    at(box(0.2, 0.18, 0.16, PALETTE.steel), 0, top, z + 0.03),
  ];
}

// The tipping arm: a ring that grips the crucible, a rod back to the post and
// a lever that swings as the crucible tips. Built around the pivot.
export function tipper() {
  return weld([
    paint(new THREE.TorusGeometry(0.345, 0.032, 6, 16).rotateX(Math.PI / 2), PALETTE.iron),
    at(cyl(0.036, 0.036, 0.42, 6, PALETTE.iron).rotateX(Math.PI / 2), 0, 0, -0.56),
    at(box(0.055, 0.62, 0.055, PALETTE.iron), 0, 0.31, -0.62),
    at(cyl(0.05, 0.05, 0.22, 6, SHADE.wood), 0, 0.68, -0.62),
  ]);
}

// The anvil on its stump. Built around the floor under its middle.
export const ANVIL = { x: 3.9, z: 0.15, top: 1.05, face: [1.3, 0.7] };

export function anvil() {
  const [long, deep] = ANVIL.face;
  return [
    at(cyl(0.5, 0.54, 0.5, 10, SHADE.woodDark), 0, 0.25, 0),
    at(cyl(0.515, 0.515, 0.07, 10, PALETTE.iron), 0, 0.4, 0),
    at(box(0.95, 0.12, 0.62, PALETTE.iron), 0, 0.56, 0),
    at(box(0.56, 0.2, 0.42, PALETTE.iron), 0, 0.72, 0),
    at(box(long, 0.2, deep, PALETTE.iron), 0, 0.92, 0),
    at(box(long, 0.03, deep, SHADE.stone), 0, ANVIL.top - 0.015, 0),
    at(paint(new THREE.ConeGeometry(0.17, 0.52, 8).rotateZ(Math.PI / 2), PALETTE.iron), -long / 2 - 0.25, 0.9, 0),
  ];
}

// The smith's hammer, for striking. Built around the grip end: the handle
// runs along -x and the face sits `reach` along it and `drop` below.
export const STRIKER = { reach: 0.84, drop: 0.2 };

export function striker() {
  return weld([
    at(cyl(0.032, 0.042, 0.84, 6, SHADE.woodDark).rotateZ(Math.PI / 2), -0.42, 0, 0),
    at(box(0.22, 0.34, 0.22, PALETTE.iron), -STRIKER.reach, -0.03, 0),
    at(box(0.235, 0.05, 0.235, PALETTE.steel), -STRIKER.reach, -STRIKER.drop + 0.025, 0),
    at(box(0.235, 0.05, 0.235, PALETTE.steel), -STRIKER.reach, 0.12, 0),
  ]);
}

// A flaw: a jagged pit inside the ring a strike must land on. Lies flat.
export const FLAW = { ring: [0.094, 0.126], closing: [0.1, 0.12] };

export function flawMark() {
  const pit = new THREE.Shape();
  const corners = 10;
  for (let i = 0; i < corners; i += 1) {
    const turn = (i / corners) * Math.PI * 2 + 0.3;
    const r = i % 2 ? 0.022 : 0.058;
    if (i) pit.lineTo(Math.cos(turn) * r, Math.sin(turn) * r);
    else pit.moveTo(Math.cos(turn) * r, Math.sin(turn) * r);
  }
  pit.closePath();
  return weld([
    paint(new THREE.ShapeGeometry(pit), PALETTE.navy),
    paint(new THREE.RingGeometry(FLAW.ring[0], FLAW.ring[1], 22), PALETTE.navy),
  ]).rotateX(-Math.PI / 2);
}

// The ring that closes on a flaw: a white band edged in navy so it shows on
// glowing metal, cold steel and the dark anvil alike. Lies flat.
export function closingRing() {
  const [inner, outer] = FLAW.closing;
  return weld([
    paint(new THREE.RingGeometry(inner - 0.016, inner, 24), PALETTE.navy),
    paint(new THREE.RingGeometry(inner, outer, 24), 0xffffff),
    paint(new THREE.RingGeometry(outer, outer + 0.016, 24), PALETTE.navy),
  ]).rotateX(-Math.PI / 2);
}

// The crown's outer edge, the one that gets ground: an arc of a circle. In
// the upright outline its centre is `center` up the shank. `radius` is to
// the widest part of the bevel, `face` to the edge of the flat front.
export const CROWN = { center: 0.15, radius: 0.93, face: 0.9, from: 200 * DEG, to: 340 * DEG, front: 0.135 };

// The forged anchor standing upright, with its origin at the centre of the
// crown's arc, so turning it rocks the crown along the wheel. A hero object.
export function anchorCrown() {
  return paint(anchorBody(), PALETTE.steel).translate(0, -CROWN.center, 0);
}

// The band along the crown that shows the grind: `cells` quads on the front
// face, each with its own color, to be set as that cell is ground.
export function crownBand(cells) {
  const inner = CROWN.face - 0.13;
  const outer = CROWN.face + 0.012;
  const positions = [];
  for (let i = 0; i < cells; i += 1) {
    const a = CROWN.from + ((CROWN.to - CROWN.from) * i) / cells;
    const b = CROWN.from + ((CROWN.to - CROWN.from) * (i + 1)) / cells;
    const z = CROWN.front + 0.004;
    const corner = (angle, r) => [Math.cos(angle) * r, Math.sin(angle) * r, z];
    positions.push(...corner(a, inner), ...corner(a, outer), ...corner(b, outer), ...corner(a, inner), ...corner(b, outer), ...corner(b, inner));
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(positions.length).fill(1), 3));
  geometry.computeVertexNormals();
  return geometry;
}

// The grindstone and where it stands. `x`, `z` and `axle` place the middle
// of the wheel; it turns about z, face-on to the room.
export const WHEEL = { x: 6.55, z: 0.15, axle: 1.02, r: 0.5, thick: 0.18 };

// The stone itself, built around its own centre so it can spin.
export function grindstone() {
  const { r, thick } = WHEEL;
  const flat = (geometry) => geometry.rotateX(Math.PI / 2);
  const parts = [
    flat(cyl(r, r, thick, 22, SHADE.stone)),
    // A paler face, and chips in it that show the stone turning.
    at(flat(cyl(r - 0.05, r - 0.05, 0.012, 22, 0x8591a6)), 0, 0, thick / 2 + 0.002),
    at(flat(cyl(0.11, 0.11, thick + 0.08, 8, PALETTE.iron)), 0, 0, 0),
    at(box(0.07, 0.07, thick + 0.34, SHADE.soot), 0, 0, 0),
  ];
  for (let i = 0; i < 5; i += 1) {
    const turn = (i / 5) * Math.PI * 2 + 0.4;
    const chip = box(0.05 + (i % 2) * 0.03, 0.11, 0.012, SHADE.stoneDark).rotateZ(turn + 0.5);
    parts.push(at(chip, Math.cos(turn) * (0.24 + (i % 3) * 0.06), Math.sin(turn) * (0.24 + (i % 3) * 0.06), thick / 2 + 0.012));
  }
  return weld(parts);
}

// The trestle the stone turns in, with its water trough and treadle. Built
// around the floor under the middle of the wheel.
export function wheelStand() {
  const { axle, r, thick } = WHEEL;
  const parts = [];
  const lean = Math.atan2(0.5, axle);
  const length = Math.hypot(0.5, axle) + 0.06;
  for (const z of [-thick / 2 - 0.13, thick / 2 + 0.13]) {
    for (const side of [-1, 1]) {
      parts.push(at(box(0.085, length, 0.07, SHADE.woodDark).rotateZ(side * lean), side * -0.25, axle / 2, z));
    }
    parts.push(at(box(0.8, 0.07, 0.06, SHADE.woodDark), 0, 0.3, z));
    parts.push(at(box(0.2, 0.13, 0.11, PALETTE.iron), 0, axle, z));
  }
  // The trough the stone runs through, with water in it.
  parts.push(at(box(1.16, 0.06, 0.46, SHADE.wood), 0, axle - r - 0.1, 0));
  for (const z of [-0.23, 0.23]) parts.push(at(box(1.16, 0.2, 0.04, SHADE.wood), 0, axle - r, z));
  for (const x of [-0.58, 0.58]) parts.push(at(box(0.04, 0.2, 0.5, SHADE.wood), x, axle - r, 0));
  parts.push(at(box(1.1, 0.02, 0.42, PALETTE.teal), 0, axle - r + 0.02, 0));
  // The treadle that turns it.
  parts.push(at(box(0.5, 0.04, 0.22, SHADE.wood).rotateZ(-0.16), -0.2, 0.1, thick / 2 + 0.42));
  parts.push(at(cyl(0.018, 0.018, axle - 0.12, 5, PALETTE.iron), -0.4, axle / 2 + 0.06, thick / 2 + 0.3));
  return parts;
}

// The fittings an anchor is rigged with. Grips and paint are built in the
// anchor's own space (crown at the origin, as `anchor()`), so they turn with
// it. Rope and float are built in the bench's: the rope hangs from the ring
// to `RIG_AT.eye`, where every float has its top.
export const RIG_AT = {
  stock: 1.53,
  ring: [0, 1.8, 0.06],
  eye: [1.08, 0.3, 0.34],
  bench: -0.125,
  // Where each slot is marked, for dropping a fitting on it.
  spots: { grip: [0, 1.53, 0.5], rope: [0, 1.98, 0], float: [1.08, 0.1, 0.34], paint: [0, 0.95, 0.16] },
};

const PAINT = {
  one: { hex: PALETTE.coral, bands: [[0.9, 0.36]] },
  two: { hex: PALETTE.teal, bands: [[0.72, 0.17], [1.08, 0.17]] },
  three: { hex: PALETTE.navy, bands: [[0.62, 0.11], [0.9, 0.11], [1.18, 0.11]] },
};

function ropeCurve() {
  const [ex, ey, ez] = RIG_AT.eye;
  return new THREE.CatmullRomCurve3([
    new THREE.Vector3(...RIG_AT.ring), new THREE.Vector3(0.2, 1.42, 0.2), new THREE.Vector3(0.55, 0.78, 0.33),
    new THREE.Vector3(0.9, 0.42, 0.36), new THREE.Vector3(ex, ey, ez),
  ]);
}

export function rigPart(slot, option) {
  const y = RIG_AT.stock;
  const along = (geometry) => geometry.rotateX(Math.PI / 2);
  const [ex, ey, ez] = RIG_AT.eye;
  const floor = RIG_AT.bench;
  const eye = () => at(ring(0.035, 0.012, PALETTE.iron, 4, 8), ex, ey - 0.02, ez);
  if (slot === 'grip') {
    // Cord whipped round the stock, a leather sleeve, or iron bands.
    if (option === 'cord') {
      const parts = [];
      for (const side of [-1, 1]) for (let i = 0; i < 6; i += 1) parts.push(at(ring(0.076, 0.026, SHADE.rope, 5, 10), 0, y, side * (0.2 + i * 0.05)));
      return weld(parts);
    }
    if (option === 'leather') {
      const parts = [];
      for (const side of [-1, 1]) {
        parts.push(at(along(cyl(0.097, 0.097, 0.36, 8, SHADE.leatherDark)), 0, y, side * 0.38));
        for (const end of [0.19, 0.57]) parts.push(at(along(cyl(0.107, 0.107, 0.035, 8, SHADE.soot)), 0, y, side * end));
      }
      return weld(parts);
    }
    return weld(stockBands(y));
  }
  if (slot === 'paint') {
    const { hex, bands } = PAINT[option];
    return weld(bands.map(([height, tall]) => at(box(0.235, tall, 0.3, hex), 0, height, 0)));
  }
  if (slot === 'rope') {
    const curve = ropeCurve();
    if (option === 'line') return paint(new THREE.TubeGeometry(curve, 22, 0.02, 5), SHADE.rope);
    if (option === 'hawser') {
      // A thick rope, whipped dark at both ends and the middle.
      const parts = [paint(new THREE.TubeGeometry(curve, 22, 0.05, 6), SHADE.woodDark)];
      for (const t of [0.04, 0.5, 0.96]) {
        const point = curve.getPointAt(t);
        parts.push(at(ball(0.068, SHADE.soot), point.x, point.y, point.z));
      }
      return weld(parts);
    }
    // Chain: links along the same line, each turned a quarter from the last.
    const parts = [];
    const links = 17;
    const turn = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 0, 1);
    for (let i = 0; i < links; i += 1) {
      const t = (i + 0.5) / links;
      const link = paint(new THREE.TorusGeometry(0.05, 0.017, 4, 8).scale(1, 0.72, 1), PALETTE.iron);
      if (i % 2) link.rotateX(Math.PI / 2);
      // Lay the link's long side along the line.
      link.rotateY(Math.PI / 2);
      turn.setFromUnitVectors(up, curve.getTangentAt(t));
      link.applyQuaternion(turn);
      const point = curve.getPointAt(t);
      parts.push(at(link, point.x, point.y, point.z));
    }
    return weld(parts);
  }
  // Floats. Each stands on the bench with its top at the rope's end.
  if (option === 'ball') {
    const r = (ey - 0.04 - floor) / 2;
    return weld([at(ball(r, PALETTE.coral), ex, floor + r, ez), at(cyl(r * 1.02, r * 1.02, 0.07, 10, PALETTE.sand), ex, floor + r, ez), eye()]);
  }
  if (option === 'cone') {
    const tall = ey - 0.04 - floor;
    return weld([
      at(lathe([[0, 0], [0.2, 0], [0.2, tall * 0.34], [0.03, tall], [0, tall]], 9, PALETTE.coral), ex, floor, ez),
      at(cyl(0.204, 0.204, 0.06, 9, PALETTE.sand), ex, floor + tall * 0.2, ez),
      eye(),
    ]);
  }
  const r = (ey - 0.03 - floor) / 2 - 0.06;
  const parts = [at(ring(r, 0.06, PALETTE.coral, 6, 16), ex, floor + r + 0.06, ez), eye()];
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    parts.push(at(box(0.07, 0.15, 0.15, PALETTE.sand).rotateZ(a + Math.PI / 2), ex + Math.cos(a) * r, floor + r + 0.06 + Math.sin(a) * r, ez));
  }
  return weld(parts);
}

// The mark that shows where a fitting goes. Stands upright, facing +z.
export function slotMark() {
  return closingRing().rotateX(Math.PI / 2);
}

// ---- The Storm Run ----

// The skiff, built along x with its bow at +x. `bow` is where the anchor
// rides and the line runs out, `lamp` the lantern on its post, and the seats
// are where the crew stand, all from the waterline amidships.
export const SKIFF = {
  bow: [0.52, 0.2, 0], line: [0.7, 0.17, 0], lamp: [-0.52, 0.66, 0],
  helm: [-0.34, 0.13, 0], hand: [0.22, 0.13, 0.02], saved: [-0.06, 0.13, -0.04],
};

// Pinches a straight-sided hull into a boat: narrow at the bow, and at the keel.
function boatShape(geometry) {
  const spot = geometry.attributes.position;
  for (let i = 0; i < spot.count; i += 1) {
    const x = spot.getX(i);
    const y = spot.getY(i);
    const toBow = x > 0.05 ? 1 - 0.9 * Math.pow((x - 0.05) / 0.73, 1.7) : 1;
    const flare = 0.7 + 0.3 * Math.max(0, Math.min(1, (y + 0.16) / 0.3));
    spot.setZ(i, spot.getZ(i) * Math.max(0.04, toBow) * flare);
  }
  geometry.computeVertexNormals();
  return geometry;
}

export function skiff() {
  const side = new THREE.Shape();
  side.moveTo(-0.75, 0.14);
  side.lineTo(-0.7, -0.14);
  for (const [x, y] of [[-0.2, -0.17], [0.15, -0.16], [0.35, -0.12], [0.52, -0.05], [0.66, 0.06], [0.78, 0.21]]) side.lineTo(x, y);
  for (const [x, y] of [[0.6, 0.175], [0.42, 0.155], [0.22, 0.145], [0.05, 0.14]]) side.lineTo(x, y);
  side.closePath();
  const hull = new THREE.ExtrudeGeometry(side, { depth: 0.52, bevelEnabled: false, steps: 1 }).translate(0, 0, -0.26);
  const rail = (z) => at(paint(new THREE.BoxGeometry(1.46, 0.04, 0.045, 10, 1, 1), PALETTE.sand), -0.02, 0.165, z);
  const deck = at(paint(new THREE.BoxGeometry(1.36, 0.02, 0.44, 10, 1, 1), SHADE.wood), -0.06, 0.143, 0);
  const lit = [
    boatShape(paint(hull, PALETTE.coral)),
    boatShape(rail(0.245)), boatShape(rail(-0.245)), boatShape(deck),
    // Thwart, bollard at the bow, and the motor on the transom.
    at(box(0.1, 0.05, 0.42, SHADE.woodDark), -0.12, 0.175, 0),
    at(cyl(0.028, 0.034, 0.09, 6, PALETTE.iron), 0.6, 0.2, 0),
    at(box(0.13, 0.2, 0.14, PALETTE.iron), -0.81, 0.15, 0),
    at(cyl(0.022, 0.022, 0.42, 5, PALETTE.iron), -0.81, -0.12, 0),
    at(box(0.03, 0.16, 0.05, PALETTE.steel), -0.84, -0.33, 0),
    at(box(0.2, 0.025, 0.025, SHADE.woodDark), -0.66, 0.27, 0.03),
    // The lantern post and its cage.
    at(cyl(0.016, 0.02, 0.42, 5, PALETTE.iron), SKIFF.lamp[0], 0.37, 0),
    at(box(0.1, 0.018, 0.1, PALETTE.iron), SKIFF.lamp[0], 0.59, 0),
    at(paint(new THREE.ConeGeometry(0.075, 0.06, 4).rotateY(Math.PI / 4), PALETTE.iron), SKIFF.lamp[0], 0.76, 0),
  ];
  for (const [dx, dz] of [[-0.04, -0.04], [0.04, -0.04], [-0.04, 0.04], [0.04, 0.04]]) {
    lit.push(at(box(0.012, 0.13, 0.012, PALETTE.iron), SKIFF.lamp[0] + dx, 0.665, dz));
  }
  const flat = [at(box(0.06, 0.1, 0.06, MOLTEN.mid), ...SKIFF.lamp)];
  return { lit, flat };
}

// A chunky figure in oilskins: a capsule, a ball and a sou'wester. Feet at
// the origin. `arms` are hung at the sides unless they are left off for an
// arm that moves.
export function crew({ coat = PALETTE.coral, hat = PALETTE.sand, arms = true } = {}) {
  const parts = [
    at(paint(new THREE.CapsuleGeometry(0.1, 0.13, 3, 8), coat), 0, 0.165, 0),
    at(box(0.21, 0.035, 0.21, PALETTE.navy), 0, 0.15, 0),
    at(ball(0.082, PALETTE.sand), 0, 0.4, 0),
    at(paint(new THREE.ConeGeometry(0.1, 0.075, 8), hat), 0, 0.485, 0),
    at(cyl(0.125, 0.135, 0.018, 8, hat), 0, 0.445, -0.012),
  ];
  if (arms) parts.push(crewArm(coat).rotateZ(0.25).translate(0.11, 0.3, 0), crewArm(coat).rotateZ(-0.25).translate(-0.11, 0.3, 0));
  return parts;
}

// One arm, hanging from its shoulder at the origin.
export function crewArm(coat = PALETTE.coral) {
  return weld([
    at(paint(new THREE.CapsuleGeometry(0.03, 0.1, 2, 6), coat), 0, -0.075, 0),
    at(ball(0.032, PALETTE.sand), 0, -0.165, 0),
  ]);
}

// The bottom of the bay, along x. The same curve sets down anything that
// rests on it.
export const bedHeight = (x) => 0.1 * Math.sin(x * 0.9) + 0.05 * Math.sin(x * 2.3 + 1);

// A strip of bottom from `from` to `to`: sand on top, a cut face toward the
// camera, with rocks and weed set into it.
export function seabed(from, to, { front = 0.6, back = -3.1, floor = -1.6, colors }) {
  const step = 0.4;
  const spots = [];
  const tints = [];
  const top = new THREE.Color(colors.sand);
  const cut = new THREE.Color(colors.sandCut);
  const quad = (a, b, c, d, tint) => {
    for (const p of [a, b, c, a, c, d]) { spots.push(...p); tints.push(tint.r, tint.g, tint.b); }
  };
  for (let x = from; x < to - 1e-6; x += step) {
    const a = bedHeight(x);
    const b = bedHeight(x + step);
    quad([x, a, front], [x + step, b, front], [x + step, b - 0.12, back], [x, a - 0.12, back], top);
    quad([x, floor, front], [x + step, floor, front], [x + step, b, front], [x, a, front], cut);
  }
  const sand = new THREE.BufferGeometry();
  sand.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3));
  sand.setAttribute('color', new THREE.Float32BufferAttribute(tints, 3));
  sand.computeVertexNormals();
  const parts = [sand];
  // Scattered by a fixed pattern, so the bottom is the same every run.
  for (let i = 0, x = from + 0.7; x < to - 0.5; i += 1, x += 1.1 + ((i * 7) % 5) * 0.23) {
    const z = -0.4 - ((i * 5) % 7) * 0.33;
    const y = bedHeight(x) - 0.12 * ((front - z) / (front - back));
    if (i % 3 === 0) {
      const size = 0.12 + ((i * 3) % 4) * 0.035;
      parts.push(at(paint(new THREE.IcosahedronGeometry(size, 0).scale(1.3, 0.75, 1), colors.rock), x, y + size * 0.3, z));
    } else {
      for (let blade = 0; blade < 3; blade += 1) {
        const tall = 0.26 + ((i + blade) % 3) * 0.09;
        parts.push(at(paint(new THREE.ConeGeometry(0.035, tall, 4).rotateZ((blade - 1) * 0.22), colors.weed), x + (blade - 1) * 0.07, y + tall / 2, z));
      }
    }
  }
  return parts;
}

// A channel marker: a braced post standing out of the water, with a perch
// to cling to and a diamond board on top. Foot at the origin; `perch` is the
// height of the platform.
export function channelMarker(height) {
  const perch = height - 0.72;
  return {
    perch,
    parts: [
      at(cyl(0.05, 0.065, height, 6, SHADE.woodDark), 0, height / 2, 0),
      at(box(0.34, 0.035, 0.3, SHADE.wood), 0, perch, 0),
      at(box(0.035, 0.3, 0.035, SHADE.woodDark).rotateZ(0.7), 0.1, perch - 0.13, 0),
      at(box(0.035, 0.3, 0.035, SHADE.woodDark).rotateZ(-0.7), -0.1, perch - 0.13, 0),
      at(box(0.34, 0.34, 0.03, PALETTE.navy).rotateZ(Math.PI / 4), 0, height - 0.1, 0.02),
      at(box(0.25, 0.25, 0.034, PALETTE.seafoam).rotateZ(Math.PI / 4), 0, height - 0.1, 0.03),
    ],
  };
}

// Sky and deep water behind everything, each shaded from top to bottom.
export function stormBackdrop({ width, waterline, top, floor, z, sky, deep }) {
  const band = (y0, y1, low, high) => {
    const plane = new THREE.PlaneGeometry(width, y1 - y0).translate(0, (y0 + y1) / 2, z).toNonIndexed();
    plane.deleteAttribute('uv');
    const a = new THREE.Color(low);
    const b = new THREE.Color(high);
    const spot = plane.attributes.position;
    const tints = new Float32Array(spot.count * 3);
    for (let i = 0; i < spot.count; i += 1) {
      const tint = spot.getY(i) > (y0 + y1) / 2 ? b : a;
      tints.set([tint.r, tint.g, tint.b], i * 3);
    }
    plane.setAttribute('color', new THREE.BufferAttribute(tints, 3));
    return plane;
  };
  return weld([band(waterline - 0.4, top, sky[1], sky[0]), band(floor, waterline - 0.4, deep[1], deep[0])]);
}

// Storm clouds: flat-bottomed lumps strung along the top of the sky.
export function stormClouds(width, height, z, colors) {
  const parts = [];
  for (let i = 0, x = -width / 2; x < width / 2; i += 1, x += 1.5 + (i % 3) * 0.5) {
    const size = 0.6 + ((i * 5) % 4) * 0.16;
    const lump = paint(new THREE.IcosahedronGeometry(size, 1).scale(1.9, 0.6, 0.5), colors[i % 2]);
    parts.push(at(lump, x, height + ((i * 3) % 4) * 0.17, z + (i % 2) * 0.12));
  }
  return parts;
}

// Home, far off: the stilt house as a dark shape with one lit window.
export function farHouse(hex) {
  const roof = new THREE.Shape();
  roof.moveTo(-0.62, 0);
  roof.lineTo(0.62, 0);
  roof.lineTo(0.1, 0.42);
  roof.lineTo(-0.3, 0.42);
  roof.closePath();
  const dark = [
    at(box(1.0, 0.55, 0.06, hex), 0, 0.8, 0),
    at(paint(new THREE.ShapeGeometry(roof), hex), 0, 1.07, 0.03),
    at(box(1.5, 0.05, 0.06, hex), 0.15, 0.5, 0),
    at(box(0.07, 0.4, 0.06, hex), 0.42, 1.55, 0),
  ];
  for (const x of [-0.45, -0.1, 0.3, 0.8]) dark.push(at(box(0.05, 1.3, 0.06, hex), x, -0.15, 0));
  return { dark, window: at(box(0.22, 0.22, 0.02, MOLTEN.mid), 0.16, 0.84, 0.05) };
}

// Mangroves, far off: a hump of leaves on arched roots.
export function farMangrove(hex, size = 1) {
  const parts = [at(paint(new THREE.CircleGeometry(0.5, 9, 0, Math.PI).scale(1.5, 1, 1), hex), 0, 0.3, 0)];
  for (const x of [-0.5, -0.2, 0.15, 0.45]) parts.push(at(box(0.035, 0.5, 0.02, hex).rotateZ(x * 0.5), x, 0.1, 0));
  for (const geometry of parts) geometry.scale(size, size, 1);
  return parts;
}

// Bends an anchor, or anything fitted to one, as a surge it could not take
// bends the shank. Works in place, in the anchor's own space.
export function bendAnchor(geometry) {
  const spot = geometry.attributes.position;
  for (let i = 0; i < spot.count; i += 1) {
    const over = Math.max(0, spot.getY(i) - 0.85);
    spot.setX(i, spot.getX(i) + 0.42 * over * over);
    spot.setY(i, spot.getY(i) - 0.1 * over * over);
  }
  geometry.computeVertexNormals();
  return geometry;
}

// The anchor line by kind, one unit long from the origin up, to be stretched
// between its two ends.
export function stormLine(kind) {
  const [radius, hex] = { line: [0.011, SHADE.rope], hawser: [0.021, SHADE.rope], chain: [0.017, PALETTE.iron] }[kind] || [0.011, SHADE.rope];
  return paint(new THREE.CylinderGeometry(radius, radius, 1, 5).translate(0, 0.5, 0), hex);
}

// A speck: a bubble, a grain of sand, a drop of spray. And a streak of rain.
export const speck = () => new THREE.OctahedronGeometry(1, 0);
export const rainStreak = () => new THREE.PlaneGeometry(0.014, 0.34);

// A captain, built at the size of the crew. The three differ in hat and
// trimmings: a long-brimmed sou'wester and scarf, a cap with goggles, a tall
// hat with a plume.
export function captain(id, { coat, hat, trim }) {
  const skin = PALETTE.sand;
  const parts = [
    at(paint(new THREE.CapsuleGeometry(0.1, 0.13, 5, 14), coat), 0, 0.165, 0),
    at(cyl(0.104, 0.104, 0.034, 14, PALETTE.navy), 0, 0.15, 0),
    at(paint(new THREE.SphereGeometry(0.082, 14, 10), skin), 0, 0.4, 0),
    at(ball(0.011, PALETTE.navy), -0.03, 0.412, 0.076),
    at(ball(0.011, PALETTE.navy), 0.03, 0.412, 0.076),
    crewArm(coat).rotateZ(0.22).translate(0.112, 0.3, 0),
    crewArm(coat).rotateZ(-0.22).translate(-0.112, 0.3, 0),
  ];
  if (id === 'cautious') {
    parts.push(
      at(paint(new THREE.ConeGeometry(0.1, 0.085, 12), hat), 0, 0.495, 0),
      at(cyl(0.15, 0.168, 0.02, 14, hat), 0, 0.452, -0.022),
      at(cyl(0.08, 0.094, 0.05, 12, trim), 0, 0.322, 0),
      at(box(0.05, 0.12, 0.022, trim).rotateZ(0.14), 0.05, 0.255, 0.1),
    );
  } else if (id === 'racer') {
    const lens = (x) => [
      at(cyl(0.027, 0.027, 0.022, 10, PALETTE.navy).rotateX(Math.PI / 2), x, 0.455, 0.078),
      at(cyl(0.018, 0.018, 0.028, 10, trim).rotateX(Math.PI / 2), x, 0.455, 0.08),
    ];
    parts.push(
      at(paint(new THREE.SphereGeometry(0.088, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), hat), 0, 0.408, 0),
      at(box(0.1, 0.012, 0.06, hat), 0, 0.43, 0.095),
      at(cyl(0.089, 0.089, 0.02, 14, PALETTE.navy), 0, 0.452, 0),
      ...lens(-0.033), ...lens(0.033),
      at(cyl(0.078, 0.088, 0.038, 12, trim), 0, 0.325, 0),
      // A racing number's plate on the chest.
      at(cyl(0.036, 0.036, 0.014, 12, trim).rotateX(Math.PI / 2), 0, 0.225, 0.096),
    );
  } else {
    parts.push(
      at(cyl(0.07, 0.063, 0.125, 14, hat), 0, 0.54, 0),
      at(cyl(0.12, 0.12, 0.013, 14, hat), 0, 0.476, 0),
      at(cyl(0.068, 0.068, 0.026, 14, trim), 0, 0.497, 0),
      at(paint(new THREE.ConeGeometry(0.026, 0.16, 6), PALETTE.coral).rotateZ(-0.5), 0.09, 0.6, 0),
      at(box(0.08, 0.022, 0.08, trim), 0.118, 0.312, 0),
      at(box(0.08, 0.022, 0.08, trim), -0.118, 0.312, 0),
      at(ball(0.013, trim), 0, 0.205, 0.1),
      at(ball(0.013, trim), 0, 0.255, 0.097),
    );
  }
  return parts;
}
