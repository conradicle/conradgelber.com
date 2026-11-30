// Rackwright's 3D rack view. Builds to ../hub/tools/rackwright/scene.js with
// `npm run build:rack`. Library and drawing code only; the rack data comes
// from the page.
//
// Everything is drawn to real EIA-310 dimensions, in metres:
//   1U = 44.45 mm, with three rail holes per unit at 6.35, 22.225 and 38.1 mm.
//   19-inch: 450 mm between rails, 482.6 mm across the ears.
//   10-inch: 222.25 mm between rails, 254 mm across the ears.
// Devices sit flush with the front rails and run back by their own depth, so
// one deeper than the frame visibly sticks out of the back.
//
// Each device kind gets the parts you would see on the real thing: ports and
// SFP cages on switches, drive caddies on servers and NAS units, outlets on
// PDUs, a screen on a UPS, boards on a Pi mount. A port count in the name
// ("Switch, 48 port") changes how many ports are drawn.

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const U = 0.04445;
const SPEC = {
  19: { opening: 0.45, ears: 0.4826, body: 0.43, label: 0.09 },
  10: { opening: 0.22225, ears: 0.254, body: 0.21, label: 0.052 },
};
const POST_W = 0.022;
const POST_D = 0.018;
const BASE = 0.028;
const HOLES = [0.00635, 0.022225, 0.0381];
const DARK = 0x0b0f13;
const LABEL_BG = '#f1f3f4';
const LABEL_FG = '#14181c';

const reduceMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

function portCount(d, fallback) {
  const m = /(\d+)\s*-?\s*(port|outlet)/i.exec(d.name || '');
  return m ? Math.min(96, Math.max(1, Number(m[1]))) : fallback;
}

// Small repeated parts (ports, holes, drive caddies) are batched into one
// InstancedMesh per size and material, so a full 42U rack stays light.
class Parts {
  constructor(group) {
    this.group = group;
    this.boxes = new Map();
    this.cyls = new Map();
  }
  box(w, h, d, mat, x, y, z) {
    const key = `${w.toFixed(5)},${h.toFixed(5)},${d.toFixed(5)}|${mat.uuid}`;
    let e = this.boxes.get(key);
    if (!e) this.boxes.set(key, (e = { w, h, d, mat, at: [] }));
    e.at.push(x, y, z);
  }
  // A disc facing front or back (axis along z).
  disc(r, len, mat, x, y, z) {
    const key = `${r.toFixed(5)},${len.toFixed(5)}|${mat.uuid}`;
    let e = this.cyls.get(key);
    if (!e) this.cyls.set(key, (e = { r, len, mat, at: [] }));
    e.at.push(x, y, z);
  }
  flush() {
    const m = new THREE.Matrix4();
    const make = (geom, mat, at) => {
      const n = at.length / 3;
      const im = new THREE.InstancedMesh(geom, mat, n);
      for (let i = 0; i < n; i++) im.setMatrixAt(i, m.makeTranslation(at[i * 3], at[i * 3 + 1], at[i * 3 + 2]));
      im.instanceMatrix.needsUpdate = true;
      im.raycast = () => {};
      this.group.add(im);
    };
    for (const e of this.boxes.values()) make(new THREE.BoxGeometry(e.w, e.h, e.d), e.mat, e.at);
    for (const e of this.cyls.values()) {
      const g = new THREE.CylinderGeometry(e.r, e.r, e.len, 20);
      g.rotateX(Math.PI / 2);
      make(g, e.mat, e.at);
    }
  }
}

