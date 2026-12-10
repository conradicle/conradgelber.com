// The stage every station plays on: renderer, the fixed diorama camera with an
// eased dolly between shots, pointer parallax, and the frame loop.

import * as THREE from 'three';
import { configureRenderer, setOutlineScale } from './look.js';

const DOLLY_SECONDS = 0.9;
const PARALLAX = { x: 0.16, y: 0.09 };
const REFERENCE_DISTANCE = 6.2;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// A shot frames a box of world space around a target. `tall` overrides apply
// when the canvas is taller than it is wide.
function resolve(shot, aspect) {
  const s = aspect < 1 && shot.tall ? { ...shot, ...shot.tall } : shot;
  return {
    target: new THREE.Vector3(...s.target),
    fov: s.fov ?? 32,
    frameW: s.frameW,
    frameH: s.frameH,
    elev: s.elev ?? 0.2,
    yaw: s.yaw ?? 0,
  };
}

function blend(a, b, t) {
  const mix = (x, y) => x + (y - x) * t;
  return {
    target: a.target.clone().lerp(b.target, t),
    fov: mix(a.fov, b.fov),
    frameW: mix(a.frameW, b.frameW),
    frameH: mix(a.frameH, b.frameH),
    elev: mix(a.elev, b.elev),
    yaw: mix(a.yaw, b.yaw),
  };
}

export function createStage(canvas) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
  const phone = window.matchMedia('(pointer: coarse)').matches || Math.min(window.screen.width, window.screen.height) < 700;
  configureRenderer(renderer, { phone });

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
  const frameHandlers = [];
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  let aspect = 1;
  let shot = null;
  let from = null;
  let dolly = 1;
  let dirty = true;
  let running = false;
  let last = 0;
  let time = 0;

  const stage = {
    renderer, scene, camera, canvas, phone,
    get reduced() { return motion.matches; },
    onFrame(handler) { frameHandlers.push(handler); },
    invalidate() { dirty = true; },
    // Eased dolly to a new shot. Reduced motion gets a hard cut.
    setShot(next, { cut = false } = {}) {
      if (shot && !cut && !motion.matches) { from = currentView(); dolly = 0; }
      shot = next;
      dirty = true;
    },
    stats() {
      const info = renderer.info.render;
      return { calls: info.calls, triangles: info.triangles, dpr: renderer.getPixelRatio() };
    },
    start() {
      if (running) return;
      running = true;
      last = performance.now();
      requestAnimationFrame(tick);
    },
  };

  function currentView() {
    const to = resolve(shot, aspect);
    return dolly < 1 && from ? blend(from, to, ease(dolly)) : to;
  }

  function aim() {
    const view = currentView();
    const half = Math.tan((view.fov * Math.PI) / 360);
    const distance = Math.max(view.frameH / 2 / half, view.frameW / 2 / (half * aspect));
    const flat = Math.cos(view.elev) * distance;
    camera.fov = view.fov;
    camera.position.set(
      view.target.x + Math.sin(view.yaw) * flat,
      view.target.y + Math.sin(view.elev) * distance,
      view.target.z + Math.cos(view.yaw) * flat,
    );
    if (!motion.matches) {
      const reach = distance / REFERENCE_DISTANCE;
      camera.position.x += pointer.sx * PARALLAX.x * reach;
      camera.position.y -= pointer.sy * PARALLAX.y * reach;
    }
    camera.lookAt(view.target);
    camera.updateProjectionMatrix();
    setOutlineScale(Math.max(1, distance / REFERENCE_DISTANCE));
  }

  function resize() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    aspect = width / height;
    camera.aspect = aspect;
    dirty = true;
  }

  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (document.hidden || !shot) return;
    const still = motion.matches;
    if (!still) {
      time += dt;
      if (dolly < 1) dolly = Math.min(1, dolly + dt / DOLLY_SECONDS);
      pointer.sx += (pointer.x - pointer.sx) * Math.min(1, dt * 5);
      pointer.sy += (pointer.y - pointer.sy) * Math.min(1, dt * 5);
    }
    // With reduced motion nothing moves by itself, so only draw on change.
    if (still && !dirty) return;
    for (const handler of frameHandlers) handler(dt, time, still);
    aim();
    renderer.render(scene, camera);
    dirty = false;
  }

  window.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    const box = canvas.getBoundingClientRect();
    pointer.x = Math.max(-1, Math.min(1, ((event.clientX - box.left) / box.width) * 2 - 1));
    pointer.y = Math.max(-1, Math.min(1, ((event.clientY - box.top) / box.height) * 2 - 1));
  }, { passive: true });
  canvas.addEventListener('webglcontextlost', (event) => event.preventDefault());
  canvas.addEventListener('webglcontextrestored', () => { dirty = true; });
  motion.addEventListener('change', () => { dirty = true; });
  new ResizeObserver(resize).observe(canvas);
  resize();

  return stage;
}
