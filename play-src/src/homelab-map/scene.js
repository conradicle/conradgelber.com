// The homelab map's 3D view. Builds to ../hub/tools/homelab-map/scene.js with
// `npm run build:homelab`. Library and drawing code only: names and readings come from the page.
//
// The page says where it wants to be (step, box, part) and this moves there. It draws only
// when something changes, so an idle page costs nothing.

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Exploder, Labels } from './explode.js';

const STEP_MS = 700;
const FOV = 30;
const ACCENT = new THREE.Color('#3f8fd6');
const VIEW = { 1: [0.55, 0.5, 1], 2: [0.62, 0.42, 1], nas: [0.62, 0.5, 1], switch: [-0.45, 0.6, -1], ups: [1, 0.35, 0.75], box: [0.55, 0.62, 1] };
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = THREE.MathUtils.lerp;

export function createScene({ canvas, labelLayer, boxes, onPick, onHover, onLost }) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch { return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = true;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer), room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.03).texture; scene.environmentIntensity = 1.25;
  room.dispose(); pmrem.dispose();
  const key = new THREE.DirectionalLight(0xfff6ec, 2.3); key.position.set(-0.9, 1.7, 1.3); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 6; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.002;
  Object.assign(key.shadow.camera, { left: -1, right: 1, top: 1, bottom: -1, near: 0.1, far: 5 });
  const rim = new THREE.DirectionalLight(0xdcebff, 2.6); rim.position.set(1.4, 0.9, -1.1);
  const side = new THREE.DirectionalLight(0xe8f1ff, 1.3); side.position.set(1.6, 0.5, 1);
  scene.add(key, rim, side);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.ShadowMaterial({ opacity: 0.34 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 20);
  const controls = new OrbitControls(camera, canvas);
  Object.assign(controls, { enableDamping: true, dampingFactor: 0.12, minDistance: 0.25, maxDistance: 7, maxPolarAngle: Math.PI * 0.62, rotateSpeed: 0.7, zoomSpeed: 0.8 });

  const labels = new Labels(labelLayer);
  const rigs = new Map(), extras = { nodes: [], mats: [] };                // extras: cables, ties and adapters
  let names = boxes, state = { step: 1, box: null, part: null }, W = 1, H = 1;
  let pose = null, tween = null, frame = 0, moved = false, ready = false, gone = false, hover = null, narrow = false, settle = 0;
  let still = false;                                                       // reduced motion

  // ---- loading

  function materialsOf(objects) {
    const out = [];
    for (const o of objects) o.traverse((m) => { if (m.isMesh) for (const x of [].concat(m.material)) out.push(x); });
    return [...new Set(out)].map((m) => ({ m, opacity: m.opacity, transparent: m.transparent, depthWrite: m.depthWrite }));
  }

  // The two cables that leave the scene fade away toward the wall instead of being cut off.
  function fadeEnd(object, from, to) {
    const v = new THREE.Vector3();
    object.traverse((o) => {
      if (!o.isMesh) return;
      const at = o.geometry.getAttribute('position'), c = new Float32Array(at.count * 4).fill(1);
      for (let i = 0; i < at.count; i++) c[i * 4 + 3] = 1 - THREE.MathUtils.smoothstep(v.fromBufferAttribute(at, i).applyMatrix4(o.matrixWorld).x, from, to);
      o.geometry.setAttribute('color', new THREE.BufferAttribute(c, 4));
      o.material.vertexColors = true; o.material.transparent = true; o.castShadow = false;
    });
  }

  async function load(url, onProgress) {
    const gltf = await new GLTFLoader().loadAsync(url, (e) => e.lengthComputable && onProgress?.(e.loaded / e.total));
    if (gone) return;
    const root = gltf.scene; scene.add(root); root.updateMatrixWorld(true);
    const max = renderer.capabilities.getMaxAnisotropy();
    root.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = o.receiveShadow = true;
      for (const m of [].concat(o.material)) {
        if (m.map) m.map.anisotropy = max;
        if (/perforated/.test(m.name)) { m.transparent = true; m.depthWrite = false; o.castShadow = false; }
      }
    });
    for (const box of boxes) {
      const group = root.getObjectByName(box.id), partOf = new Map(), nodesOf = new Map();
      for (const p of box.parts) { nodesOf.set(p.id, p.nodes.map((n) => group.getObjectByName(n))); for (const n of nodesOf.get(p.id)) partOf.set(n, p.id); }
      const turn = group.getWorldQuaternion(new THREE.Quaternion());
      const solids = group.children.filter((o) => !o.name.startsWith('anchor_')).map((o) => {
        const b = new THREE.Box3().setFromObject(o), c = [];
        for (let i = 0; i < 8; i++) c.push(new THREE.Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z));
        return { c, off: new THREE.Vector3(...(o.userData.explode || [0, 0, 0])).applyQuaternion(turn) };
      });
      rigs.set(box.id, { box, group, home: group.position.clone(), lift: new THREE.Vector3(...box.lift), partOf, nodesOf, solids,
        exploder: new Exploder(group.children.filter((o) => o.userData.explode)), mats: materialsOf([group]) });
    }
    extras.nodes = root.children.filter((o) => /^(cable_|power_adapters)/.test(o.name));
    for (const [n, from, to] of [['cable_wan', 0.24, 0.42], ['cable_mains', 0.34, 0.5]]) { const o = root.getObjectByName(n); if (o) fadeEnd(o, from, to); }
    extras.mats = materialsOf(extras.nodes);
    ready = true; applyPose(pose = poseFor(state)); snap(); relabel(); draw();
  }

  // ---- poses: every number that moves between steps

  function poseFor(s) {
    const p = { apart: s.step === 1 ? 0 : 1, cables: s.step === 1 ? 1 : 0, open: {}, show: {} };
    for (const id of rigs.keys()) { p.open[id] = s.step === 3 && s.box === id ? 1 : 0; p.show[id] = s.step === 3 && s.box !== id ? 0 : 1; }
    return p;
  }
  function mix(a, b, t, tFade) {
    const p = { apart: lerp(a.apart, b.apart, t), cables: lerp(a.cables, b.cables, tFade), open: {}, show: {} };
    for (const id of rigs.keys()) { p.open[id] = lerp(a.open[id], b.open[id], t); p.show[id] = lerp(a.show[id], b.show[id], tFade); }
    return p;
  }
  function fade(list, k) {
    for (const e of list) {
      const clear = k < 0.999 || e.transparent;
      if (e.m.transparent !== clear) { e.m.transparent = clear; e.m.needsUpdate = true; }
      e.m.opacity = e.opacity * k;
      e.m.depthWrite = e.depthWrite;
    }
  }
  function applyPose(p) {
    for (const [id, r] of rigs) {
      r.group.position.copy(r.home).addScaledVector(r.lift, p.apart);
      r.exploder.set(p.open[id]); r.group.visible = p.show[id] > 0.01; fade(r.mats, p.show[id]);
    }
    for (const o of extras.nodes) o.visible = p.cables > 0.01;
    fade(extras.mats, p.cables);
    floor.visible = p.show.nas > 0.01; floor.material.opacity = 0.34 * p.show.nas;
    scene.updateMatrixWorld(true);
  }

  // ---- camera

  function defaultDir(s) { return new THREE.Vector3(...(s.step === 3 ? VIEW[s.box] || VIEW.box : VIEW[s.step])).normalize(); }

  // Everything that should be in frame at a pose, then the closest view that holds all of it.
  function frameFor(p, dir) {
    const pts = [];
    for (const [id, r] of rigs) {
      if (p.show[id] < 0.5) continue;
      for (const s of r.solids) for (const c of s.c) pts.push(c.clone().addScaledVector(r.lift, p.apart).addScaledVector(s.off, p.open[id]));
    }
    const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), dir).normalize(), up = new THREE.Vector3().crossVectors(dir, right);
    const ty = Math.tan(THREE.MathUtils.degToRad(FOV / 2)), tx = ty * (W / H), named = !narrow && p.apart > 0.5;
    const fx = tx * Math.max(0.4, 1 - 2 * (named ? 172 : 26) / W), [top, bottom] = narrow ? [60, 140] : [44, 80];   // room for the note, the caption and the buttons
    const fy = ty * Math.max(0.5, 1 - (top + bottom) / H);
    const target = new THREE.Box3().setFromPoints(pts).getCenter(new THREE.Vector3()); let dist = 1;
    const d = new THREE.Vector3();
    for (let k = 0; k < 8; k++) {
      dist = 0.2;
      for (const q of pts) { d.subVectors(q, target); dist = Math.max(dist, Math.abs(d.dot(right)) / fx + d.dot(dir), Math.abs(d.dot(up)) / fy + d.dot(dir)); }
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
      for (const q of pts) { d.subVectors(q, target); const z = dist - d.dot(dir), x = d.dot(right) / z, y = d.dot(up) / z; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      target.addScaledVector(right, (x0 + x1) / 2 * dist).addScaledVector(up, (y0 + y1) / 2 * dist);
    }
    if (p.apart > 0.5 && state.step === 3 && !rigs.get(state.box).box.parts.length) dist *= 1.12;   // a closed box needn't fill the view
    target.addScaledVector(up, -(bottom - top) / H * ty * dist);
    return { target, position: target.clone().addScaledVector(dir, dist) };
  }
  const currentDir = () => camera.position.clone().sub(controls.target).normalize();
  function place(v) { camera.position.copy(v.position); controls.target.copy(v.target); camera.lookAt(v.target); camera.updateMatrixWorld(); }
  function snap() { place(frameFor(pose, moved ? currentDir() : defaultDir(state))); controls.update(); }

  // ---- names in the scene

  const ray = new THREE.Raycaster(), at = new THREE.Vector2();
  function hitAt(x, y) {
    at.set(x, y); ray.setFromCamera(at, camera);
    const hits = ray.intersectObjects([...rigs.values()].filter((r) => r.group.visible).map((r) => r.group), true);
    if (!hits.length) return null;
    let o = hits[0].object, part = null, rig = null;
    for (; o; o = o.parent) { for (const r of rigs.values()) { if (r.partOf.has(o)) part = r.partOf.get(o); if (r.group === o) rig = r; } if (rig) break; }
    return rig && { box: rig.box.id, part, point: hits[0].point };
  }

  // A point on the thing that can be seen from here, as near its middle as possible.
  function visiblePoint(nodes, mine) {
    const box = new THREE.Box3(), c = new THREE.Vector3(); let best = null;
    for (const node of nodes) {
      box.setFromObject(node); let x0 = 1, x1 = -1, y0 = 1, y1 = -1;
      for (let i = 0; i < 8; i++) { c.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(camera); x0 = Math.min(x0, c.x); x1 = Math.max(x1, c.x); y0 = Math.min(y0, c.y); y1 = Math.max(y1, c.y); }
      const spots = []; for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) spots.push([(i - 3) / 7, (j - 3) / 7]);
      spots.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
      for (const [u, v] of spots) {
        const h = hitAt((x0 + x1) / 2 + u * (x1 - x0), (y0 + y1) / 2 + v * (y1 - y0));
        if (h && mine(h)) return { node, point: h.point };
      }
      best ||= { node, point: box.getCenter(new THREE.Vector3()) };
    }
    return best;
  }
  function relabel() {
    if (!ready) return;
    const entries = [];
    if (!narrow && state.step === 2) for (const b of names) {
      const r = rigs.get(b.id), v = visiblePoint([r.group], (h) => h.box === b.id);
      entries.push({ key: b.id, name: b.name, plain: b.plain, object: r.group, local: r.group.worldToLocal(v.point), onPick: () => onPick({ box: b.id, part: null }), onHover: (on) => setHover(on ? { box: b.id, part: null } : null) });
    }
    if (!narrow && state.step === 3) for (const p of names.find((b) => b.id === state.box).parts) {
      const r = rigs.get(state.box), v = visiblePoint(r.nodesOf.get(p.id), (h) => h.part === p.id);
      entries.push({ key: p.id, name: p.name, plain: p.plain, object: v.node, local: v.node.worldToLocal(v.point), onPick: () => onPick({ box: state.box, part: p.id }), onHover: (on) => setHover(on ? { box: state.box, part: p.id } : null) });
    }
    labels.set(entries); paint();
  }

  // ---- highlight

  const lit = [];
  function paint() {
    for (const e of lit.splice(0)) e.m.emissive.copy(e.was);
    const mark = (nodes, k) => { for (const n of nodes) n.traverse((o) => { if (o.isMesh && o.material.emissive && o.material.emissive.getHex() === 0) { lit.push({ m: o.material, was: o.material.emissive.clone() }); o.material.emissive.copy(ACCENT).multiplyScalar(k); } }); };
    if (state.part && rigs.size) mark(rigs.get(state.box).nodesOf.get(state.part) || [], 0.42);
    if (hover && rigs.size) { const r = rigs.get(hover.box); mark(hover.part ? r.nodesOf.get(hover.part) : state.step === 3 ? [] : [r.group], state.step === 3 ? 0.24 : 0.1); }
    labels.focus(state.step === 3 ? hover?.part || state.part : hover?.box);
    draw();
  }
  function setHover(h) {
    if (h?.box === hover?.box && h?.part === hover?.part) return;
    hover = h; canvas.style.cursor = h && (state.step !== 3 || h.part) ? 'pointer' : ''; paint(); onHover?.(h);
  }

  // ---- moving between states

  function setState(next) {
    const same = next.step === state.step && next.box === state.box; state = next; hover = null;
    if (!ready) return;
    if (same || (next.step !== 3 && pose && pose.apart === (next.step === 1 ? 0 : 1) && !Object.values(pose.open).some(Boolean) && !tween)) { paint(); return; }
    go();
  }
  function go() {
    const from = { pose, position: camera.position.clone(), target: controls.target.clone() };
    const to = poseFor(state), view = frameFor(to, moved ? currentDir() : defaultDir(state));
    // Pin the names where they will end up, so they are there from the first frame.
    applyPose(to); place(view); relabel();
    if (still) { pose = to; tween = null; controls.update(); draw(); return; }
    applyPose(from.pose); place(from); tween = { t0: performance.now(), from, to, view }; controls.enabled = false; draw();
  }

  // ---- drawing

  function draw() { if (!frame && !gone) frame = requestAnimationFrame(tick); }
  function tick(now) {
    frame = 0; if (gone || document.hidden) return;
    let more = false;
    if (tween) {
      const t = Math.min(1, Math.max(0, now - tween.t0) / STEP_MS), k = ease(t);
      pose = t === 1 ? tween.to : mix(tween.from.pose, tween.to, k, Math.min(1, t * 1.7)); applyPose(pose);
      place({ position: tween.from.position.clone().lerp(tween.view.position, k), target: tween.from.target.clone().lerp(tween.view.target, k) });
      if (t === 1) { tween = null; controls.enabled = true; controls.update(); } else more = true;
    } else more = controls.update();
    renderer.render(scene, camera); labels.update(camera, W, H);
    if (more) draw();
  }

  // ---- input

  let down = null, pointer = null;
  const ndc = (e) => { const r = canvas.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2]; };
  const onDown = (e) => { down = { x: e.clientX, y: e.clientY }; };
  const onUp = (e) => { const d = down; down = null; if (!d || e.button || tween || !ready || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) return; const h = hitAt(...ndc(e)); onPick(h ? { box: h.box, part: h.part } : null); };
  const onMove = (e) => {
    if (e.pointerType === 'touch' || down || tween || !ready) return;
    if (!pointer) requestAnimationFrame(() => { const p = pointer; pointer = null; if (!p || tween || down || gone) return; const h = hitAt(...p); setHover(h && (state.step !== 3 || h.part) ? { box: h.box, part: state.step === 3 ? h.part : null } : null); });
    pointer = ndc(e);
  };
  const onLeave = () => { pointer = null; setHover(null); };
  canvas.addEventListener('pointerdown', onDown); canvas.addEventListener('pointerup', onUp); canvas.addEventListener('pointermove', onMove); canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (!gone) { dispose(); onLost?.(); } });
  const grab = new THREE.Vector3();                                        // a plain click must not count as turning the view
  controls.addEventListener('start', () => grab.copy(camera.position));
  controls.addEventListener('end', () => { if (grab.distanceTo(camera.position) > 0.01) moved = true; });
  controls.addEventListener('change', () => { draw(); if (!tween) { clearTimeout(settle); settle = setTimeout(() => { if (!tween && !down && !gone) relabel(); }, 160); } });
  document.addEventListener('visibilitychange', draw);

  function orbit(dx, dy) {
    if (tween) return; moved = true;
    const s = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
    s.theta += dx; s.phi = THREE.MathUtils.clamp(s.phi + dy, 0.1, controls.maxPolarAngle);
    camera.position.setFromSpherical(s).add(controls.target); controls.update(); draw();
  }
  function zoom(k) { if (tween) return; moved = true; camera.position.sub(controls.target).multiplyScalar(k).add(controls.target); controls.update(); draw(); }
  function reset() { if (!ready) return; moved = false; go(); }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h || (w === W && h === H)) return;
    W = w; H = h; narrow = W < 620; renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
    if (ready && !tween) { snap(); relabel(); } else if (tween) tween.view = frameFor(tween.to, defaultDir(state));
    draw();
  }
  const watch = new ResizeObserver(resize); watch.observe(canvas); resize();
  document.fonts?.ready.then(() => { labels.measure(); draw(); });

  function dispose() {
    if (gone) return; gone = true; cancelAnimationFrame(frame); clearTimeout(settle); watch.disconnect(); controls.dispose(); document.removeEventListener('visibilitychange', draw);
    labels.set([]); scene.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); for (const m of [].concat(o.material)) { m.map?.dispose(); m.dispose(); } } }); scene.environment?.dispose(); renderer.dispose();
  }

  return { load, setState, setNames(n) { names = n; relabel(); }, setStill(v) { still = v; if (v && tween) tween.t0 = -1e9; draw(); }, orbit, zoom, reset, dispose };
}
