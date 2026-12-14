// Small DOM helpers shared by the game page and the teacher dashboard. The
// site's CSP allows no inline styles or scripts, so everything is built
// with elements, classes and attributes.

export const $ = (id) => document.getElementById(id);

// h('p.note', { hidden: true }, 'text', child, ...)
export function h(spec, attrs, ...children) {
  const [tag, ...classes] = spec.split('.');
  const el = document.createElement(tag || 'div');
  if (classes.length) el.className = classes.join(' ');
  if (attrs && (typeof attrs !== 'object' || attrs instanceof Node || Array.isArray(attrs))) {
    children.unshift(attrs);
    attrs = null;
  }
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v == null) continue;
    if (k === 'on') for (const [ev, fn] of Object.entries(v)) el.addEventListener(ev, fn);
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, v);
  }
  el.append(...children.flat().filter((c) => c != null && c !== false));
  return el;
}

const SVG = 'http://www.w3.org/2000/svg';
export function s(tag, attrs, ...children) {
  const el = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs || {})) if (v != null && v !== false) el.setAttribute(k, v);
  el.append(...children.flat().filter((c) => c != null && c !== false));
  return el;
}

export function fill(el, ...children) {
  el.replaceChildren(...children.flat().filter((c) => c != null && c !== false));
  return el;
}

export function message(el, text) {
  el.textContent = text || '';
  el.hidden = !text;
}

// A minus sign that lines up with the plus in a monospace column.
export const signed = (n) => (n > 0 ? '+' + n : n < 0 ? '−' + -n : '0');
