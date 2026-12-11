// Glow for anything molten. On capable devices the glow layer is drawn at
// half resolution, blurred and added back over the frame. Everywhere else,
// and whenever frames run slow, each glow source gets an additive billboard.
// Settings live in look.js.

import * as THREE from 'three';
import { GLOW } from './look.js';

const QUAD_VERTEX = 'varying vec2 vUv;\nvoid main() {\n  vUv = uv;\n  gl_Position = vec4(position.xy, 0.0, 1.0);\n}';

const BLUR_FRAGMENT = `
uniform sampler2D tMap;
uniform vec2 uStep;
varying vec2 vUv;
void main() {
  vec4 sum = texture2D(tMap, vUv) * 0.227027;
  sum += (texture2D(tMap, vUv + uStep * 1.384615) + texture2D(tMap, vUv - uStep * 1.384615)) * 0.316216;
  sum += (texture2D(tMap, vUv + uStep * 3.230769) + texture2D(tMap, vUv - uStep * 3.230769)) * 0.070270;
  gl_FragColor = sum;
}`;

const ADD_FRAGMENT = `
uniform sampler2D tMap;
uniform float uStrength;
varying vec2 vUv;
void main() {
  gl_FragColor = vec4(texture2D(tMap, vUv).rgb * uStrength, 1.0);
  #include <colorspace_fragment>
}`;

// A soft round falloff for the billboards.
function makeBlob() {
  const size = 64;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const d = Math.hypot(x - 31.5, y - 31.5) / 31.5;
      const a = Math.max(0, 1 - d);
      const i = (y * size + x) * 4;
      data[i] = 255; data[i + 1] = 255; data[i + 2] = 255;
      data[i + 3] = Math.round(a * a * 255);
    }
  }
  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function wantsBloom(stage) {
  const forced = new URLSearchParams(window.location.search).get('glow');
  if (forced === 'bloom') return true;
  if (forced === 'sprites') return false;
  if (!stage.renderer.capabilities.isWebGL2) return false;
  // A phone that reports little memory or few cores starts on billboards.
  const memory = navigator.deviceMemory || 8;
  const cores = navigator.hardwareConcurrency || 8;
  return !(stage.phone && (memory <= 3 || cores <= 4));
}

