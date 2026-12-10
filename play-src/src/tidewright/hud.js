// The on-screen controls every station shares: the station name, the prompt,
// the passport card, and each station's own widgets. Plain DOM over the
// canvas. Quality is always a blue-to-orange color and an icon together.

import { BLENDS, STATS, TIERS, SMELT, STRIKES, tierOf } from './order.js';

const SVG = 'http://www.w3.org/2000/svg';
const $ = (id) => document.getElementById(id);

const STATIONS = {
  smelt: { name: 'Smelt', icon: 'flame' },
  pour: { name: 'Pour', icon: 'drop' },
  hammer: { name: 'Hammer', icon: 'hammer' },
};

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

// A button that is held: by pointer, or with Space or Enter.
function holdable(button, press, release) {
  let keyDown = false;
  button.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    button.setPointerCapture(event.pointerId);
    press();
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) button.addEventListener(type, () => release());
  button.addEventListener('keydown', (event) => {
    if (event.key !== ' ' && event.key !== 'Enter') return;
    event.preventDefault();
    if (keyDown) return;
    keyDown = true;
    press();
  });
  button.addEventListener('keyup', (event) => {
    if (event.key !== ' ' && event.key !== 'Enter') return;
    keyDown = false;
    release();
  });
  button.addEventListener('blur', () => { if (keyDown) { keyDown = false; release(); } });
  button.addEventListener('contextmenu', (event) => event.preventDefault());
}

