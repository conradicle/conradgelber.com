// The shape of every cable, as plain numbers so it can be tested without drawing anything.
// A path is a list of [x, y, z] in metres, y up, always running from end "a" to end "b".

export const POINTS = 64;
const add = (p, d, k = 1) => [p[0] + d[0] * k, p[1] + d[1] * k, p[2] + d[2] * k];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const unit = (d) => { const l = Math.hypot(...d) || 1; return d.map((v) => v / l); };
export const smooth = (t, a, b) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };

export const toScene = ([x, y, z]) => [x, z, -y];                          // cables.json has z up
export const lengthOf = (p) => p.reduce((s, q, i) => s + (i ? dist(p[i - 1], q) : 0), 0);

// The same path with evenly spaced points.
export function resample(path, n = POINTS) {
  const step = lengthOf(path) / (n - 1), out = [path[0]]; let i = 1, run = 0;
  for (let k = 1; k < n - 1; k++) {
    const want = step * k;
    while (i < path.length - 1 && run + dist(path[i - 1], path[i]) < want) { run += dist(path[i - 1], path[i]); i++; }
    const t = (want - run) / (dist(path[i - 1], path[i]) || 1);
    out.push(path[i - 1].map((v, a) => v + (path[i][a] - v) * t));
  }
  return [...out, path.at(-1)];
}

// Which way a plug points out of its port, read from the measured path (which starts straight).
export function facing(path) {
  const near = (end, step) => { let i = end, d = 0; while (d < 0.012 && path[i + step]) { d += dist(path[i], path[i + step]); i += step; } return unit(path[i].map((v, a) => v - path[end][a])); };
  return { a: near(0, 1), b: near(path.length - 1, -1) };
}

// How each cable leaves its two ports once the boxes are apart. Different reaches keep them clear
// of each other. `out` is where a cable that leaves the scene heads, from its only port.
export const ARCS = {
  wan: { a: 0.1, b: 0.11, out: [-0.5, 0.11, -0.17] },
  lan: { a: 0.11, b: 0.05 },
  minipc: { a: 0.18, b: 0.11 },
  nas: { a: 0.33, b: 0.3 },
  ctl_ups: { a: 0.21, b: 0.29 },
  pwr_nas: { a: 0.2, b: 0.1 },
  pwr_firewall: { a: 0.24, b: 0.32 },
  pwr_minipc: { a: 0.3, b: 0.4 },
  pwr_switch: { a: 0.18, b: 0.16 },
  mains: { a: 0.1, b: 0.1, out: [0.34, 0.02, -0.06] },
};

// A clean curve from port to port.
export function arc(id, ports, face, n = POINTS) {
  const { a, b, out } = ARCS[id];
  const B = ports.b, A = out ? add(B, out) : ports.a;
  const c1 = out ? add(A, unit(out), -a) : add(A, face.a, a), c2 = add(B, face.b, b);
  return Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1), s = 1 - t;
    return [0, 1, 2].map((k) => s * s * s * A[k] + 3 * s * s * t * c1[k] + 3 * s * t * t * c2[k] + t * t * t * B[k]);
  });
}

// With one box open only the first stretch of its cables is left, running out of its port and fading.
export function stub(end, port, face, long, n = POINTS) {
  const p = Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return add(add(port, face, long * t), [0, -1, 0], long * 0.3 * t * t); });
  return end === "a" ? p : p.reverse();
}

// How solid the cable is at each point: 1 is solid, 0 has faded out.
export const solid = {
  measured: (id, path) => path.map(([x]) => (id === "wan" ? 1 - smooth(x, 0.24, 0.42) : id === "mains" ? 1 - smooth(x, 0.34, 0.5) : 1)),
  arc: (id, n = POINTS) => Array.from({ length: n }, (_, i) => (ARCS[id].out ? smooth(i / (n - 1), 0, 0.45) : 1)),
  stub: (end, n = POINTS) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return 1 - smooth(end === "a" ? t : 1 - t, 0.4, 1); }),
};

// One repeat of a dash pattern (lengths in mm: on, off, on, off) as grey levels, 255 on and dark off.
export function dashRow(dash, size = 128) {
  const row = new Uint8Array(size).fill(255); if (!dash.length) return row;
  const total = dash.reduce((a, b) => a + b, 0);
  for (let i = 0; i < size; i++) { let at = (i + 0.5) / size * total, k = 0; while (at > dash[k]) at -= dash[k++]; row[i] = k % 2 ? 26 : 255; }
  return row;
}
