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
import { POINTS, arc, dashRow, facing, lengthOf, resample, solid, stub, toScene } from './cables.js';

const STEP_MS = 700;
const FOV = 30;
const ACCENT = new THREE.Color('#3f8fd6');
const VIEW = { 1: [0.55, 0.5, 1], 2: [0.62, 0.42, 1], nas: [0.62, 0.5, 1], switch: [-0.45, 0.6, -1], ups: [1, 0.35, 0.75], box: [0.55, 0.62, 1] };
const STUB = { nas: 0.2, firewall: 0.11, minipc: 0.09, switch: 0.1, ups: 0.16 };   // how much of a cable shows on an open box, in metres
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = THREE.MathUtils.lerp;
const _dir = new THREE.Vector3(), _at = new THREE.Vector3();

export function createScene({ canvas, labelLayer, tagLayer, boxes, cables, power, onPick, onHover, onLost }) {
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
  const rigs = new Map(), extras = { data: [], power: [], mats: [] };       // extras: the modelled plugs, ties and adapters
  const lines = new Map();                                                 // every cable this file draws, by id
  let names = boxes, state = { step: 1, box: null, part: null, cable: null }, W = 1, H = 1;
  let pose = null, tween = null, frame = 0, moved = false, ready = false, gone = false, hover = null, narrow = false, settle = 0;
  let still = false;                                                       // reduced motion
  let powered = false, rear = false;                                       // power cables on, and which side the default views show

  // ---- loading

  function materialsOf(objects) {
    const out = [];
    for (const o of objects) o.traverse((m) => { if (m.isMesh) for (const x of [].concat(m.material)) out.push(x); });
    return [...new Set(out)].map((m) => ({ m, opacity: m.opacity, transparent: m.transparent, depthWrite: m.depthWrite }));
  }

  // ---- cables: drawn here, not taken from the model, so they can bend, thicken and carry a pattern

  function addCable(def, path, isPower) {
    const dash = def.dash || [], total = dash.reduce((a, b) => a + b, 0), row = dashRow(dash), px = new Uint8Array(row.length * 4);
    row.forEach((v, i) => px.set([v, v, v, 255], i * 4));
    const map = new THREE.DataTexture(px, row.length, 1); map.wrapS = THREE.RepeatWrapping; map.colorSpace = THREE.SRGBColorSpace;
    map.magFilter = THREE.LinearFilter; map.minFilter = THREE.LinearMipmapLinearFilter; map.generateMipmaps = true; map.anisotropy = renderer.capabilities.getMaxAnisotropy(); map.needsUpdate = true;
    const color = new THREE.Color(isPower ? '#3d454c' : def.color), look = { map, color, vertexColors: true, transparent: true };
    const tube = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ ...look, roughness: 0.85, envMapIntensity: 0.45 }));
    const ghost = new THREE.Mesh(tube.geometry, new THREE.MeshBasicMaterial({ ...look, depthTest: false, depthWrite: false, opacity: 0.34 })); ghost.renderOrder = 5;
    const plug = () => {
      const g = new THREE.Group(), body = new THREE.Mesh(new THREE.BoxGeometry(0.0115, 0.0085, 0.02), new THREE.MeshStandardMaterial({ color: 0x23282d, roughness: 0.5, transparent: true }));
      const light = new THREE.Mesh(new THREE.BoxGeometry(0.0165, 0.0135, 0.024), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, depthTest: false, depthWrite: false })); light.renderOrder = 6;
      g.add(body, light); g.userData = { body, light }; scene.add(g); return g;
    };
    tube.frustumCulled = ghost.frustumCulled = false; scene.add(tube, ghost);
    const real = resample(path.path_m.map(toScene)), face = facing(path.path_m.map(toScene));
    const ends = def.ends || [path.id === 'mains' ? null : 'ups', { pwr_nas: 'nas', pwr_firewall: 'firewall', pwr_minipc: 'minipc', pwr_switch: 'switch', mains: 'ups' }[path.id]];
    const anchors = {}; for (const e of ['a', 'b']) { const o = scene.getObjectByName(`anchor_${path.id}_${e}`); if (o) anchors[e] = o; }
    lines.set(path.id, { id: path.id, def, isPower, real, realSolid: solid.measured(path.id, real), arcSolid: solid.arc(path.id), face, ends, anchors, tube, ghost, map, total: total / 1000,
      radius: isPower ? 0.0023 : Math.max(0.0032, path.radius_mm / 1000), plugs: Object.fromEntries(Object.keys(anchors).map((e) => [e, plug()])), pts: real, alpha: null, drawn: false });
  }

  const activeCable = () => hover?.cable || state.cable;
  const portAt = (l) => Object.fromEntries(Object.entries(l.anchors).map(([e, o]) => [e, o.getWorldPosition(new THREE.Vector3()).toArray()]));

  // Where a cable is at a pose: measured when assembled, an arc when apart, a stub on an open box.
  function shapeOf(l, p) {
    const ports = portAt(l), curve = arc(l.id, ports, l.face), rest = 1 - Object.values(p.open).reduce((a, b) => a + b, 0);
    const pts = l.real.map((q, i) => q.map((v, k) => lerp(v, curve[i][k], p.apart) * rest)), alpha = l.realSolid.map((v, i) => lerp(v, l.arcSolid[i], p.apart) * rest);
    for (const [id, k] of Object.entries(p.open)) {
      if (!k) continue;
      const e = l.ends[0] === id ? 'a' : l.ends[1] === id ? 'b' : null, to = e ? stub(e, ports[e], l.face[e], STUB[id]) : curve, on = e ? solid.stub(e) : null;
      for (let i = 0; i < POINTS; i++) { for (let a = 0; a < 3; a++) pts[i][a] += to[i][a] * k; if (on) alpha[i] += on[i] * k; }
    }
    return { pts, alpha, ports };
  }

  function drawCables(p) {
    const active = activeCable(), anyLit = active && lines.has(active);
    for (const l of lines.values()) {
      const on = l.isPower ? powered : true, { pts, alpha, ports } = shapeOf(l, p), seen = on && Math.max(...alpha) > 0.02, isLit = l.id === active;
      l.pts = pts; l.alpha = alpha; l.drawn = seen; l.tube.visible = seen; l.tube.castShadow = !l.isPower && p.apart < 0.5; l.ghost.visible = seen && isLit;
      const dim = anyLit && !isLit ? 0.22 : 1;
      for (const [e, g] of Object.entries(l.plugs)) {
        const a = alpha[e === 'a' ? 0 : POINTS - 1] * dim; g.visible = seen && a > 0.02;
        g.position.fromArray(ports[e]).addScaledVector(_dir.fromArray(l.face[e]), 0.009); g.lookAt(_at.copy(g.position).add(_dir));
        g.userData.body.visible = p.apart > 0.02 && !l.isPower; g.userData.body.material.opacity = a * p.apart; g.userData.light.visible = isLit;
      }
      if (!seen) continue;
      const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), 120, l.radius * (isLit ? 1.7 : 1), 8);
      const n = geo.attributes.position.count, c = new Float32Array(n * 4).fill(1);
      for (let i = 0; i < n; i++) { const u = geo.attributes.uv.getX(i) * (POINTS - 1), k = Math.min(POINTS - 2, Math.floor(u)); c[i * 4 + 3] = lerp(alpha[k], alpha[k + 1], u - k); }
      geo.setAttribute('color', new THREE.BufferAttribute(c, 4));
      l.tube.geometry.dispose(); l.tube.geometry = l.ghost.geometry = geo; l.tube.material.opacity = dim;
      if (l.total) l.map.repeat.x = Math.max(1, Math.round(lengthOf(pts) / l.total * (1 + Math.max(...Object.values(p.open)))));   // closer dashes on a close-up
    }
  }

  async function load(url, paths) {
    const gltf = await new GLTFLoader().loadAsync(url);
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
    // The model's own cables only lend their plugs: the jackets are drawn by addCable.
    const isPowerNode = (o) => /^(cable_pwr_|cable_mains|cable_ties|power_adapters)/.test(o.name);
    const all = root.children.filter((o) => /^(cable_|power_adapters)/.test(o.name)), loose = all.filter((o) => !(o.isMesh && /__cable_/.test(o.material.name)));   // one is all jacket
    for (const o of all) o.traverse((m) => { if (m.isMesh && /__cable_/.test(m.material.name)) m.visible = false; });
    extras.power = loose.filter(isPowerNode); extras.data = loose.filter((o) => !isPowerNode(o)); extras.mats = materialsOf(loose);
    for (const c of paths) { const def = cables.find((x) => x.id === c.id); if (def || power.includes(c.id)) addCable(def || {}, c, !def); }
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
    for (const o of extras.data) o.visible = p.cables > 0.01;
    for (const o of extras.power) o.visible = powered && p.cables > 0.01;
    fade(extras.mats, p.cables);
    floor.visible = p.show.nas > 0.01; floor.material.opacity = 0.34 * p.show.nas;
    scene.updateMatrixWorld(true); drawCables(p); scene.updateMatrixWorld(true);
  }

  // ---- camera

  // `rear` turns every default view around, so the ports face you.
  function defaultDir(s) { const d = new THREE.Vector3(...(s.step === 3 ? VIEW[s.box] || VIEW.box : VIEW[s.step])).normalize(); if (rear) d.z *= -1; return d; }

  // Everything that should be in frame at a pose, then the closest view that holds all of it.
  function frameFor(p, dir) {
    const pts = [];
    for (const [id, r] of rigs) {
      if (p.show[id] < 0.5) continue;
      for (const s of r.solids) for (const c of s.c) pts.push(c.clone().addScaledVector(r.lift, p.apart).addScaledVector(s.off, p.open[id]));
    }
    if (state.step === 2) for (const l of lines.values()) if (!l.isPower) { const q = arc(l.id, portAt(l), l.face), k = solid.arc(l.id); q.forEach((v, i) => { if (k[i] > 0.5) pts.push(new THREE.Vector3(...v)); }); }
    const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), dir).normalize(), up = new THREE.Vector3().crossVectors(dir, right);
    const ty = Math.tan(THREE.MathUtils.degToRad(FOV / 2)), tx = ty * (W / H), named = !narrow && p.apart > 0.5;
    const fx = tx * Math.max(0.4, 1 - 2 * (named ? 180 : 26) / W), [top, bottom] = narrow ? [40, 52] : [44, 80];   // room for the note, the caption and the buttons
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
  // Swing around the target instead of cutting through it.
  function between(a, b, k) {
    const s = new THREE.Spherical().setFromVector3(a.position.clone().sub(a.target)), e = new THREE.Spherical().setFromVector3(b.position.clone().sub(b.target));
    const turn = THREE.MathUtils.euclideanModulo(e.theta - s.theta + Math.PI, Math.PI * 2) - Math.PI, target = a.target.clone().lerp(b.target, k);
    s.set(lerp(s.radius, e.radius, k), lerp(s.phi, e.phi, k), s.theta + turn * k);
    return { target, position: new THREE.Vector3().setFromSpherical(s).add(target) };
  }
  function snap() { place(frameFor(pose, moved ? currentDir() : defaultDir(state))); controls.update(); }

  // ---- names in the scene

  const ray = new THREE.Raycaster(), at = new THREE.Vector2();
  function hitAt(x, y) {
    at.set(x, y); ray.setFromCamera(at, camera);
    const hits = ray.intersectObjects([...rigs.values()].filter((r) => r.group.visible).map((r) => r.group), true);
    if (!hits.length) return null;
    let o = hits[0].object, part = null, rig = null;
    for (; o; o = o.parent) { for (const r of rigs.values()) { if (r.partOf.has(o)) part = r.partOf.get(o); if (r.group === o) rig = r; } if (rig) break; }
    return rig && { box: rig.box.id, part, point: hits[0].point, distance: hits[0].distance };
  }

  // What the pointer is on. Cables are thin, so anything within a few pixels of one counts.
  // A finger is wider than a mouse pointer.
  function pickAt(x, y, touch) {
    const box = hitAt(x, y), v = new THREE.Vector3(); let best = null, near = touch ? 16 : 9;
    for (const l of lines.values()) {
      if (!l.drawn || l.isPower) continue;
      let px, py;
      for (let i = 0; i < POINTS; i++) {
        v.fromArray(l.pts[i]); const far = v.distanceTo(camera.position); v.project(camera);
        const sx = v.x * W / 2, sy = v.y * H / 2;
        if (i && l.alpha[i] > 0.3) {
          const ax = x * W / 2 - px, ay = y * H / 2 - py, bx = sx - px, by = sy - py, t = THREE.MathUtils.clamp((ax * bx + ay * by) / (bx * bx + by * by || 1), 0, 1), d = Math.hypot(ax - bx * t, ay - by * t);
          if (d < near && (!box || far < box.distance + 0.02)) { near = d; best = l.id; }
        }
        px = sx; py = sy;
      }
    }
    return best ? { cable: best } : box && { box: box.box, part: box.part };
  }

  // ---- number tags: one at each plug. Apart, a plug hidden behind its own box has its tag where the
  // cable first comes into view. Assembled, it has none: a tag off its plug would point at the wrong box.

  const tags = [];
  function tagFor(l, end, kind) {
    let t = tags.find((x) => x.id === l.id && x.end === end && x.kind === kind);
    if (!t) {
      const el = document.createElement('div'), far = l.ends[end === 'a' ? 0 : 1], place = far ? boxes.find((b) => b.id === far).role : l.def.outside;
      el.className = kind ? 'tag pill' : 'tag'; el.textContent = kind === 'to' ? `to ${place}` : kind === 'wall' ? `${l.def.n} Wall` : l.def.n; el.style.background = l.def.color; tagLayer.append(el);
      el.addEventListener('click', () => onPick({ cable: l.id }));
      el.addEventListener('pointerenter', () => setHover({ cable: l.id })); el.addEventListener('pointerleave', () => setHover(null));
      tags.push(t = { id: l.id, end, kind, el });
    }
    return t;
  }
  function placeTags() {
    const v = new THREE.Vector3(), dir = new THREE.Vector3(), active = activeCable(); for (const t of tags) t.on = false;
    const clear = (p) => { v.fromArray(p).project(camera); if (Math.abs(v.x) > 0.98 || Math.abs(v.y) > 0.98) return false; const h = hitAt(v.x, v.y); return !h || h.distance > dir.fromArray(p).distanceTo(camera.position) - 0.012; };
    for (const l of lines.values()) {
      if (l.isPower || !l.drawn) continue;
      let plugs = 0;
      for (const end of ['b', 'a']) {
        const box = l.ends[end === 'a' ? 0 : 1], away = state.step === 3 && box !== state.box; if (away && l.id !== active) continue;
        const faded = away || !box, order = Array.from({ length: POINTS }, (_, i) => (end === 'a' ? i : POINTS - 1 - i)).filter((i) => l.alpha[i] > (faded ? 0.34 : 0.6)), plug = order[0];
        if (plug == null || (!box && !plugs)) continue;
        let i = l.id === active || away ? plug : order.filter((_, k) => k % 3 === 0).find((k) => clear(l.pts[k]));
        if (i == null || (state.step === 1 && box && l.id !== active && lengthOf(l.pts.slice(Math.min(i, plug), Math.max(i, plug) + 1)) > 0.05)) continue;
        plugs++; const t = tagFor(l, end, away ? 'to' : box ? '' : 'wall'); t.on = true; t.i = i;
      }
    }
  }
  function moveTags() {
    const v = new THREE.Vector3(), active = activeCable(), shown = [], size = narrow ? 17 : 20; tagLayer.classList.toggle('small', narrow);
    for (const t of tags) {
      const l = lines.get(t.id); t.show = t.on && l.drawn && l.alpha[t.i] > 0.3 && !(narrow && active && t.id !== active);
      if (!t.show) continue;
      v.fromArray(l.pts[t.i]).project(camera); t.x = (v.x + 1) * W / 2; t.y = (1 - v.y) * H / 2 - 13; t.w = t.kind ? t.el.offsetWidth : size;
      const twin = shown.find((o) => o.id === t.id && !o.kind && !t.kind && Math.hypot(o.x - t.x, o.y - t.y) < 34); if (twin) t.show = false; else shown.push(t);
    }
    const gap = size + 5;                                                  // rings and a little air
    for (let pass = 0; pass < 8; pass++) for (let i = 0; i < shown.length; i++) for (let j = i + 1; j < shown.length; j++) {
      const a = shown[i], b = shown[j], k = gap / ((a.w + b.w) / 2 + 5), dx = (b.x - a.x) * k || 0.1, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d >= gap) continue;
      const push = (gap - d) / 2 / d; a.x -= dx * push / k; b.x += dx * push / k; a.y -= dy * push; b.y += dy * push;
    }
    for (const t of tags) {
      if (t.kind && t.show) t.x = THREE.MathUtils.clamp(t.x, t.w / 2 + 6, W - t.w / 2 - 6);   // words stay in view
      t.el.classList.toggle('off', !t.show); t.el.classList.toggle('dim', !!active && t.id !== active); t.el.classList.toggle('focus', t.id === active);
      if (t.show) t.el.style.transform = `translate(${(t.x - t.w / 2).toFixed(1)}px,${(t.y - size / 2).toFixed(1)}px)`;
    }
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
    labels.set(entries); placeTags(); paint();
  }

  // ---- highlight

  const lit = []; let litCable = null;
  function paint() {
    for (const e of lit.splice(0)) e.m.emissive.copy(e.was);
    const mark = (nodes, k) => { for (const n of nodes) n.traverse((o) => { if (o.isMesh && o.material.emissive && o.material.emissive.getHex() === 0) { lit.push({ m: o.material, was: o.material.emissive.clone() }); o.material.emissive.copy(ACCENT).multiplyScalar(k); } }); };
    if (state.part && rigs.size) mark(rigs.get(state.box).nodesOf.get(state.part) || [], 0.42);
    if (hover?.box && rigs.size) { const r = rigs.get(hover.box); mark(hover.part ? r.nodesOf.get(hover.part) : state.step === 3 ? [] : [r.group], state.step === 3 ? 0.24 : 0.1); }
    labels.focus(state.step === 3 ? hover?.part || state.part : hover?.box);
    if (activeCable() !== litCable && ready) { litCable = activeCable(); drawCables(pose); placeTags(); }
    draw();
  }
  function setHover(h) {
    if (h?.box === hover?.box && h?.part === hover?.part && h?.cable === hover?.cable) return;
    hover = h; canvas.style.cursor = h && (state.step !== 3 || h.part || h.cable) ? 'pointer' : ''; paint(); onHover?.(h);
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
      place(between(tween.from, tween.view, k));
      if (t === 1) { tween = null; controls.enabled = true; controls.update(); } else more = true;
    } else more = controls.update();
    renderer.render(scene, camera); labels.update(camera, W, H); moveTags();
    if (more) draw();
  }

  // ---- input

  let down = null, pointer = null;
  const ndc = (e) => { const r = canvas.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2]; };
  const onDown = (e) => { down = { x: e.clientX, y: e.clientY }; };
  const onUp = (e) => { const d = down; down = null; if (!d || e.button || tween || !ready || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) return; onPick(pickAt(...ndc(e), e.pointerType === 'touch')); };
  const onMove = (e) => {
    if (e.pointerType === 'touch' || down || tween || !ready) return;
    if (!pointer) requestAnimationFrame(() => { const p = pointer; pointer = null; if (!p || tween || down || gone) return; const h = pickAt(...p); setHover(h?.cable ? h : h && (state.step !== 3 || h.part) ? { box: h.box, part: state.step === 3 ? h.part : null } : null); });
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
  function reset() { rear = false; if (!ready) return; moved = false; go(); }
  function flip() { rear = !rear; if (ready) { moved = false; go(); } return rear; }
  function setPower(on) { powered = on; if (ready) { applyPose(pose); draw(); } }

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
    labels.set([]); tagLayer.replaceChildren(); scene.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); for (const m of [].concat(o.material)) { m.map?.dispose(); m.dispose(); } } }); scene.environment?.dispose(); renderer.dispose();
  }

  return { load, setState, setNames(n) { names = n; relabel(); }, point: setHover, setStill(v) { still = v; controls.enableDamping = !v; if (v && tween) tween.t0 = -1e9; draw(); }, orbit, zoom, reset, flip, setPower, dispose };
}
