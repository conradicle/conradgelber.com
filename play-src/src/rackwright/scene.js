// Rackwright's 3D rack view. Builds to ../hub/tools/rackwright/scene.js with
// `npm run build:rack`. Library and drawing code only; the rack data comes
// from the page.
//
// Real 19-inch dimensions, in metres: 1U = 44.45 mm, 482.6 mm across the
// ears, 450 mm between the rails. Devices sit flush with the front rails and
// run back by their own depth, so one deeper than the frame visibly sticks
// out of the back.

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const U = 0.04445;
const INNER = 0.45;
const EARS = 0.4826;
const POST = 0.02;

export function createRackScene({ canvas, onSelect }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.01, 50);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.09;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.minDistance = 0.4;
  controls.maxDistance = 8;

  const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1.6);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(1.5, 3, 2.5);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xffffff, 0.7);
  fill.position.set(-2, 1.5, -1.5);
  scene.add(fill);

  const rackGroup = new THREE.Group();
  scene.add(rackGroup);
  let grid = null;
  let pickable = [];
  let lastKey = '';
  let framedFor = '';
  let running = false;
  let colors = null;

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downAt = null;

  function disposeGroup(group) {
    group.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
    });
    group.clear();
  }

  function box(w, h, d, material, x, y, z) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    m.position.set(x, y, z);
    rackGroup.add(m);
    return m;
  }

  function build(rack, selectedId, palette) {
    disposeGroup(rackGroup);
    pickable = [];
    colors = palette;
    const H = rack.units * U;
    const D = rack.depth / 1000;
    const base = 0.03;

    const metal = new THREE.MeshStandardMaterial({ color: palette.frame, roughness: 0.55, metalness: 0.35 });
    const plate = new THREE.MeshStandardMaterial({ color: palette.frame, roughness: 0.7, metalness: 0.2, transparent: true, opacity: 0.55 });
    const tick = new THREE.MeshBasicMaterial({ color: palette.tick });

    // Frame: four posts, top and bottom plates, rails along the sides.
    const px = INNER / 2 + POST / 2;
    for (const x of [-px, px]) {
      for (const z of [0, -D]) box(POST, H + base * 2, POST, metal, x, H / 2, z);
      box(POST, POST * 0.6, D, metal, x, -base + POST * 0.3, -D / 2);
      box(POST, POST * 0.6, D, metal, x, H + base - POST * 0.3, -D / 2);
    }
    box(INNER + POST * 2, 0.006, D + POST, plate, 0, -base, -D / 2);
    box(INNER + POST * 2, 0.006, D + POST, plate, 0, H + base, -D / 2);
    // Handle on top, like a desktop mini rack.
    box(INNER * 0.5, 0.012, 0.02, metal, 0, H + base + 0.05, -D / 2);
    for (const x of [-INNER * 0.25, INNER * 0.25]) box(0.012, 0.05, 0.02, metal, x, H + base + 0.025, -D / 2);

    // A tick at every unit boundary on both front posts.
    for (let u = 0; u <= rack.units; u++) {
      for (const x of [-px, px]) box(POST * 1.05, 0.0012, 0.002, tick, x, u * U, POST / 2 + 0.001);
    }

    // Devices.
    for (const d of rack.devices) {
      const selected = d.id === selectedId;
      const deep = d.depth > rack.depth;
      const h = d.size * U - 0.002;
      const depth = Math.max(0.02, (d.depth || 20) / 1000);
      const y = (d.u - 1) * U + h / 2 + 0.001;
      const body = new THREE.MeshStandardMaterial({
        color: selected ? palette.accent : palette.device,
        roughness: 0.6,
        metalness: 0.25,
        emissive: selected ? palette.accent : 0x000000,
        emissiveIntensity: selected ? 0.15 : 0,
      });
      const mesh = box(INNER - 0.004, h, depth, body, 0, y, -depth / 2);
      mesh.userData.id = d.id;
      pickable.push(mesh);
      // Faceplate with ears, flush with the front rails.
      const face = new THREE.MeshStandardMaterial({ color: selected ? palette.accent : palette.face, roughness: 0.5, metalness: 0.3 });
      const fp = box(EARS, h, 0.004, face, 0, y, 0.004);
      fp.userData.id = d.id;
      pickable.push(fp);
      // Outline each faceplate so neighbours read as separate units.
      const outline = new THREE.LineSegments(
        new THREE.EdgesGeometry(fp.geometry),
        new THREE.LineBasicMaterial({ color: selected ? palette.ink : palette.edge })
      );
      outline.position.copy(fp.position);
      rackGroup.add(outline);
      // A small status light at the left of the faceplate.
      box(0.008, 0.008, 0.002, new THREE.MeshBasicMaterial({ color: selected ? palette.ink : palette.accent }), -INNER / 2 + 0.02, y, 0.0072);
      // A deeper-than-frame device gets an outlined tail so it reads without colour.
      if (deep) {
        const over = depth - D;
        const edges = new THREE.LineSegments(
          new THREE.EdgesGeometry(new THREE.BoxGeometry(INNER - 0.002, h + 0.002, over)),
          new THREE.LineBasicMaterial({ color: palette.ink })
        );
        edges.position.set(0, y, -D - over / 2);
        rackGroup.add(edges);
      }
    }

    // Floor grid.
    if (grid) { scene.remove(grid); grid.geometry.dispose(); grid.material.dispose(); }
    grid = new THREE.GridHelper(4, 40, palette.grid, palette.grid);
    grid.position.y = -base - 0.004;
    grid.material.transparent = true;
    grid.material.opacity = 0.35;
    scene.add(grid);

    // Frame the camera on the rack the first time, or when its size changes.
    const frameKey = `${rack.id}:${rack.units}:${rack.depth}`;
    if (frameKey !== framedFor) {
      framedFor = frameKey;
      const target = new THREE.Vector3(0, H / 2, -D / 2);
      const size = Math.max(H + 0.15, D, 0.55);
      const dist = size / (2 * Math.tan((camera.fov * Math.PI) / 360)) * 1.55;
      controls.target.copy(target);
      camera.position.set(target.x + dist * 0.42, target.y + dist * 0.32, target.z + dist * 0.85);
      controls.update();
    }
  }

  function update(rack, selectedId, palette) {
    const key = JSON.stringify([rack, selectedId, palette]);
    if (key === lastKey) return;
    lastKey = key;
    build(rack, selectedId, palette);
    render();
  }

  function render() {
    renderer.render(scene, camera);
  }

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    render();
  }

  function loop() {
    if (!running) return;
    controls.update();
    render();
    requestAnimationFrame(loop);
  }

  function start() {
    if (running) return;
    running = true;
    resize();
    requestAnimationFrame(loop);
  }

  function stop() {
    running = false;
  }

  function resetView() {
    framedFor = '';
    lastKey = '';
  }

  canvas.addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointerup', (e) => {
    if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) return;
    const r = canvas.getBoundingClientRect();
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(pickable, false)[0];
    onSelect(hit ? hit.object.userData.id : null);
  });
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); stop(); });

  return { update, resize, start, stop, resetView, get colors() { return colors; } };
}
