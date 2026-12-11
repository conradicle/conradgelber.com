// Tidewright's one shared look file. Every station takes its palette, lights,
// materials, outline settings and renderer settings from here and nowhere
// else, so a change to the look is a change to this file only.

import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

export const PALETTE = {
  navy: 0x12233f,
  teal: 0x1f7a8c,
  seafoam: 0xbfe3dc,
  sand: 0xf6e7c8,
  coral: 0xff6b4a,
  iron: 0x4a5568,
  steel: 0xc9d6e2,
};

export const MOLTEN = { edge: 0xff5a1f, mid: 0xffb627, core: 0xfff3b0 };

// Working shades mixed from the palette: driftwood from sand, the room's dark
// boards from navy and teal. Kept few so the scene never turns muddy.
export const SHADE = {
  wood: 0xe6cf9f,
  woodLight: 0xf1dfb6,
  woodDark: 0xb4925f,
  rope: 0xead9b0,
  wallA: 0x1c4160,
  wallB: 0x214c6c,
  floorA: 0x1b3550,
  floorB: 0x203d5a,
  beam: 0x142a47,
  sandMold: 0x7c879b,
  stone: 0x66758a,
  stoneDark: 0x505d72,
  soot: 0x1b2230,
  coal: 0x262d3c,
  clay: 0xdcc091,
  leatherDark: 0xd9512f,
};

// Quality feedback runs blue (poor) to orange (great), always paired with an
// icon. Never red against green.
export const QUALITY = { low: 0x3b82c4, mid: PALETTE.steel, high: MOLTEN.mid };

// Three flat steps of light. The ramp is 16 texels wide so the two edges can
// sit where they read best: shadow below facing-away, full light above 0.5.
const RAMP = { shadow: 0.1, mid: 0.58, lit: 1 };

function makeRamp() {
  const data = new Uint8Array(16);
  for (let i = 0; i < 16; i += 1) {
    const step = i < 8 ? RAMP.shadow : i < 12 ? RAMP.mid : RAMP.lit;
    data[i] = Math.round(step * 255);
  }
  const texture = new THREE.DataTexture(data, 16, 1, THREE.RedFormat);
  texture.minFilter = THREE.NearestFilter;
  texture.magFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return texture;
}

const ramp = makeRamp();

// Outline thickness is in world units at the hero's own scale. The stage
// rescales it with camera distance so the line keeps its weight on a phone.
export const OUTLINE = { color: PALETTE.navy, thickness: 0.026 };
const outlineThickness = { value: OUTLINE.thickness };

function makeOutlineMaterial() {
  const material = new THREE.MeshBasicMaterial({ color: OUTLINE.color, side: THREE.BackSide });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uThickness = outlineThickness;
    // Swell the hull along its normals, then push it a little way down the
    // view ray. The push keeps the hull's own front from speckling the face
    // it wraps; the silhouette does not move on screen.
    shader.vertexShader = 'uniform float uThickness;\n' + shader.vertexShader
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n  transformed += normalize(normal) * uThickness;')
      .replace('#include <project_vertex>', [
        'vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0);',
        'mvPosition.xyz += normalize(mvPosition.xyz) * uThickness * 2.5;',
        'gl_Position = projectionMatrix * mvPosition;',
      ].join('\n  '));
  };
  return material;
}

export const MATERIALS = {
  // Lit toon surface. Parts carry their color per vertex, so one material
  // covers every prop and any set of parts welds into one draw call.
  paint: new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp }),
  // Unlit: sky through a window, a lantern flame, anything that glows.
  flat: new THREE.MeshBasicMaterial({ vertexColors: true }),
  // Unlit and white, for instanced glowing things that set a color each.
  ember: new THREE.MeshBasicMaterial(),
  // Unlit and drawn over everything: marks that show where to act.
  mark: new THREE.MeshBasicMaterial({ vertexColors: true, depthTest: false, transparent: true }),
  outline: makeOutlineMaterial(),
};

// Molten metal. One temperature, 0 (cold) to 1 (white hot), picks the color
// everywhere: the metal itself, flames, coals, sparks and the forge light.
const COLD = new THREE.Color(0x24110b);
const EDGE = new THREE.Color(MOLTEN.edge);
const MID = new THREE.Color(MOLTEN.mid);
const CORE = new THREE.Color(MOLTEN.core);

export function moltenColor(heat, out) {
  const t = Math.max(0, Math.min(1, heat));
  if (t < 0.3) return out.copy(COLD).lerp(EDGE, t / 0.3);
  if (t < 0.65) return out.copy(EDGE).lerp(MID, (t - 0.3) / 0.35);
  return out.copy(MID).lerp(CORE, (t - 0.65) / 0.35);
}

