// Staged explode and pinned labels, adapted from the "exploded-view" skill:
//   https://github.com/moh4696/open-3d-skills, commit abb53d2 (MIT, see
//   hub/tools/homelab-map/EXPLODE-LICENSE.txt)
// Changes: parts are given, not guessed, and always carry their own direction; labels
// stay fixed to a visible point, are ordered so leader lines don't cross, and can be clicked.
import * as THREE from 'three';

const smooth = (t) => t * t * (3 - 2 * t);
const _v = new THREE.Vector3();

export class Exploder {
  constructor(parts) {
    const stages = [...new Set(parts.map((p) => p.userData.stage ?? 0))].sort((a, b) => a - b);
    this.count = stages.length;
    this.items = parts.map((p) => ({ p, home: p.position.clone(), off: new THREE.Vector3(...p.userData.explode), i: stages.indexOf(p.userData.stage ?? 0) }));
  }

  // 0 = together, 1 = fully apart. Each stage starts when the one before is half done.
  set(t) {
    const n = this.count, w = n > 1 ? 2 / (n + 1) : 1;
    for (const it of this.items) {
      const k = smooth(THREE.MathUtils.clamp((t - it.i * w / 2) / w, 0, 1));
      it.p.position.copy(it.home).addScaledVector(it.off, k);
    }
  }
}

const crosses = (a, b, c, d) => {
  const o = (p, q, r) => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x));
  return o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b);
};

// Names in two columns beside the model, each with a line to a point on its part.
export class Labels {
  constructor(container, { margin = 14, gap = 6, top = 58, bottom = 74 } = {}) {
    Object.assign(this, { container, margin, gap, top, bottom, items: [] });
    this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    container.replaceChildren(this.svg);
  }

  // entries: [{ key, name, plain, object, local, onPick }]. local is the point, in object's own space.
  // The same names keep their elements, so a press is never lost to a rebuild.
  set(entries) {
    const id = (e) => [e.key, e.name, e.plain].join('|');
    if (entries.length && entries.length === this.items.length && entries.every((e, i) => id(e) === id(this.items[i]))) {
      entries.forEach((e, i) => Object.assign(this.items[i], { object: e.object, local: e.local })); return;
    }
    this.container.replaceChildren(this.svg); this.svg.replaceChildren();
    this.items = entries.map((e) => {
      const el = document.createElement('div'); el.className = 'label';
      const b = document.createElement('b'); b.textContent = e.name; el.append(b);
      if (e.plain) { const s = document.createElement('span'); s.textContent = e.plain; el.append(s); }
      el.addEventListener('click', e.onPick);
      el.addEventListener('pointerenter', () => e.onHover(true)); el.addEventListener('pointerleave', () => e.onHover(false));
      const path = (c) => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('class', c); return p; };
      const under = path('leader-under'), line = path('leader');             // the pale edge keeps lines readable over any part
      const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); dot.setAttribute('class', 'leader-dot'); dot.setAttribute('r', '3');
      this.container.append(el); this.svg.append(under, line, dot);
      return { ...e, el, under, line, dot, w: el.offsetWidth, h: el.offsetHeight };
    });
  }

  focus(key) {
    for (const it of this.items) for (const n of [it.el, it.line, it.dot]) n.classList.toggle('focus', it.key === key);
  }

  measure() { for (const it of this.items) { it.w = it.el.offsetWidth; it.h = it.el.offsetHeight; } }

  update(camera, W, H) {
    if (!this.items.length) return;
    const shown = [];
    for (const it of this.items) {
      _v.copy(it.local); it.object.localToWorld(_v).project(camera);
      const on = _v.z < 1 && Math.abs(_v.x) < 1.02 && Math.abs(_v.y) < 1.02;
      for (const n of [it.el, it.under, it.line, it.dot]) n.classList.toggle('off', !on);
      if (!on) continue;
      it.x = (_v.x * 0.5 + 0.5) * W; it.y = (0.5 - _v.y * 0.5) * H; shown.push(it);
    }
    // left or right by where the part is, then even the columns out if one is crowded
    const mid = W / 2, room = H - this.top - this.bottom;
    const cols = { l: shown.filter((i) => i.x < mid), r: shown.filter((i) => i.x >= mid) };
    const tall = (c) => c.reduce((s, i) => s + i.h + this.gap, -this.gap);
    for (let k = 0; k < shown.length; k++) {
      const [big, small] = tall(cols.l) > tall(cols.r) ? [cols.l, cols.r] : [cols.r, cols.l];
      if (big.length - small.length <= 3 && tall(big) <= room) break;
      big.sort((a, b) => Math.abs(a.x - mid) - Math.abs(b.x - mid)); small.push(big.shift());
    }
    for (const [side, col] of Object.entries(cols)) {
      const left = side === 'l'; col.sort((a, b) => a.y - b.y);
      this.stack(col, H);
      const edge = (it) => ({ x: left ? this.margin + it.w + 16 : W - this.margin - it.w - 16, y: it.ly + it.h / 2 });
      for (let pass = 0; pass < col.length; pass++) {                      // swap neighbours whose lines cross
        let swapped = false;
        for (let i = 0; i + 1 < col.length; i++) {
          if (crosses(edge(col[i]), col[i], edge(col[i + 1]), col[i + 1])) { [col[i], col[i + 1]] = [col[i + 1], col[i]]; this.stack(col, H); swapped = true; }
        }
        if (!swapped) break;
      }
      for (const it of col) {
        const x = left ? this.margin : W - this.margin - it.w, e = edge(it), start = left ? x + it.w : x;
        it.el.style.transform = `translate(${x.toFixed(1)}px,${it.ly.toFixed(1)}px)`;
        const d = `M${start.toFixed(1)},${e.y.toFixed(1)}L${e.x.toFixed(1)},${e.y.toFixed(1)}L${it.x.toFixed(1)},${it.y.toFixed(1)}`;
        it.under.setAttribute('d', d); it.line.setAttribute('d', d);
        it.dot.setAttribute('cx', it.x.toFixed(1)); it.dot.setAttribute('cy', it.y.toFixed(1));
      }
    }
  }

  // each label level with its part where possible, pushed apart where not
  stack(col, H) {
    let y = this.top;
    for (const it of col) { it.ly = Math.max(it.y - it.h / 2, y); y = it.ly + it.h + this.gap; }
    let floor = H - this.bottom;
    for (const it of [...col].reverse()) { it.ly = Math.min(it.ly, floor - it.h); floor = it.ly - this.gap; }
  }
}
