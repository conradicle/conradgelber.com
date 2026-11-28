// The Cesium globe for /governments/. Reuses Aspen's Cesium loader (same
// version, same CSP). No imagery and no Cesium ion token: the globe is a flat
// ocean colour with Natural Earth country shapes drawn on it as one batched
// primitive, so recolouring for a lens is a cheap attribute update.
import {loadCesium} from '../aspen/viewer.js?v=10';
import {countriesFromTopology, mainBox} from './topo.js?v=1';

const OCEAN = '#0f2133';
const SPACE = '#070d14';
const BORDER = '#08111b';
const TINY = 1.0; // degrees: features smaller than this get a point marker too

export async function createGlobe(container, {topology, countries, territories, phone, reduced, onHover, onPick}) {
  const C = await loadCesium();
  const features = countriesFromTopology(topology);
  const byName = new Map(countries.map(c => [c.ne, c.c]));
  const codeOf = name => byName.get(name) || territories[name] || null;
  const own = new Map(); // code -> features belonging to it directly (not territories)
  for (const f of features) {
    f.code = codeOf(f.name);
    f.territory = !byName.has(f.name) && !!territories[f.name];
    if (f.code && !f.territory) (own.get(f.code) || own.set(f.code, []).get(f.code)).push(f);
  }

  const viewer = new C.Viewer(container, {
    baseLayer: false, geocoder: false, animation: false, timeline: false, baseLayerPicker: false,
    sceneModePicker: false, navigationHelpButton: false, homeButton: false, fullscreenButton: false,
    selectionIndicator: false, infoBox: false, skyBox: false, skyAtmosphere: false,
    requestRenderMode: true, maximumRenderTimeChange: Infinity,
    // Performance: 2x anti-aliasing at most, and no more than 1.5 device
    // pixels per CSS pixel; flat shapes gain little from more.
    msaaSamples: phone ? 1 : 2, useBrowserRecommendedResolution: phone,
  });
  if (!phone) viewer.resolutionScale = Math.min(1, 1.5 / (devicePixelRatio || 1));
  const scene = viewer.scene;
  scene.fxaa = false;
  scene.backgroundColor = C.Color.fromCssColorString(SPACE);
  scene.globe.baseColor = C.Color.fromCssColorString(OCEAN);
  scene.globe.showGroundAtmosphere = false;
  scene.globe.enableLighting = false;
  scene.fog.enabled = false;
  if (scene.sun) scene.sun.show = false;
  if (scene.moon) scene.moon.show = false;
  viewer.targetFrameRate = phone ? 30 : 60;
  const ctl = scene.screenSpaceCameraController;
  ctl.minimumZoomDistance = 250000;
  ctl.maximumZoomDistance = 40000000;
  ctl.enableTilt = false;
  ctl.enableLook = false;
  const render = () => scene.requestRender();

  // One primitive for every country polygon, one for borders.
  const instances = [];
  const borders = [];
  const instanceIds = new Map(); // code -> [instance id]
  const toPositions = ring => {
    const pts = ring.length > 1 && ring[0][0] === ring.at(-1)[0] && ring[0][1] === ring.at(-1)[1] ? ring.slice(0, -1) : ring;
    return pts.length >= 3 ? C.Cartesian3.fromDegreesArray(pts.flat()) : null;
  };
  // 3 degrees: a chord sags at most about 2 km, under the shapes' 3 km lift,
  // and big countries need a fraction of the triangles.
  const granularity = C.Math.toRadians(3);
  const neutral = C.Color.fromCssColorString('#2b3b4f');
  const disputedCodes = new Set(countries.filter(c => c.st).map(c => c.c));
  const borderColor = C.ColorGeometryInstanceAttribute.fromColor(C.Color.fromCssColorString(BORDER));
  features.forEach((f, fi) => {
    const disputed = disputedCodes.has(f.code);
    f.polygons.forEach((poly, pi) => {
      const outer = toPositions(poly[0]);
      if (!outer) return;
      const holes = poly.slice(1).map(toPositions).filter(Boolean).map(h => new C.PolygonHierarchy(h));
      const id = `${f.code || '-'}|${fi}|${pi}`;
      instances.push(new C.GeometryInstance({
        id,
        geometry: new C.PolygonGeometry({
          polygonHierarchy: new C.PolygonHierarchy(outer, holes),
          // Disputed places sit a little higher, so a shape that overlaps its
          // claimant's (Western Sahara over Morocco) is the one drawn and picked.
          height: disputed ? 9000 : 3000, granularity,
          vertexFormat: C.PerInstanceColorAppearance.FLAT_VERTEX_FORMAT,
        }),
        attributes: {color: C.ColorGeometryInstanceAttribute.fromColor(neutral)},
      }));
      if (f.code) (instanceIds.get(f.code) || instanceIds.set(f.code, []).get(f.code)).push(id);
      borders.push(new C.GeometryInstance({
        geometry: new C.SimplePolylineGeometry({positions: outer.concat([outer[0]]), arcType: C.ArcType.GEODESIC, granularity}),
        attributes: {color: borderColor},
      }));
    });
  });
  const fills = scene.primitives.add(new C.Primitive({
    geometryInstances: instances,
    appearance: new C.PerInstanceColorAppearance({flat: true, translucent: false}),
    releaseGeometryInstances: true, allowPicking: true, asynchronous: true,
  }));
  scene.primitives.add(new C.Primitive({
    geometryInstances: borders,
    // Opaque: a translucent primitive turns on Cesium's costly
    // order-independent transparency pass for every frame.
    appearance: new C.PerInstanceColorAppearance({flat: true, translucent: false}),
    releaseGeometryInstances: true, allowPicking: false, asynchronous: true,
  }));

  // Point markers for microstates and small islands, so nobody has to hunt.
  const points = scene.primitives.add(new C.PointPrimitiveCollection());
  const markers = new Map();
  for (const c of countries) {
    const fs = own.get(c.c) || [];
    const box = fs.length ? fs.map(mainBox).reduce((a, b) => ((b[2] - b[0]) * (b[3] - b[1]) > (a[2] - a[0]) * (a[3] - a[1]) ? b : a)) : null;
    const tiny = !box || Math.max(box[2] - box[0], box[3] - box[1]) < TINY;
    if (!tiny) continue;
    const at = c.pt || (box ? [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2] : null);
    if (!at) continue;
    markers.set(c.c, points.add({
      id: {code: c.c, marker: true},
      position: C.Cartesian3.fromDegrees(at[0], at[1], 12000),
      pixelSize: phone ? 9 : 7, outlineWidth: 1.5,
      outlineColor: C.Color.fromCssColorString('#f6f2e6'), color: neutral,
    }));
  }

  // Colours: applied once the primitive is ready, then on every change.
  let colors = {};
  let hovered = null, selected = null, dirty = true;
  const parsed = new Map();
  const colorFor = code => {
    const css = colors[code] || '#2b3b4f';
    const base = parsed.get(css) || parsed.set(css, C.Color.fromCssColorString(css)).get(css);
    if (code && code === selected) return C.Color.lerp(base, C.Color.WHITE, 0.45, new C.Color());
    if (code && code === hovered) return C.Color.lerp(base, C.Color.WHITE, 0.28, new C.Color());
    return base;
  };
  // Only countries whose colour changed are rewritten: a hover touches two
  // countries, not all ~1,400 shapes.
  const applied = new Map(); // code -> colour last written
  const attrCache = new Map(); // instance id -> attributes object
  const apply = () => {
    if (!fills.ready) return false;
    const codes = new Set([...instanceIds.keys(), ...markers.keys()]);
    for (const code of codes) {
      const color = colorFor(code);
      const key = color.toCssHexString();
      if (applied.get(code) === key) continue;
      applied.set(code, key);
      const value = C.ColorGeometryInstanceAttribute.toValue(color);
      for (const id of instanceIds.get(code) || []) {
        let attrs = attrCache.get(id);
        if (!attrs) { attrs = fills.getGeometryInstanceAttributes(id); if (attrs) attrCache.set(id, attrs); }
        if (attrs) attrs.color = value;
      }
      const marker = markers.get(code);
      if (marker) marker.color = color;
    }
    dirty = false;
    render();
    return true;
  };
  let markReady;
  const ready = new Promise(r => { markReady = r; });
  scene.postRender.addEventListener(() => { if (dirty) apply(); if (fills.ready) markReady(); });
  const repaint = () => { dirty = true; if (!apply()) render(); };

  // Camera: a slow spin until the first touch (never with reduced motion).
  const home = C.Cartesian3.fromDegrees(12, 22, phone ? 21000000 : 19000000);
  viewer.camera.setView({destination: home});
  let spinning = !reduced, last = performance.now(), frame;
  const spin = now => {
    // About 30 frames a second is plenty for a slow spin.
    if (now - last >= 32) {
      const dt = Math.min((now - last) / 1000, 0.1); last = now;
      if (spinning && !document.hidden) { viewer.camera.rotate(C.Cartesian3.UNIT_Z, -dt * 2 * Math.PI / 150); render(); }
    }
    if (spinning) frame = requestAnimationFrame(spin);
  };
  if (spinning) frame = requestAnimationFrame(spin);
  const stopSpin = () => { spinning = false; cancelAnimationFrame(frame); };

  // Picking.
  let pointerType = 'mouse', flying = false, dragging = false;
  const canvas = viewer.canvas;
  const onDown = e => { pointerType = e.pointerType || 'mouse'; dragging = true; stopSpin(); };
  const onUp = () => { dragging = false; };
  canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('pointerup', onUp);
  canvas.addEventListener('wheel', stopSpin, {passive: true});
  // One GPU pick gives both the country code and the feature's name.
  const pickAt = pos => {
    const hit = scene.pick(pos);
    if (!hit) return {code: null, name: null};
    if (hit.id?.code) return {code: hit.id.code, name: null};
    if (typeof hit.id === 'string') {
      const [code, fi] = hit.id.split('|');
      return {code: code === '-' ? null : code, name: features[Number(fi)]?.name || null};
    }
    return {code: null, name: null};
  };
  const handler = new C.ScreenSpaceEventHandler(canvas);
  let moveFrame = 0, pendingMove = null;
  handler.setInputAction(m => {
    pendingMove = m.endPosition;
    if (moveFrame) return;
    moveFrame = requestAnimationFrame(() => {
      moveFrame = 0;
      // No picking while dragging or flying, when it would cost the most.
      if (pointerType === 'touch' || dragging || flying) return;
      const {code, name} = pickAt(pendingMove);
      if (code !== hovered) { hovered = code; repaint(); }
      canvas.style.cursor = code ? 'pointer' : '';
      onHover(code, pendingMove.x, pendingMove.y, name);
    });
  }, C.ScreenSpaceEventType.MOUSE_MOVE);
  handler.setInputAction(click => {
    const {code, name} = pickAt(click.position);
    onPick(code, click.position.x, click.position.y, pointerType, name);
  }, C.ScreenSpaceEventType.LEFT_CLICK);

  const lost = e => { e.preventDefault(); container.dispatchEvent(new CustomEvent('globe-lost', {bubbles: true})); };
  canvas.addEventListener('webglcontextlost', lost);

  function boxFor(code) {
    const fs = own.get(code) || [];
    if (!fs.length) return null;
    const boxes = fs.map(mainBox);
    return boxes.reduce((a, b) => ((b[2] - b[0]) * (b[3] - b[1]) > (a[2] - a[0]) * (a[3] - a[1]) ? b : a));
  }

  return {
    ready,
    setColors(map) { colors = map; repaint(); },
    hover(code) { if (code !== hovered) { hovered = code; repaint(); } },
    select(code) { selected = code; repaint(); },
    flyTo(code, point, {offsetX = 0, offsetY = 0} = {}) {
      stopSpin();
      const box = boxFor(code);
      let lon, lat, height;
      if (box && Math.max(box[2] - box[0], box[3] - box[1]) >= TINY) {
        lon = (box[0] + box[2]) / 2; lat = (box[1] + box[3]) / 2;
        const span = Math.max(box[2] - box[0], (box[3] - box[1]) * 1.4);
        height = Math.min(14000000, Math.max(900000, span * 111000 * 2.4));
      } else if (point) {
        [lon, lat] = point; height = 1100000;
      } else return;
      // Shift the target so the country sits clear of the side panel.
      if (offsetX) lon += offsetX * (height / 111000) / 2.4 / Math.max(0.3, Math.cos(lat * Math.PI / 180));
      // On phones the bottom sheet covers the lower part: aim below the country.
      if (offsetY) lat = Math.max(-80, lat - offsetY * (height / 111000) / 2.4);
      const destination = C.Cartesian3.fromDegrees(lon, lat, height);
      if (reduced) { viewer.camera.setView({destination}); render(); }
      else {
        flying = true;
        const done = () => { flying = false; };
        viewer.camera.flyTo({destination, duration: 1.6, complete: done, cancel: done});
      }
    },
    home() { stopSpin(); if (reduced) { viewer.camera.setView({destination: home}); render(); } else viewer.camera.flyTo({destination: home, duration: 1.4}); },
    stopSpin,
    resize() { viewer.resize(); render(); },
    destroy() {
      stopSpin();
      handler.destroy();
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('webglcontextlost', lost);
      viewer.destroy();
    },
  };
}