// A lit toon surface that also glows from within as it heats: a crucible, an
// ingot, a blade on the anvil.
export function makeHotMaterial() {
  return new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp, emissive: 0x000000 });
}

export function setHeat(material, heat, amount = 0.55) {
  const t = Math.max(0, Math.min(1, heat));
  moltenColor(t, material.emissive).multiplyScalar(amount * t * t);
}

// Unlit and see-through, in one color: water looked through, rain, a flash.
export function makeSeeThrough(hex, opacity, { additive = false } = {}) {
  return new THREE.MeshBasicMaterial({
    color: hex, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
}

// An unlit surface in one color, set every frame: molten metal, live coals.
export function makeGlowMaterial({ twoSided = false } = {}) {
  return new THREE.MeshBasicMaterial({ color: MOLTEN.edge, side: twoSided ? THREE.DoubleSide : THREE.FrontSide });
}

// Glow. Capable devices get a half-resolution bloom of the glow layer only;
// the rest get additive billboards at each glow source.
export const GLOW = {
  layer: 1,
  // Drawn only into the bloom, never the picture: the halo of a lit object
  // that glows, such as hot iron on the anvil.
  only: 2,
  scale: 0.5,
  strength: 0.85,
  // A frame slower than this, averaged, drops bloom for billboards, and
  // after that gives up resolution a step at a time.
  slowFrame: 0.024,
  billboardOpacity: 0.55,
};

export const SPARKS = { max: 96, reducedBurst: 4, gravity: 5.2, drag: 1.6, size: 0.034, life: [0.35, 0.95] };

export const JUICE = { shake: 0.07, shakeDecay: 3.2, hitstop: 0.09 };

// The forge light follows the fire: dim embers at rest, a strong warm wash
// at full heat.
// It sits at the firebox mouth, so the stone around the opening warms as the
// fire rises. A gentle falloff keeps the pool of light even instead of burning
// out whatever is nearest.
export const FORGE = {
  idle: 0.7, perHeat: 3.2, kick: 0.3, decay: 0.5, reach: 4.2, cool: 0.3, hot: 0.48,
  // At the mold the light is the crucible's glow, brighter while metal runs.
  pour: { base: 0.5, warm: 1.3, flow: 1.6 },
  // At the anvil it is the workpiece itself, fading as the iron cools.
  anvil: { base: 0.15, warm: 1.25 },
  // At the wheel the only fire is the sparks.
  grind: { cut: 1.1, heat: 0.42 },
};

// How strongly hot metal glows from within, and how that maps to warmth.
export const HOT = { crucible: 0.4, iron: 0.85, ironFrom: 0.2, ironSpan: 0.36, halo: 0.4, dull: 0.22 };

// Iron on the anvil. While it holds any heat its own color is dark scale and
// the glow does the talking: yellow-orange when hot, a dull ember when it is
// too cold to work. Bare steel shows only once the heat is gone.
const BARE = new THREE.Color(1, 1, 1);
const SCALE = new THREE.Color(0.2, 0.15, 0.15);

export function setIron(material, warmth) {
  const lit = Math.max(0, Math.min(1, warmth / 0.06));
  const glow = Math.max(0, Math.min(1, warmth * 1.25));
  material.color.copy(BARE).lerp(SCALE, lit);
  moltenColor(HOT.ironFrom + warmth * HOT.ironSpan, material.emissive).multiplyScalar(lit * (HOT.dull + (1 - HOT.dull) * glow) * HOT.iron);
}

export function setOutlineScale(scale) {
  outlineThickness.value = OUTLINE.thickness * scale;
}

// Inverted hull, for hero objects only. The hull uses welded, smoothed normals
// so hard edges do not split open.
export function addOutline(mesh) {
  const bare = mesh.geometry.clone();
  for (const name of Object.keys(bare.attributes)) if (name !== 'position') bare.deleteAttribute(name);
  const hullGeometry = mergeVertices(bare, 1e-3);
  hullGeometry.computeVertexNormals();
  const hull = new THREE.Mesh(hullGeometry, MATERIALS.outline);
  hull.castShadow = false;
  hull.receiveShadow = false;
  mesh.add(hull);
  return hull;
}

export const LIGHTS = {
  sky: 0xe4f3ee,
  ground: 0x2a5873,
  skyIntensity: 1.55,
  key: 0xfff3dc,
  keyIntensity: 2.1,
  keyPosition: [2.6, 6.2, 4.4],
  forge: MOLTEN.edge,
  forgeIntensity: 22,
  forgeReach: 8,
  forgeDecay: 2,
  // Where the forge light rests when no fire is being worked.
  forgePosition: [-4.6, 1.3, 1.2],
  shadowSize: 1024,
};

// One sky light, one warm key with the only shadow map, and the one orange
// point light that tints whatever stands near the forge.
export function addLights(scene) {
  const sky = new THREE.HemisphereLight(LIGHTS.sky, LIGHTS.ground, LIGHTS.skyIntensity);
  const key = new THREE.DirectionalLight(LIGHTS.key, LIGHTS.keyIntensity);
  key.position.set(...LIGHTS.keyPosition);
  key.target.position.set(0, 1.2, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(LIGHTS.shadowSize, LIGHTS.shadowSize);
  const cam = key.shadow.camera;
  cam.left = -3.6; cam.right = 3.6; cam.top = 3.6; cam.bottom = -3.6;
  cam.near = 1; cam.far = 16;
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.03;
  const forge = new THREE.PointLight(LIGHTS.forge, LIGHTS.forgeIntensity, LIGHTS.forgeReach, LIGHTS.forgeDecay);
  scene.add(sky, key, key.target, forge);
  return { sky, key, forge };
}

// `floorDpr` is as soft as the picture is allowed to go on a device that
// cannot hold the frame rate; `stepDpr` is how much it gives up at a time.
export const RENDER = { background: PALETTE.navy, phoneDpr: 1.5, desktopDpr: 2, floorDpr: 1, stepDpr: 0.25 };

export function configureRenderer(renderer, { phone }) {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, phone ? RENDER.phoneDpr : RENDER.desktopDpr));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  // No tone mapping: the palette should land on screen as written.
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setClearColor(RENDER.background, 1);
}

// The edge being ground: dark scale before the wheel touches it, then bright
// steel where the cut was true and a duller grey where it was not.
export const GROUND = { raw: 0x333c4f, dull: 0x7d8aa0, keen: 0xffffff };

// Sparks off the grindstone. `turn` is how far, in radians, they swing up or
// down when the lean is as wrong as it can be; `rate` is sparks a second.
export const GRIT = { turn: 0.95, rise: 0.1, rate: 46, quietRate: 9, doneRate: 5, speed: 3.6, spin: 8.5 };

// The Storm Run plays outside, on a cutaway of the bay: sky, a rolling sea
// seen through its near face, and the sandy bottom. It stands well clear of
// the room so the two never share a frame.
export const STORM_LOOK = {
  at: 40,
  waterline: 2.4,
  // Sky from the top down to the horizon, and the water from just under the
  // surface down to the bottom.
  sky: [0x12233f, 0x34547a],
  deep: [0x1c6478, 0x122c4b],
  // The sea's facets, darkest to lightest, and the foam on its crests.
  sea: [0x145068, 0x1f7a8c, 0x43a0ad],
  foam: 0xbfe3dc,
  // The near face of the water, looked through.
  glass: { color: 0x1f7a8c, opacity: 0.3 },
  sand: 0xcfc59d,
  sandCut: 0x8f9078,
  rock: 0x4a5568,
  weed: 0x2f8f86,
  cloud: [0x1c2f4d, 0x27405f],
  // Far shapes against the sky: home, and the mangroves.
  far: 0x15273f,
  window: MOLTEN.mid,
  rain: 0x9dbbdd,
  flash: 0x9dbbdd,
  // Daylight is thin out here, and the skiff's lantern does the warming.
  lights: { sky: 1.25, key: 1.7 },
  lantern: { intensity: 5.5, reach: 3.4, decay: 1.4, color: MOLTEN.mid, flicker: 0.12 },
  // Bubbles, wet sand, spray and scale, for the specks each beat throws up.
  bubble: 0xbfe3dc,
  puff: 0xd9cfa6,
  spray: 0xe4f3ee,
  flake: 0x2a3140,
  shine: 0xffffff,
};

// The three captains. Each has a build and a hat of their own, so they can be
// told apart by outline and never by color alone.
export const CAPTAIN_LOOK = {
  // Times the size of the crew in the skiff, to stand in the forge.
  size: 2.9,
  cautious: { coat: PALETTE.steel, hat: PALETTE.navy, trim: PALETTE.teal, build: [1.14, 0.95] },
  racer: { coat: PALETTE.coral, hat: PALETTE.iron, trim: PALETTE.seafoam, build: [0.92, 1.07] },
  showoff: { coat: PALETTE.teal, hat: PALETTE.navy, trim: MOLTEN.mid, build: [1, 1] },
};

// What the forecast does to the look of the storm: how high the sea runs
// and how hard the rain drives.
export const WEATHER = {
  swell: { heave: 1.32, gust: 1 },
  squall: { heave: 0.92, gust: 1.45 },
  shifting: { heave: 1, gust: 1 },
};