export function createGlow(stage) {
  const { renderer, scene, camera } = stage;
  const sources = [];
  const blob = makeBlob();
  const black = new THREE.MeshBasicMaterial({ color: 0x000000 });
  const clear = new THREE.Color();
  const size = new THREE.Vector2();
  const forced = new URLSearchParams(window.location.search).has('glow');
  let mode = wantsBloom(stage) ? 'bloom' : 'sprites';
  let half = null, a = null, b = null;
  let slow = 0, frames = 0;

  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  quad.frustumCulled = false;
  const quadScene = new THREE.Scene();
  quadScene.add(quad);
  const quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const blur = new THREE.ShaderMaterial({
    uniforms: { tMap: { value: null }, uStep: { value: new THREE.Vector2() } },
    vertexShader: QUAD_VERTEX, fragmentShader: BLUR_FRAGMENT, depthTest: false, depthWrite: false,
  });
  const add = new THREE.ShaderMaterial({
    uniforms: { tMap: { value: null }, uStrength: { value: GLOW.strength } },
    vertexShader: QUAD_VERTEX, fragmentShader: ADD_FRAGMENT, depthTest: false, depthWrite: false,
    blending: THREE.AdditiveBlending, transparent: true,
  });

  function target(width, height, depth) {
    return new THREE.WebGLRenderTarget(width, height, { depthBuffer: depth, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  }

  function fit() {
    if (mode !== 'bloom') return;
    renderer.getDrawingBufferSize(size);
    const w = Math.max(2, Math.floor(size.x * GLOW.scale));
    const h = Math.max(2, Math.floor(size.y * GLOW.scale));
    if (half && half.width === w && half.height === h) return;
    for (const old of [half, a, b]) if (old) old.dispose();
    half = target(w, h, true);
    a = target(Math.max(2, w >> 1), Math.max(2, h >> 1), false);
    b = target(Math.max(2, w >> 1), Math.max(2, h >> 1), false);
  }

  function pass(material, input, output, stepX, stepY) {
    quad.material = material;
    material.uniforms.tMap.value = input.texture;
    if (material.uniforms.uStep) material.uniforms.uStep.value.set(stepX, stepY);
    renderer.setRenderTarget(output);
    renderer.render(quadScene, quadCamera);
  }

  function useSprites() {
    mode = 'sprites';
    for (const old of [half, a, b]) if (old) old.dispose();
    half = a = b = null;
    for (const source of sources) source.sprite.visible = true;
    stage.invalidate();
  }

  function draw() {
    // Shadows once a frame, with the main pass.
    renderer.shadowMap.needsUpdate = true;
    renderer.setRenderTarget(null);
    seePicture();
    renderer.render(scene, camera);
    if (mode !== 'bloom') return;
    fit();

    // The glow layer alone, at half size. Everything else is drawn black
    // first so it still hides the glow behind it.
    renderer.getClearColor(clear);
    const alpha = renderer.getClearAlpha();
    renderer.setClearColor(0x000000, 1);
    renderer.setRenderTarget(half);
    scene.overrideMaterial = black;
    renderer.render(scene, camera);
    scene.overrideMaterial = null;
    renderer.autoClear = false;
    camera.layers.set(GLOW.layer);
    camera.layers.enable(GLOW.only);
    renderer.render(scene, camera);
    seePicture();

    // Two rounds of blur at quarter size, the second one wider.
    const tx = 1 / a.width, ty = 1 / a.height;
    renderer.autoClear = true;
    pass(blur, half, a, tx, 0);
    pass(blur, a, b, 0, ty);
    pass(blur, b, a, tx * 2.2, 0);
    pass(blur, a, b, 0, ty * 2.2);

    // Added over the finished frame.
    renderer.autoClear = false;
    pass(add, b, null);
    renderer.autoClear = true;
    renderer.setClearColor(clear, alpha);
  }

  // The picture is everything except the bloom-only halos.
  function seePicture() {
    camera.layers.set(0);
    camera.layers.enable(GLOW.layer);
  }

  renderer.shadowMap.autoUpdate = false;
  seePicture();
  stage.drawWith(draw);

  // A device that cannot hold the frame rate is given less to draw: first
  // bloom gives way to billboards, then the picture gets softer a step at a
  // time. It never climbs back, so the picture does not flicker between two.
  let settled = forced;
  stage.onFrame((dt, time, still, real) => {
    if (settled) return;
    frames += 1;
    if (frames < 45) return;
    slow += (real - slow) * 0.03;
    if (frames <= 150 || slow <= GLOW.slowFrame) return;
    if (mode === 'bloom') useSprites();
    else if (!stage.coarsen()) settled = true;
    frames = 0;
    slow = 0;
  });

  return {
    get mode() { return mode; },
    // Puts objects on the glow layer. They should be unlit and bright.
    mark(...objects) { for (const object of objects) object.layers.enable(GLOW.layer); },
    // A halo for a lit mesh that glows: a copy seen only by the bloom. Set
    // the returned color each frame; black is no halo at all.
    halo(mesh) {
      const material = new THREE.MeshBasicMaterial({ color: 0x000000 });
      const copy = new THREE.Mesh(mesh.geometry, material);
      copy.layers.set(GLOW.only);
      mesh.add(copy);
      return material.color;
    },
    // A point that glows: its billboard shows only when bloom is off. Move
    // `position`, set `color` and `level` (0 to 1) as the heat changes.
    source({ size: width = 1 }) {
      const material = new THREE.SpriteMaterial({ map: blob, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
      const sprite = new THREE.Sprite(material);
      sprite.visible = mode === 'sprites';
      sprite.renderOrder = 5;
      scene.add(sprite);
      const source = {
        sprite, position: sprite.position, color: material.color, level: 1,
        update() {
          material.opacity = GLOW.billboardOpacity * Math.min(1, source.level);
          sprite.scale.setScalar(width * (0.55 + 0.45 * Math.min(1, source.level)));
        },
      };
      sources.push(source);
      return source;
    },
  };
}
