// A small TopoJSON reader: just enough to turn world-atlas's countries file
// into polygon rings ([lon, lat] arrays) per feature. Keeps the page free of
// a bundler, like /aspen/.

function decodeArcs(topology) {
  const {arcs, transform} = topology;
  if (!transform) return arcs;
  const [sx, sy] = transform.scale, [tx, ty] = transform.translate;
  return arcs.map(arc => {
    let x = 0, y = 0;
    return arc.map(([dx, dy]) => [(x += dx) * sx + tx, (y += dy) * sy + ty]);
  });
}

function ring(indices, arcs) {
  const out = [];
  for (const i of indices) {
    const arc = i < 0 ? arcs[~i].slice().reverse() : arcs[i];
    for (let k = out.length ? 1 : 0; k < arc.length; k++) out.push(arc[k]);
  }
  return out;
}

// Returns [{name, id, polygons: [[outer, ...holes], ...], bbox: [w, s, e, n]}]
export function countriesFromTopology(topology, objectName = 'countries') {
  const arcs = decodeArcs(topology);
  return topology.objects[objectName].geometries.map(g => {
    let polygons = [];
    if (g.type === 'Polygon') polygons = [g.arcs.map(r => ring(r, arcs))];
    else if (g.type === 'MultiPolygon') polygons = g.arcs.map(p => p.map(r => ring(r, arcs)));
    let w = 180, s = 90, e = -180, n = -90;
    for (const p of polygons) for (const [x, y] of p[0]) {
      if (x < w) w = x; if (x > e) e = x; if (y < s) s = y; if (y > n) n = y;
    }
    return {name: g.properties?.name, id: g.id, polygons, bbox: [w, s, e, n]};
  });
}

// The largest polygon's bounding box: a better place to fly to than the
// whole feature's (France without French Guiana, the US without Alaska).
export function mainBox(feature) {
  let best = null, bestArea = -1;
  for (const p of feature.polygons) {
    let w = 180, s = 90, e = -180, n = -90;
    for (const [x, y] of p[0]) { if (x < w) w = x; if (x > e) e = x; if (y < s) s = y; if (y > n) n = y; }
    const area = (e - w) * (n - s);
    if (area > bestArea) { bestArea = area; best = [w, s, e, n]; }
  }
  return best || feature.bbox;
}