export function createHud() {
  const root = $('tw-hud');
  const prompt = $('tw-prompt');
  const chip = $('tw-chip');
  const pips = $('tw-pips');
  const gauge = $('tw-gauge');
  const track = $('tw-track');
  const bandMark = $('tw-band');
  const sweet = $('tw-sweet');
  const coldZone = $('tw-coldzone');
  const heatMark = $('tw-heat');
  const blends = $('tw-blends');
  const pump = $('tw-pump');
  const levels = $('tw-levels');
  const tiltWrap = $('tw-tilt-wrap');
  const tilt = $('tw-tilt');
  const anvil = $('tw-anvil');
  const reheat = $('tw-reheat');
  const strike = $('tw-strike');
  const card = $('tw-card');
  const next = $('tw-next');
  const on = { pick: null, press: null, release: null, tilt: null, reheat: null, strike: null, next: null };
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
    button.addEventListener('click', () => on.pick && on.pick(blend));
    blends.append(button);
  }

  holdable(pump, () => on.press && on.press(), () => on.release && on.release());
  next.addEventListener('click', () => on.next && on.next());
  reheat.addEventListener('click', () => on.reheat && on.reheat());
  strike.addEventListener('click', () => on.strike && on.strike());
  // The tilt slider: dragged with a pointer it springs back when let go, the
  // same as a drag on the forge; set from the keyboard it stays put.
  tilt.addEventListener('input', () => on.tilt && on.tilt(Number(tilt.value) / 100));
  for (const type of ['pointerup', 'pointercancel']) {
    tilt.addEventListener(type, () => { tilt.value = '0'; if (on.tilt) on.tilt(0); });
  }

  const measure = () => { trackHeight = track.clientHeight; };
  window.addEventListener('resize', measure);
  const setHeat = (fraction) => {
    heatMark.style.transform = `translateY(${-Math.max(0, Math.min(1, fraction)) * trackHeight}px)`;
  };

  const widgets = [chip, pips, gauge, blends, pump, levels, tiltWrap, anvil, card];
  root.hidden = false;

  return {
    station(id) {
      $('tw-station-name').textContent = STATIONS[id].name;
      $('tw-station-icon').setAttribute('href', `#tw-i-${STATIONS[id].icon}`);
      for (const widget of widgets) widget.hidden = true;
      gauge.classList.remove('tw-in-band', 'tw-gauge-exact');
      zone = '';
    },
    say(text) { prompt.textContent = text; },
    chip(name, text) {
      chip.hidden = !text;
      if (!text) return;
      $('tw-chip-icon').setAttribute('href', `#tw-i-${name}`);
      $('tw-chip-text').textContent = text;
    },

    // Smelt.
    onPick(fn) { on.pick = fn; },
    onHold(press, release) { on.press = press; on.release = release; },
    showPick() {
      for (const widget of widgets) widget.hidden = true;
      blends.hidden = false;
      slips = 0;
    },
    // `band` is in heat units, 0 to the furnace's top heat. A thermometer
    // shows the true heat and the sweet spot; without one the mark is wide
    // and wavers.
    showPump(band, thermometer) {
      blends.hidden = true;
      gauge.hidden = false;
      pump.hidden = false;
      bandMark.hidden = false;
      coldZone.hidden = true;
      bandMark.style.bottom = `${((band.center - band.half) / SMELT.max) * 100}%`;
      bandMark.style.height = `${((band.half * 2) / SMELT.max) * 100}%`;
      sweet.hidden = !thermometer;
      sweet.style.bottom = `${(band.center / SMELT.max) * 100}%`;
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
      setHeat(fraction);
      if (now !== zone) {
        zone = now;
        gauge.classList.toggle('tw-in-band', zone === 'band');
      }
    },
    slip() {
      slips += 1;
      this.chip('wave', `Slag ${slips}`);
      gauge.classList.remove('tw-slip');
      // Restart the nudge animation.
      void gauge.offsetWidth;
      gauge.classList.add('tw-slip');
    },

    // The thermometer upgrade, at the mold and the anvil: the metal's true
    // warmth, with the part of the scale where it is too cold marked off.
    showThermometer(cold) {
      gauge.hidden = false;
      bandMark.hidden = true;
      sweet.hidden = true;
      coldZone.hidden = false;
      coldZone.style.height = `${cold * 100}%`;
      gauge.classList.add('tw-gauge-exact');
      measure();
    },
    warmth(fraction) { setHeat(fraction); },

    // Pour.
    showPour(onTilt) {
      on.tilt = onTilt;
      levels.hidden = false;
      tiltWrap.hidden = false;
      tilt.value = '0';
    },
    tilt(value) { tilt.value = String(Math.round(value * 100)); },
    // Both run 0 to 1: metal left in the crucible, metal in the mold.
    levels(pot, mold) {
      $('tw-level-pot').style.transform = `scaleY(${Math.max(0, Math.min(1, pot))})`;
      $('tw-level-mold').style.transform = `scaleY(${Math.max(0, Math.min(1, mold))})`;
    },
    hidePour() { tiltWrap.hidden = true; },

    // Hammer.
    showHammer(count, { onReheat, onStrike }) {
      on.reheat = onReheat;
      on.strike = onStrike;
      anvil.hidden = false;
      pips.hidden = false;
      pips.replaceChildren();
      for (let i = 0; i < count; i += 1) {
        const item = el('li', 'tw-strike-pip tw-q-none');
        item.append(el('span', 'visually-hidden', 'Flaw not yet struck.'));
        pips.append(item);
      }
      this.reheat({});
    },
    pip(index, kind) {
      const item = pips.children[index];
      if (!item) return;
      const strikeKind = STRIKES[kind];
      item.className = `tw-strike-pip tw-q-${strikeKind.tier}`;
      const tier = TIERS.find((candidate) => candidate.id === strikeKind.tier);
      item.replaceChildren(icon(tier.icon), el('span', 'visually-hidden', `${strikeKind.label}.`));
    },
    reheat({ urgent = false, busy = false }) {
      reheat.classList.toggle('tw-urgent', urgent);
      reheat.disabled = busy;
    },
    clock(text) { $('tw-clock-text').textContent = text; },
    hideHammer() { anvil.hidden = true; },

    // The passport card, shown as each station finishes.
    showCard({ order, title, line, button, note = '', onNext }) {
      for (const widget of widgets) if (widget !== pips) widget.hidden = true;
      on.next = onNext;
      $('tw-card-title').textContent = title;
      $('tw-card-line').textContent = line;
      next.textContent = button;
      $('tw-note').textContent = note;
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
      next.focus({ preventScroll: true });
    },
  };
}
