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
    msaaSamples: phone ? 1 : 4, useBrowserRecommendedResolution: phone,
  });
  const scene = viewer.scene;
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
  const granularity = C.Math.toRadians(phone ? 2 : 1);
  const neutral = C.Color.fromCssColorString('#2b3b4f');
  features.forEach((f, fi) => {
    const disputed = f.code && countries.find(c => c.c === f.code)?.st;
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
        attributes: {color: C.ColorGeometryInstanceAttribute.fromColor(C.Color.fromCssColorString(BORDER).withAlpha(0.9))},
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
    appearance: new C.PerInstanceColorAppearance({flat: true, translucent: true}),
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
  const colorFor = code => {
    const base = C.Color.fromCssColorString(colors[code] || '#2b3b4f');
    if (code && code === selected) return C.Color.lerp(base, C.Color.WHITE, 0.45, new C.Color());
    if (code && code === hovered) return C.Color.lerp(base, C.Color.WHITE, 0.28, new C.Color());
    return base;
  };
  const apply = () => {
    if (!fills.ready) return false;
    for (const [code, ids] of instanceIds) {
      const value = C.ColorGeometryInstanceAttribute.toValue(colorFor(code));
      for (const id of ids) {
        const attrs = fills.getGeometryInstanceAttributes(id);
        if (attrs) attrs.color = value;
      }
    }
    for (const [code, p] of markers) p.color = colorFor(code);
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
    const dt = Math.min((now - last) / 1000, 0.1); last = now;
    if (spinning && !document.hidden) { viewer.camera.rotate(C.Cartesian3.UNIT_Z, -dt * 2 * Math.PI / 150); render(); }
    if (spinning) frame = requestAnimationFrame(spin);
  };
  if (spinning) frame = requestAnimationFrame(spin);
  const stopSpin = () => { spinning = false; cancelAnimationFrame(frame); };

  // Picking.
  let pointerType = 'mouse';
  const canvas = viewer.canvas;
  const onDown = e => { pointerType = e.pointerType || 'mouse'; stopSpin(); };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('wheel', stopSpin, {passive: true});
  const pickCode = pos => {
    const hit = scene.pick(pos);
    if (!hit) return null;
    if (hit.id?.code) return hit.id.code;
    if (typeof hit.id === 'string') { const code = hit.id.split('|')[0]; return code === '-' ? null : code; }
    return null;
  };
  const featureName = pos => {
    const hit = scene.pick(pos);
    if (typeof hit?.id !== 'string') return null;
    return features[Number(hit.id.split('|')[1])]?.name || null;
  };
  const handler = new C.ScreenSpaceEventHandler(canvas);
  let moveFrame = 0, pendingMove = null;
  handler.setInputAction(m => {
    pendingMove = m.endPosition;
    if (moveFrame) return;
    moveFrame = requestAnimationFrame(() => {
      moveFrame = 0;
      if (pointerType === 'touch') return;
      const code = pickCode(pendingMove);
      if (code !== hovered) { hovered = code; repaint(); }
      canvas.style.cursor = code ? 'pointer' : '';
      onHover(code, pendingMove.x, pendingMove.y, featureName(pendingMove));
    });
  }, C.ScreenSpaceEventType.MOUSE_MOVE);
  handler.setInputAction(click => {
    const code = pickCode(click.position);
    onPick(code, click.position.x, click.position.y, pointerType, featureName(click.position));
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
      else viewer.camera.flyTo({destination, duration: 1.6});
    },
    home() { stopSpin(); if (reduced) { viewer.camera.setView({destination: home}); render(); } else viewer.camera.flyTo({destination: home, duration: 1.4}); },
    stopSpin,
    resize() { viewer.resize(); render(); },
    destroy() {
      stopSpin();
      handler.destroy();
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('webglcontextlost', lost);
      viewer.destroy();
    },
  };
}
