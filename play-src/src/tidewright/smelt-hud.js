// The furnace station's on-screen controls: ore blend buttons, the heat
// gauge, the pump button and the passport card. Plain DOM over the canvas.
// Quality is always a blue-to-orange color and an icon together.

import { BLENDS, STATS, tierOf, heatWord } from './order.js';

const SVG = 'http://www.w3.org/2000/svg';
const $ = (id) => document.getElementById(id);

function icon(name, extra = '') {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('class', `tw-ico ${extra}`.trim());
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const use = document.createElementNS(SVG, 'use');
  use.setAttribute('href', `#tw-i-${name}`);
  svg.append(use);
  return svg;
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function trait(name, label, value) {
  const wrap = el('span', 'tw-trait');
  wrap.append(icon(name));
  for (let i = 1; i <= 3; i += 1) wrap.append(el('span', i <= value ? 'tw-pip tw-pip-on' : 'tw-pip'));
  wrap.append(el('span', 'visually-hidden', `${label} ${value} of 3.`));
  return wrap;
}

export function createHud() {
  const root = $('tw-hud');
  const prompt = $('tw-prompt');
  const slag = $('tw-slag');
  const gauge = $('tw-gauge');
  const track = $('tw-track');
  const bandMark = $('tw-band');
  const sweet = $('tw-sweet');
  const heatMark = $('tw-heat');
  const blends = $('tw-blends');
  const pump = $('tw-pump');
  const card = $('tw-card');
  const handlers = { pick: null, again: null, press: null, release: null };
  let trackHeight = 0;
  let zone = '';
  let slips = 0;

  for (const blend of BLENDS) {
    const button = el('button', 'tw-blend');
    button.type = 'button';
    button.append(el('span', 'tw-blend-name', blend.name));
    const traits = el('span', 'tw-blend-traits');
    traits.append(trait('shield', 'Tough', blend.tough), trait('feather', 'Light', blend.light));
    button.append(traits, el('span', 'tw-blend-note', blend.note));
    button.addEventListener('click', () => handlers.pick && handlers.pick(blend));
    blends.append(button);
  }

  $('tw-again').addEventListener('click', () => handlers.again && handlers.again());

  // The pump button works by pointer or by holding Space or Enter.
  let keyDown = false;
  pump.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    pump.setPointerCapture(event.pointerId);
    handlers.press();
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) pump.addEventListener(type, () => handlers.release());
  pump.addEventListener('keydown', (event) => {
    if (event.key !== ' ' && event.key !== 'Enter') return;
    event.preventDefault();
    if (keyDown) return;
    keyDown = true;
    handlers.press();
  });
  pump.addEventListener('keyup', (event) => {
    if (event.key !== ' ' && event.key !== 'Enter') return;
    keyDown = false;
    handlers.release();
  });
  pump.addEventListener('blur', () => { if (keyDown) { keyDown = false; handlers.release(); } });
  pump.addEventListener('contextmenu', (event) => event.preventDefault());

  const measure = () => { trackHeight = track.clientHeight; };
  window.addEventListener('resize', measure);

  root.hidden = false;

  return {
    onPick(fn) { handlers.pick = fn; },
    onAgain(fn) { handlers.again = fn; },
    onHold(press, release) { handlers.press = press; handlers.release = release; },
    say(text) { prompt.textContent = text; },
    showPick() {
      card.hidden = true;
      gauge.hidden = true;
      pump.hidden = true;
      slag.hidden = true;
      blends.hidden = false;
      slips = 0;
    },
    // `band` is in heat units, 0 to `max`. A thermometer shows the true heat
    // and the sweet spot; without one the heat mark is wide and wavers.
    showPump(band, thermometer) {
      blends.hidden = true;
      gauge.hidden = false;
      pump.hidden = false;
      const max = 1.08;
      bandMark.style.bottom = `${((band.center - band.half) / max) * 100}%`;
      bandMark.style.height = `${((band.half * 2) / max) * 100}%`;
      sweet.hidden = !thermometer;
      sweet.style.bottom = `${(band.center / max) * 100}%`;
      gauge.classList.toggle('tw-gauge-exact', thermometer);
      measure();
      pump.focus({ preventScroll: true });
    },
    hidePump() {
      pump.hidden = true;
      gauge.classList.remove('tw-in-band');
      zone = '';
    },
    pressed(down) { pump.classList.toggle('tw-pump-down', down); },
    heat(fraction, now) {
      heatMark.style.transform = `translateY(${-Math.max(0, Math.min(1, fraction)) * trackHeight}px)`;
      if (now !== zone) {
        zone = now;
        gauge.classList.toggle('tw-in-band', zone === 'band');
      }
    },
    slip() {
      slips += 1;
      slag.hidden = false;
      slag.querySelector('span').textContent = `Slag ${slips}`;
      gauge.classList.remove('tw-slip');
      // Restart the nudge animation.
      void gauge.offsetWidth;
      gauge.classList.add('tw-slip');
    },
    showCard(order, tier, { slips: count, scorched }) {
      gauge.hidden = true;
      slag.hidden = true;
      $('tw-card-title').textContent = `${tier.label} melt`;
      const notes = [`${order.blend.name}, tapped ${heatWord(order.temperature)}.`];
      if (count) notes.push(count === 1 ? 'One slip let slag in.' : `${count} slips let slag in.`);
      if (scorched) notes.push('It scorched a little.');
      $('tw-card-line').textContent = notes.join(' ');
      const stamps = $('tw-stamps');
      stamps.replaceChildren();
      for (const stat of STATS) {
        const value = order.passport[stat.id];
        const item = el('li', 'tw-stamp');
        const disc = el('span', 'tw-stamp-disc');
        if (value == null) {
          disc.classList.add('tw-q-none');
          item.append(disc, el('span', 'tw-stamp-name', stat.label), el('span', 'tw-stamp-tier', `at ${stat.station}`));
        } else {
          const stamped = tierOf(value);
          disc.classList.add(`tw-q-${stamped.id}`);
          disc.append(icon(stamped.icon));
          item.append(disc, el('span', 'tw-stamp-name', stat.label), el('span', 'tw-stamp-tier', stamped.label));
        }
        stamps.append(item);
      }
      card.hidden = false;
      $('tw-card-title').focus({ preventScroll: true });
    },
  };
}