function textCanvas(text, { w = 512, h = 96, bg = null, fg = '#000', size = 52, weight = 500, outline = null, align = 'left' } = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d');
  if (bg) { x.fillStyle = bg; x.fillRect(0, 0, w, h); }
  x.font = `${weight} ${size}px "IBM Plex Sans", system-ui, sans-serif`;
  x.textBaseline = 'middle';
  x.textAlign = align;
  let t = String(text);
  const max = w - 32;
  if (x.measureText(t).width > max) {
    while (t.length > 1 && x.measureText(t + '…').width > max) t = t.slice(0, -1);
    t += '…';
  }
  const tx = align === 'center' ? w / 2 : 16;
  if (outline) { x.lineWidth = size * 0.22; x.strokeStyle = outline; x.lineJoin = 'round'; x.strokeText(t, tx, h / 2 + 2); }
  x.fillStyle = fg;
  x.fillText(t, tx, h / 2 + 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createRackScene({ canvas, onSelect, onHover }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.01, 60);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.09;
  controls.maxPolarAngle = Math.PI * 0.495;
  controls.minDistance = 0.25;
  controls.maxDistance = 9;
  controls.screenSpacePanning = true;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x3a3f44, 1.5));
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(1.2, 3.2, 2.2);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -1.6; key.shadow.camera.right = 1.6;
  key.shadow.camera.top = 2.6; key.shadow.camera.bottom = -1.6;
  key.shadow.camera.near = 0.5; key.shadow.camera.far = 8;
  key.shadow.bias = -0.0004;
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xffffff, 0.8);
  fill.position.set(-2, 1.4, -1.8);
  scene.add(fill);
  const front = new THREE.DirectionalLight(0xffffff, 0.6);
  front.position.set(0, 0.8, 3);
  scene.add(front);

  const world = new THREE.Group();
  scene.add(world);

  let devices = new Map(); // id -> { group, mats: [..], slide }
  let pickable = [];
  let lastKey = '';
  let framedFor = '';
  let running = false;
  let hovered = null;
  let selectedId = null;
  let palette = null;
  let frameInfo = { H: 0.5, D: 0.6, width: 19 };
  let camAnim = null;
  let currentView = 'iso';

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downAt = null;
  let moveEvent = null;

  function disposeAll() {
    world.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      for (const m of mats) { if (m.map) m.map.dispose(); m.dispose(); }
    });
    world.clear();
    devices = new Map();
    pickable = [];
    hovered = null;
  }

  function mesh(parent, geom, mat, x, y, z, opts = {}) {
    const m = new THREE.Mesh(geom, mat);
    m.position.set(x, y, z);
    if (opts.cast) m.castShadow = true;
    if (opts.receive) m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  function sprite(parent, text, x, y, z, height = 0.02) {
    const tex = textCanvas(text, { w: 640, h: 96, fg: palette.ink, outline: palette.paper, size: 50, weight: 500, align: 'center' });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
    s.scale.set(height * (640 / 96), height, 1);
    s.position.set(x, y, z);
    s.renderOrder = 10;
    parent.add(s);
    return s;
  }

  function line(parent, points, mat) {
    const g = new THREE.BufferGeometry().setFromPoints(points.map((p) => new THREE.Vector3(...p)));
    const l = new THREE.LineSegments(g, mat);
    parent.add(l);
    return l;
  }

  // ---------- the frame ----------

  function buildFrame(rack, spec, mats, opts) {
    const H = rack.units * U;
    const D = rack.depth / 1000;
    const px = spec.opening / 2 + POST_W / 2;
    const frame = new THREE.Group();
    world.add(frame);
    const parts = new Parts(frame);
    const postH = H + BASE * 2;

    // Four posts, front faces on z = 0 and the rear posts at the frame depth.
    for (const x of [-px, px]) {
      for (const z of [-POST_D / 2, -D + POST_D / 2]) {
        mesh(frame, new THREE.BoxGeometry(POST_W, postH, POST_D), mats.frame, x, H / 2, z, { cast: true });
      }
      // Side rails top and bottom.
      for (const y of [-BASE + 0.008, H + BASE - 0.008]) {
        mesh(frame, new THREE.BoxGeometry(POST_W * 0.8, 0.016, D - POST_D * 2), mats.frame, x, y, -D / 2, { cast: true });
      }
    }
    // Front and rear cross bars.
    for (const z of [-POST_D / 2, -D + POST_D / 2]) {
      for (const y of [-BASE + 0.008, H + BASE - 0.008]) {
        mesh(frame, new THREE.BoxGeometry(spec.opening, 0.016, POST_D * 0.8), mats.frame, 0, y, z, { cast: true });
      }
    }
    // Top and bottom plates.
    const plateW = spec.opening + POST_W * 2;
    mesh(frame, new THREE.BoxGeometry(plateW, 0.004, D), mats.plate, 0, -BASE, -D / 2, { cast: true, receive: true });
    mesh(frame, new THREE.BoxGeometry(plateW, 0.004, D), mats.plate, 0, H + BASE, -D / 2, { cast: true });
    // Feet.
    for (const x of [-px, px]) for (const z of [-POST_D, -D + POST_D]) {
      mesh(frame, new THREE.CylinderGeometry(0.012, 0.014, 0.012, 16), mats.rubber, x, -BASE - 0.008, z, { cast: true });
    }
    // Carry handle on small desktop racks.
    if (rack.units <= 12) {
      const hw = Math.min(0.16, spec.opening * 0.55);
      mesh(frame, new THREE.BoxGeometry(hw, 0.012, 0.018), mats.frame, 0, H + BASE + 0.045, -D / 2, { cast: true });
      for (const x of [-hw / 2 + 0.006, hw / 2 - 0.006]) mesh(frame, new THREE.BoxGeometry(0.012, 0.045, 0.018), mats.frame, x, H + BASE + 0.022, -D / 2, { cast: true });
    }

    // Square rail holes, three per unit, front and rear.
    for (let u = 0; u < rack.units; u++) {
      for (const off of HOLES) {
        const y = u * U + off;
        for (const x of [-px, px]) {
          parts.box(0.0095, 0.0095, 0.001, mats.dark, x, y, 0.0002);
          parts.box(0.0095, 0.0095, 0.001, mats.dark, x, y, -D - 0.0002);
        }
      }
      // A faint line at each unit boundary.
      for (const x of [-px, px]) parts.box(POST_W, 0.0007, 0.0012, mats.tick, x, u * U, 0.0005);
    }
    parts.box(POST_W, 0.0007, 0.0012, mats.tick, -px, H, 0.0005);
    parts.box(POST_W, 0.0007, 0.0012, mats.tick, px, H, 0.0005);
    parts.flush();

    // U numbers down the left front post.
    if (opts.labels) {
      const per = 40;
      const c = document.createElement('canvas');
      c.width = 64;
      c.height = rack.units * per;
      const x = c.getContext('2d');
      x.font = '500 22px "IBM Plex Sans", system-ui, sans-serif';
      x.textAlign = 'right';
      x.textBaseline = 'middle';
      x.fillStyle = palette.inkSoft;
      for (let u = 1; u <= rack.units; u++) x.fillText(String(u), 58, c.height - (u - 0.5) * per);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(0.02, H), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
      plane.position.set(-px - POST_W / 2 - 0.012, H / 2, 0.001);
      frame.add(plane);
    }

    // Optional side panels, like an enclosed cabinet.
    if (opts.sidePanels) {
      for (const x of [-(spec.opening / 2 + POST_W), spec.opening / 2 + POST_W]) {
        const p = mesh(frame, new THREE.PlaneGeometry(D, postH), mats.glass, x, H / 2, -D / 2);
        p.rotation.y = Math.PI / 2;
        p.renderOrder = 5;
      }
    }

    // Floor: a soft contact shadow and a faint grid.
    const floor = mesh(world, new THREE.PlaneGeometry(6, 6), new THREE.ShadowMaterial({ opacity: 0.28 }), 0, -BASE - 0.0141, -D / 2, { receive: true });
    floor.rotation.x = -Math.PI / 2;
    const grid = new THREE.GridHelper(4, 40, palette.grid, palette.grid);
    grid.position.set(0, -BASE - 0.014, -D / 2);
    grid.material.transparent = true;
    grid.material.opacity = 0.22;
    world.add(grid);
  }

  // ---------- devices ----------

  function buildDevice(d, rack, spec, mats, opts) {
    const selected = d.id === selectedId;
    const g = new THREE.Group();
    world.add(g);
    const parts = new Parts(g);
    const h = d.size * U - 0.0014;
    const y0 = (d.u - 1) * U + 0.0007;
    const yc = y0 + h / 2;
    const depth = Math.max(0.02, (d.depth || 20) / 1000);
    const bw = spec.body;
    const FZ = 0.0036; // front surface
    const RZ = -depth - 0.0004; // rear surface
    const faceMat = new THREE.MeshStandardMaterial({ color: selected ? palette.accent : palette.face, roughness: 0.5, metalness: 0.35, emissive: 0x000000 });
    const bodyMat = new THREE.MeshStandardMaterial({ color: palette.device, roughness: 0.6, metalness: 0.4, emissive: 0x000000 });
    const own = [];
    const pick = (m) => { m.userData.id = d.id; pickable.push(m); own.push(m); return m; };

    if (d.kind === 'shelf') {
      const lip = Math.min(h, 0.028);
      pick(mesh(g, new THREE.BoxGeometry(bw, 0.003, depth), bodyMat, 0, y0 + 0.0015, -depth / 2, { cast: true, receive: true }));
      pick(mesh(g, new THREE.BoxGeometry(spec.ears, lip, 0.003), faceMat, 0, y0 + lip / 2, 0.0015, { cast: true }));
      for (const x of [-bw / 2 + 0.001, bw / 2 - 0.001]) parts.box(0.002, lip * 0.7, depth, mats.metal, x, y0 + lip * 0.35, -depth / 2);
      // Vent slots in the tray floor.
      for (let i = 0; i < Math.floor(depth / 0.03); i++) parts.box(bw * 0.7, 0.0005, 0.006, mats.dark, 0, y0 + 0.0031, -0.02 - i * 0.03);
      // Mini PCs on a shelf named for them.
      if (/mini ?pc|nuc|tiny|micro/i.test(d.name)) {
        const pcW = 0.117, pcH = Math.min(0.038, h - 0.008), pcD = Math.min(0.112, depth - 0.01);
        const n = Math.max(1, Math.floor((bw - 0.01) / (pcW + 0.008)));
        const start = -((n - 1) * (pcW + 0.008)) / 2;
        for (let i = 0; i < n; i++) {
          const x = start + i * (pcW + 0.008);
          const pc = mesh(g, new THREE.BoxGeometry(pcW, pcH, pcD), mats.pc, x, y0 + 0.003 + pcH / 2, -0.006 - pcD / 2, { cast: true });
          pick(pc);
          parts.disc(0.0035, 0.001, mats.led, x - pcW / 2 + 0.012, y0 + 0.003 + pcH / 2, -0.0055);
          parts.box(0.012, 0.005, 0.001, mats.dark, x + 0.02, y0 + 0.003 + pcH / 2, -0.0055);
          parts.box(0.012, 0.005, 0.001, mats.dark, x + 0.036, y0 + 0.003 + pcH / 2, -0.0055);
        }
      }
    } else {
      pick(mesh(g, new THREE.BoxGeometry(bw - 0.002, h, depth - 0.003), bodyMat, 0, yc, -depth / 2 - 0.0015, { cast: true, receive: true }));
      const fp = pick(mesh(g, new THREE.BoxGeometry(spec.ears, h, 0.003), faceMat, 0, yc, 0.0015, { cast: true }));
      const outline = new THREE.LineSegments(new THREE.EdgesGeometry(fp.geometry), selected ? mats.lineStrong : mats.line);
      outline.position.copy(fp.position);
      g.add(outline);
    }

    // Rack screws through the ears, one per unit.
    for (let u = 0; u < d.size; u++) {
      for (const x of [-(spec.ears / 2 - 0.0085), spec.ears / 2 - 0.0085]) parts.disc(0.0042, 0.002, mats.screw, x, y0 + u * U + HOLES[1], 0.0035);
    }

    // Layout across the faceplate: power light, name tag, then the detail area.
    const left = -bw / 2 + 0.006;
    const ledX = left + 0.004;
    const tagX0 = left + 0.011;
    const tagW = spec.label;
    const tagH = Math.min(tagW / (512 / 96), h * 0.42);
    const tagY = d.size > 1 ? y0 + h - tagH / 2 - 0.006 : yc;
    const x0 = tagX0 + tagW + 0.008;
    const x1 = bw / 2 - 0.006;
    const areaW = x1 - x0;
    const showLed = d.watts > 0 || ['switch', 'router', 'server', 'nas', 'ups', 'pi'].includes(d.kind);
    if (showLed && d.kind !== 'shelf') parts.disc(0.0022, 0.0012, mats.led, ledX, tagY, FZ);
    if (opts.labels && d.kind !== 'shelf') {
      const tex = textCanvas(d.name, { bg: LABEL_BG, fg: LABEL_FG, size: 50 });
      const tag = new THREE.Mesh(new THREE.PlaneGeometry(tagW, tagH), new THREE.MeshBasicMaterial({ map: tex }));
      tag.position.set(tagX0 + tagW / 2, tagY, FZ + 0.0003);
      g.add(tag);
    }

    // A row of RJ45 ports with link lights. Returns the x after the last port.
    const ports = (n, rows, ax0, ax1, group = 6) => {
      const cols = Math.ceil(n / rows);
      const groups = Math.ceil(cols / group);
      const pitch = Math.min(0.0148, (ax1 - ax0) / (cols + (groups - 1) * 0.5));
      const pw = pitch * 0.8;
      const ph = Math.min(0.0115, (h - 0.012) / rows - 0.004);
      const total = cols * pitch + (groups - 1) * pitch * 0.5;
      const sx = ax0 + ((ax1 - ax0) - total) / 2;
      for (let r = 0; r < rows; r++) {
        const y = rows === 1 ? yc - 0.001 : yc + (r === 0 ? 1 : -1) * (ph / 2 + 0.0025);
        for (let c = 0; c < cols && r * cols + c < n; c++) {
          const x = sx + c * pitch + Math.floor(c / group) * pitch * 0.5 + pitch / 2;
          parts.box(pw, ph, 0.002, mats.dark, x, y, FZ - 0.0005);
          parts.box(pw * 0.34, ph * 0.22, 0.001, mats.metal, x, y - ph * 0.28, FZ + 0.0006);
          const i = r * cols + c;
          if ((i * 7 + 3) % 5 < 3) parts.box(0.0016, 0.0012, 0.001, mats.led, x - pw * 0.3, y + (r === 0 ? ph / 2 + 0.0014 : -ph / 2 - 0.0014), FZ);
        }
      }
      return sx + total;
    };
    const sfps = (n, ax0) => {
      for (let i = 0; i < n; i++) {
        const x = ax0 + i * 0.0165 + 0.008;
        parts.box(0.0145, 0.0105, 0.002, mats.metal, x, yc, FZ - 0.0004);
        parts.box(0.0118, 0.0075, 0.0021, mats.dark, x, yc, FZ - 0.0002);
      }
      return ax0 + n * 0.0165;
    };
    const vents = (ax0, ax1, rows, slotH = 0.0016) => {
      const w = ax1 - ax0;
      if (w < 0.01) return;
      const n = Math.max(1, Math.floor(w / 0.0085));
      for (let r = 0; r < rows; r++) {
        const y = yc + (r - (rows - 1) / 2) * Math.min(0.006, (h - 0.012) / rows);
        for (let i = 0; i < n; i++) parts.box(0.0055, slotH, 0.001, mats.dark, ax0 + (i + 0.5) * (w / n), y, FZ);
      }
    };
    const fans = (n, z, r) => {
      const span = bw * 0.6;
      for (let i = 0; i < n; i++) {
        const x = -span / 2 + (i + 0.5) * (span / n);
        parts.disc(r, 0.0015, mats.dark, x, yc, z);
        parts.disc(r * 0.35, 0.0018, mats.metal, x, yc, z);
      }
    };
    const outlets = (n, ax0, ax1, z) => {
      const pitch = Math.min(0.026, (ax1 - ax0) / n);
      const sx = ax0 + ((ax1 - ax0) - pitch * n) / 2;
      for (let i = 0; i < n; i++) {
        const x = sx + (i + 0.5) * pitch;
        parts.box(Math.min(0.018, pitch * 0.82), Math.min(0.013, h - 0.014), 0.002, mats.dark, x, yc, z);
        parts.box(0.002, 0.004, 0.0022, mats.metal, x - 0.004, yc + 0.001, z);
        parts.box(0.002, 0.004, 0.0022, mats.metal, x + 0.004, yc + 0.001, z);
      }
    };
    const caddies = (cols, rows, cw, ch, ax0, ax1, slim) => {
      const gapX = ((ax1 - ax0) - cols * cw) / Math.max(1, cols);
      const gapY = ((h - 0.006) - rows * ch) / rows;
      for (let r = 0; r < rows; r++) {
        const y = y0 + 0.003 + gapY / 2 + r * (ch + gapY) + ch / 2;
        for (let c = 0; c < cols; c++) {
          const x = ax0 + gapX / 2 + c * (cw + gapX) + cw / 2;
          parts.box(cw, ch, 0.003, mats.tray, x, y, FZ);
          if (slim) {
            parts.box(cw * 0.7, ch * 0.18, 0.0012, mats.dark, x, y - ch * 0.32, FZ + 0.002);
            parts.box(0.0018, 0.0018, 0.001, mats.led, x, y + ch * 0.4, FZ + 0.002);
          } else {
            parts.box(cw * 0.22, ch * 0.62, 0.0012, mats.dark, x + cw * 0.34, y, FZ + 0.002);
            for (let v = 0; v < 4; v++) parts.box(cw * 0.48, 0.0011, 0.001, mats.dark, x - cw * 0.12, y + (v - 1.5) * ch * 0.18, FZ + 0.0018);
            parts.box(0.0018, 0.0018, 0.001, mats.led, x - cw * 0.44, y + ch * 0.32, FZ + 0.002);
          }
        }
      }
    };

    const wide = rack.width !== 10;
    switch (d.kind) {
      case 'patch': {
        const n = portCount(d, wide ? 24 : 12);
        ports(n, n > (wide ? 24 : 12) ? 2 : 1, x0, x1, wide ? 6 : 6);
        // Keystone backs behind the panel.
        for (let i = 0; i < Math.min(n, 48); i++) {
          const cols = Math.min(n, wide ? 24 : 12);
          const x = x0 + (i % cols + 0.5) * (areaW / cols);
          parts.box(0.011, 0.014, Math.min(0.026, depth * 0.6), mats.metal, x, yc, -0.0045 - Math.min(0.026, depth * 0.6) / 2);
        }
        break;
      }
      case 'switch': {
        const n = portCount(d, wide ? 24 : 8);
        const s = n >= 8 ? (wide ? 4 : 2) : 0;
        const sfpW = s * 0.0165 + 0.006;
        ports(n, n > (wide ? 24 : 12) ? 2 : 1, x0, x1 - sfpW, wide ? 6 : 4);
        sfps(s, x1 - sfpW + 0.004);
        outlets(1, -bw / 2 + 0.02, -bw / 2 + 0.05, RZ);
        fans(wide ? 2 : 1, RZ, Math.min(0.016, h * 0.36));
        break;
      }
      case 'router': {
        const n = portCount(d, wide ? 8 : 4);
        const s = wide ? 2 : 1;
        const consoleW = 0.016;
        const end = ports(n, 1, x0, x1 - s * 0.0165 - consoleW - 0.006);
        sfps(s, end + 0.006);
        parts.box(0.0095, 0.0075, 0.002, mats.metal, x1 - consoleW / 2, yc, FZ);
        outlets(1, -bw / 2 + 0.02, -bw / 2 + 0.05, RZ);
        break;
      }
      case 'server': {
        if (d.size === 1) {
          const n = wide ? 8 : 4;
          const cw = Math.min(0.02, (areaW * 0.72) / n - 0.002);
          caddies(n, 1, cw, h - 0.008, x0, x0 + areaW * 0.72, true);
          parts.disc(0.003, 0.002, mats.metal, x1 - 0.008, yc + 0.006, FZ);
          parts.box(0.012, 0.005, 0.001, mats.dark, x1 - 0.01, yc - 0.008, FZ);
          vents(x0 + areaW * 0.74, x1 - 0.02, 3);
        } else {
          const cols = wide ? 4 : 2;
          const rows = Math.max(1, Math.min(3 * Math.floor(d.size / 2) || 1, Math.floor((h - 0.006) / 0.027)));
          caddies(cols, rows, (areaW - 0.02) / cols - 0.004, Math.min(0.0255, (h - 0.006) / rows - 0.002), x0, x1 - 0.02, false);
          parts.disc(0.0035, 0.002, mats.metal, x1 - 0.01, y0 + h - 0.01, FZ);
        }
        // Rear: two hot-swap PSUs on the right, NIC ports, a management port.
        const psuW = wide ? 0.07 : 0.05;
        const psuH = Math.min(0.04, h - 0.004);
        for (let i = 0; i < 2 && psuH > 0.01; i++) {
          const x = bw / 2 - 0.01 - psuW / 2 - i * (psuW + 0.004);
          const py = d.size === 1 ? yc : y0 + 0.003 + psuH / 2 + i * 0;
          parts.box(psuW, psuH, 0.006, mats.tray, x, py, RZ - 0.003);
          parts.disc(Math.min(0.014, psuH * 0.38), 0.0016, mats.dark, x - psuW * 0.18, py, RZ - 0.0062);
          parts.box(0.012, 0.009, 0.002, mats.dark, x + psuW * 0.3, py, RZ - 0.0062);
        }
        for (let i = 0; i < 4; i++) parts.box(0.011, 0.009, 0.002, mats.dark, -bw / 2 + 0.03 + i * 0.014, yc, RZ - 0.001);
        if (d.size > 1) fans(wide ? 3 : 2, RZ - 0.001, Math.min(0.03, h * 0.3));
        break;
      }
      case 'nas': {
        const cols = wide ? 4 : 2;
        const ch = Math.min(0.03, h * 0.62);
        caddies(cols, 1, (areaW - 0.016) / cols - 0.004, ch, x0, x1 - 0.016, false);
        parts.disc(0.0035, 0.002, mats.metal, x1 - 0.008, yc, FZ);
        fans(2, RZ - 0.001, Math.min(0.034, h * 0.38));
        for (let i = 0; i < 2; i++) parts.box(0.011, 0.009, 0.002, mats.dark, bw / 2 - 0.03 - i * 0.014, yc, RZ - 0.001);
        outlets(1, bw / 2 - 0.09, bw / 2 - 0.06, RZ);
        break;
      }
      case 'pi': {
        const n = wide ? 6 : 3;
        const slot = areaW / n;
        for (let i = 0; i < n; i++) {
          const x = x0 + (i + 0.5) * slot;
          parts.box(slot - 0.006, h - 0.01, 0.0012, mats.dark, x, yc, FZ - 0.0003);
          // Board edge, two USB stacks and an Ethernet jack, as seen from the front.
          parts.box(slot - 0.01, 0.0016, 0.004, mats.board, x, yc - 0.012, FZ - 0.002);
          parts.box(0.013, 0.014, 0.004, mats.metal, x - slot * 0.22, yc - 0.004, FZ - 0.0005);
          parts.box(0.013, 0.014, 0.004, mats.metal, x + 0.0, yc - 0.004, FZ - 0.0005);
          parts.box(0.015, 0.0125, 0.004, mats.metal, x + slot * 0.24, yc - 0.004, FZ - 0.0005);
          parts.box(0.011, 0.008, 0.0042, mats.dark, x + slot * 0.24, yc - 0.004, FZ - 0.0003);
          parts.box(0.0016, 0.0012, 0.001, mats.led, x - slot * 0.4, yc + 0.011, FZ);
        }
        break;
      }
      case 'ups': {
        const sw = wide ? 0.06 : 0.042;
        const shh = Math.min(0.022, h * 0.45);
        parts.box(sw, shh, 0.0015, mats.screen, x0 + sw / 2, yc + (d.size > 1 ? 0.006 : 0), FZ);
        for (let i = 0; i < 3; i++) parts.disc(0.0035, 0.002, mats.metal, x0 + sw + 0.012 + i * 0.011, yc + (d.size > 1 ? 0.006 : 0), FZ);
        vents(x0 + sw + 0.05, x1, Math.max(2, d.size * 3));
        const n = portCount({ name: d.rear }, wide ? 6 : 3);
        outlets(n, -bw / 2 + 0.02, bw / 2 - 0.06, RZ);
        parts.box(0.02, 0.014, 0.002, mats.dark, bw / 2 - 0.03, yc, RZ);
        break;
      }
      case 'pdu': {
        const n = portCount(d, wide ? 8 : 4);
        outlets(n, x0, x1 - 0.026, FZ);
        parts.box(0.014, 0.01, 0.003, mats.screen, x1 - 0.012, yc, FZ + 0.0005);
        parts.disc(0.004, 0.03, mats.cable, bw / 2 - 0.02, yc, RZ - 0.015);
        break;
      }
      case 'brush': {
        const sh = Math.min(0.012, h * 0.35);
        parts.box(areaW, sh, 0.0015, mats.dark, (x0 + x1) / 2, yc, FZ);
        const n = Math.floor(areaW / 0.0025);
        for (let i = 0; i < n; i++) parts.box(0.0007, sh * 0.9, 0.0018, mats.brush, x0 + (i + 0.5) * (areaW / n), yc, FZ + 0.0002);
        break;
      }
      case 'blank':
        vents(x0 + areaW * 0.3, x1 - areaW * 0.3, 1, 0.0012);
        break;
      case 'shelf':
        break;
      default:
        vents(x0 + areaW * 0.5, x1, Math.max(1, d.size * 2));
    }

    // Airflow: front to back through anything that draws power.
    if (opts.airflow && d.watts > 0) {
      const len = depth + 0.16;
      for (const x of wide ? [-bw * 0.25, bw * 0.25] : [0]) {
        const shaft = mesh(g, new THREE.CylinderGeometry(0.0022, 0.0022, len - 0.03, 8), mats.arrow, x, yc, 0.08 - (len - 0.03) / 2);
        shaft.rotation.x = Math.PI / 2;
        const head = mesh(g, new THREE.ConeGeometry(0.008, 0.025, 12), mats.arrow, x, yc, 0.08 - len + 0.0125);
        head.rotation.x = -Math.PI / 2;
      }
    }

    parts.flush();
    devices.set(d.id, { group: g, mats: [faceMat, bodyMat], slide: 0, depth, own });
  }

  function buildAnnotations(rack, spec, opts) {
    const H = rack.units * U;
    const D = rack.depth / 1000;
    const anyAir = opts.airflow && rack.devices.some((d) => d.watts > 0);
    if (anyAir) {
      sprite(world, 'Front: cool air in', 0, H + BASE + 0.03, 0.12, 0.026);
      sprite(world, 'Rear: warm air out', 0, H + BASE + 0.03, -D - 0.14, 0.026);
    }
    if (!opts.dims) return;
    const mat = new THREE.LineBasicMaterial({ color: palette.ink });
    const xr = spec.ears / 2 + 0.05;
    const yb = -BASE - 0.012;
    const t = 0.012;
    // Height, up the right front corner.
    line(world, [[xr, -BASE, 0.01], [xr, H + BASE, 0.01], [xr - t, -BASE, 0.01], [xr + t, -BASE, 0.01], [xr - t, H + BASE, 0.01], [xr + t, H + BASE, 0.01]], mat);
    sprite(world, `${rack.units}U · ${Math.round(rack.units * 44.45)} mm`, xr + 0.09, H / 2, 0.01, 0.026);
    // Depth, along the floor on the right.
    line(world, [[xr, yb, 0], [xr, yb, -D], [xr - t, yb, 0], [xr + t, yb, 0], [xr - t, yb, -D], [xr + t, yb, -D]], mat);
    sprite(world, `${rack.depth} mm deep`, xr + 0.07, yb + 0.025, -D / 2, 0.026);
    // Width, across the top front.
    const yt = H + BASE + (rack.units <= 12 ? 0.085 : 0.03);
    line(world, [[-spec.ears / 2, yt, 0.02], [spec.ears / 2, yt, 0.02], [-spec.ears / 2, yt - t, 0.02], [-spec.ears / 2, yt + t, 0.02], [spec.ears / 2, yt - t, 0.02], [spec.ears / 2, yt + t, 0.02]], mat);
    sprite(world, `${rack.width}-inch · ${Math.round(spec.ears * 1000)} mm across`, 0, yt + 0.026, 0.02, 0.026);
  }

  function build(rack, pal, opts) {
    disposeAll();
    palette = pal;
    const width = rack.width === 10 ? 10 : 19;
    const spec = SPEC[width];
    const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.35, ...extra });
    const mats = {
      frame: std(pal.frame, { metalness: 0.55, roughness: 0.45 }),
      plate: std(pal.frame, { transparent: true, opacity: 0.5, metalness: 0.3 }),
      rubber: std(0x15181b, { roughness: 0.9, metalness: 0 }),
      dark: new THREE.MeshStandardMaterial({ color: DARK, roughness: 0.85, metalness: 0.1 }),
      metal: std(0xa9b0b5, { metalness: 0.8, roughness: 0.35 }),
      screw: std(0x8c9398, { metalness: 0.85, roughness: 0.3 }),
      tray: std(pal.tray, { metalness: 0.5 }),
      pc: std(0x2a2f34, { metalness: 0.5, roughness: 0.45 }),
      board: std(0x2d5a3d, { roughness: 0.7, metalness: 0.1 }),
      brush: std(0x2a2e33, { roughness: 0.95, metalness: 0 }),
      cable: std(0x1a1d20, { roughness: 0.8, metalness: 0 }),
      led: new THREE.MeshBasicMaterial({ color: pal.accent }),
      screen: new THREE.MeshBasicMaterial({ color: pal.accent }),
      tick: new THREE.MeshBasicMaterial({ color: pal.inkSoft }),
      arrow: new THREE.MeshBasicMaterial({ color: pal.accent, transparent: true, opacity: 0.85 }),
      glass: new THREE.MeshStandardMaterial({ color: pal.frame, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false, roughness: 0.2, metalness: 0.1 }),
      line: new THREE.LineBasicMaterial({ color: pal.edge, transparent: true, opacity: 0.55 }),
      lineStrong: new THREE.LineBasicMaterial({ color: pal.ink }),
    };
    buildFrame(rack, spec, mats, opts);
    for (const d of rack.devices) buildDevice(d, rack, spec, mats, opts);
    buildAnnotations(rack, spec, opts);
    applyHover(hovered);
    frameInfo = { H: rack.units * U, D: rack.depth / 1000, width };
    const frameKey = `${rack.id}:${rack.units}:${rack.depth}:${width}`;
    if (frameKey !== framedFor) {
      framedFor = frameKey;
      setView(currentView, true);
    }
  }

  function update(rack, sel, pal, opts) {
    selectedId = sel;
    const k = JSON.stringify([rack, sel, pal, opts]);
    if (k === lastKey) return;
    lastKey = k;
    build(rack, pal, opts);
    for (const [id, dev] of devices) dev.target = opts.pullOut && id === sel ? Math.min(dev.depth * 0.55, 0.32) : 0;
    render();
  }

  // ---------- camera ----------

  function viewPose(name) {
    const { H, D, width } = frameInfo;
    const ears = SPEC[width].ears;
    const target = new THREE.Vector3(0, H / 2, -D / 2);
    const sizes = {
      front: Math.max(H + 0.2, ears * 1.25),
      rear: Math.max(H + 0.2, ears * 1.25),
      side: Math.max(H + 0.2, D * 1.25),
      top: Math.max(D, ears) * 1.5,
    };
    const size = sizes[name] || Math.max(H + 0.16, D * 0.9, 0.5);
    const dist = (size / (2 * Math.tan((camera.fov * Math.PI) / 360))) * 1.45;
    const dirs = {
      iso: [0.5, 0.36, 0.8],
      front: [0, 0.06, 1],
      rear: [0, 0.06, -1],
      side: [1, 0.08, 0],
      top: [0.02, 1, 0.35],
    };
    const v = new THREE.Vector3(...(dirs[name] || dirs.iso)).normalize().multiplyScalar(dist);
    return { pos: target.clone().add(v), target };
  }

  function setView(name, instant = false) {
    currentView = name;
    const to = viewPose(name);
    if (instant || reduceMotion()) {
      camera.position.copy(to.pos);
      controls.target.copy(to.target);
      controls.update();
      camAnim = null;
      render();
      return;
    }
    camAnim = { from: { pos: camera.position.clone(), target: controls.target.clone() }, to, t0: performance.now(), dur: 550 };
  }

  // ---------- hover and selection ----------

  function applyHover(id) {
    for (const [did, dev] of devices) {
      const on = did === id && did !== selectedId;
      for (const m of dev.mats) {
        m.emissive.set(on ? palette.accent : 0x000000);
        m.emissiveIntensity = on ? 0.18 : 0;
      }
    }
  }

  function hit(e) {
    const r = canvas.getBoundingClientRect();
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const h = raycaster.intersectObjects(pickable, false)[0];
    return h ? h.object.userData.id : null;
  }

  canvas.addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY]; camAnim = null; });
  canvas.addEventListener('pointerup', (e) => {
    if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) { downAt = null; return; }
    downAt = null;
    onSelect(hit(e));
  });
  canvas.addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') moveEvent = e; });
  canvas.addEventListener('pointerleave', () => {
    moveEvent = null;
    if (hovered) { hovered = null; applyHover(null); onHover && onHover(null); canvas.style.cursor = ''; }
  });
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); stop(); });

  // ---------- loop ----------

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

  function tick(now) {
    if (!running) return;
    if (camAnim) {
      const t = Math.min(1, (now - camAnim.t0) / camAnim.dur);
      const k = ease(t);
      camera.position.lerpVectors(camAnim.from.pos, camAnim.to.pos, k);
      controls.target.lerpVectors(camAnim.from.target, camAnim.to.target, k);
      if (t >= 1) camAnim = null;
    }
    controls.update();
    const instant = reduceMotion();
    for (const dev of devices.values()) {
      const target = dev.target || 0;
      if (Math.abs(dev.slide - target) > 0.0005) {
        dev.slide = instant ? target : dev.slide + (target - dev.slide) * 0.18;
        dev.group.position.z = dev.slide;
      }
    }
    if (moveEvent && !downAt) {
      const e = moveEvent;
      moveEvent = null;
      const id = hit(e);
      if (id !== hovered) {
        hovered = id;
        applyHover(id);
        canvas.style.cursor = id ? 'pointer' : '';
      }
      if (onHover) {
        const r = canvas.getBoundingClientRect();
        onHover(id ? { id, x: e.clientX - r.left, y: e.clientY - r.top } : null);
      }
    }
    render();
    requestAnimationFrame(tick);
  }

  function start() {
    if (running) return;
    running = true;
    resize();
    requestAnimationFrame(tick);
  }

  function stop() {
    running = false;
  }

  return { update, resize, start, stop, setView, get view() { return currentView; } };
}
