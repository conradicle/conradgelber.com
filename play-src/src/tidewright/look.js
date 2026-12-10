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
  outline: makeOutlineMaterial(),
};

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
  const forge = new THREE.PointLight(LIGHTS.forge, LIGHTS.forgeIntensity, LIGHTS.forgeReach, 2);
  scene.add(sky, key, key.target, forge);
  return { sky, key, forge };
}

export const RENDER = { background: PALETTE.navy, phoneDpr: 1.5, desktopDpr: 2 };

export function configureRenderer(renderer, { phone }) {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, phone ? RENDER.phoneDpr : RENDER.desktopDpr));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  // No tone mapping: the palette should land on screen as written.
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setClearColor(RENDER.background, 1);
}
