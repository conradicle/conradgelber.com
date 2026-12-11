// The on-screen controls every station shares: the station name, the prompt,
// the passport card, and each station's own widgets. Plain DOM over the
// canvas. Quality is always a blue-to-orange color and an icon together.

import { BLENDS, STATS, TIERS, SMELT, STRIKES, GRIND, RIG_SLOTS, STORM_BEATS, tierOf, clueText } from './order.js';

const SVG = 'http://www.w3.org/2000/svg';
const $ = (id) => document.getElementById(id);

const STATIONS = {
  desk: { name: 'Orders', icon: 'coin' },
  smelt: { name: 'Smelt', icon: 'flame' },
  pour: { name: 'Pour', icon: 'drop' },
  hammer: { name: 'Hammer', icon: 'hammer' },
  grind: { name: 'Grind', icon: 'wheel' },
  rig: { name: 'Rig', icon: 'anchor' },
  storm: { name: 'Storm Run', icon: 'storm' },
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

// A picture of one fitting, as it is drawn in the order and on its tile.
function picture(slotId, optionId, extra = '') {
  const frame = el('span', `tw-pic ${extra}`.trim());
  if (optionId) frame.append(icon(`${slotId}-${optionId}`));
  return frame;
}

const optionOf = (slotId, optionId) => RIG_SLOTS.find((slot) => slot.id === slotId).options.find((option) => option.id === optionId);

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
  const grind = $('tw-grind');
  const cells = $('tw-cells');
  const grindKey = $('tw-grind-key');
  const rig = $('tw-rig');
  const orderRow = $('tw-order-pics');
  const yours = $('tw-yours');
  const tiles = $('tw-tiles');
  const peek = $('tw-peek');
  const handOver = $('tw-hand-over');
  const cardExtra = $('tw-card-extra');
  const storm = $('tw-storm');
  const beatList = $('tw-storm-beats');
  const curtain = $('tw-curtain');
  const desk = $('tw-desk');
  const deskOrder = $('tw-desk-order');
  const deskShop = $('tw-desk-shop');
  const shopList = $('tw-shop');
  const resetButton = $('tw-reset');
  const on = {
    pick: null, press: null, release: null, tilt: null, reheat: null, strike: null, next: null, nudge: null, hold: null, rig: null,
    boost: null, desk: null,
  };
  let resetArmed = false;
  let cellState = [];
  let cellLit = -1;
  let rigClue = null;
  let rigSlot = '';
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

  // The grind pad, for keyboards: arrows rock and lean, and the piece is on
  // the stone while the pad is held or has just been nudged.
  const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
  grindKey.addEventListener('keydown', (event) => {
    const arrow = ARROWS[event.key];
    if (!arrow) return;
    event.preventDefault();
    if (on.hold) on.hold(true);
    if (on.nudge) on.nudge(arrow[0], arrow[1]);
  });
  grindKey.addEventListener('blur', () => on.hold && on.hold(false));
  grindKey.addEventListener('click', () => on.hold && on.hold(true));

  $('tw-boost').addEventListener('click', () => on.boost && on.boost());
  $('tw-take').addEventListener('click', () => on.desk && on.desk.take());
  $('tw-shop-open').addEventListener('click', () => on.desk && on.desk.view('shop'));
  $('tw-shop-close').addEventListener('click', () => on.desk && on.desk.view('order'));
  // Starting over takes two presses, so one slip cannot erase a save.
  resetButton.addEventListener('click', () => {
    if (!on.desk) return;
    if (!resetArmed) {
      resetArmed = true;
      resetButton.textContent = 'Press again to erase all progress';
      return;
    }
    resetArmed = false;
    on.desk.reset();
  });
  peek.addEventListener('click', () => on.rig && on.rig.peek());
  handOver.addEventListener('click', () => on.rig && on.rig.done());

  // A tile is dragged up onto the anchor. Its picture rides just above the
  // finger so it can be seen, and that is the point it is dropped at.
  const LIFT = 38;
  function draggable(tile, slotId, optionId) {
    let drag = null;
    const place = (event) => {
      const box = root.getBoundingClientRect();
      drag.ghost.style.transform = `translate(${event.clientX - box.left}px, ${event.clientY - box.top - LIFT}px)`;
    };
    tile.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 || drag) return;
      tile.setPointerCapture(event.pointerId);
      const ghost = picture(slotId, optionId, 'tw-ghost');
      root.append(ghost);
      drag = { id: event.pointerId, ghost, x: event.clientX, y: event.clientY, moved: false };
      place(event);
    });
    tile.addEventListener('pointermove', (event) => {
      if (!drag || event.pointerId !== drag.id) return;
      if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > 8) drag.moved = true;
      place(event);
    });
    const end = (event) => {
      if (!drag || event.pointerId !== drag.id) return;
      const { ghost, moved } = drag;
      drag = null;
      ghost.remove();
      if (event.type !== 'pointerup' || !on.rig) return;
      if (moved) on.rig.drop(slotId, optionId, event.clientX, event.clientY - LIFT);
      else prompt.textContent = 'Drag it up onto the anchor.';
    };
    for (const type of ['pointerup', 'pointercancel']) tile.addEventListener(type, end);
    // From the keyboard, Enter or Space fits it straight away.
    tile.addEventListener('click', (event) => { if (event.detail === 0 && on.rig) on.rig.fit(slotId, optionId); });
    tile.addEventListener('contextmenu', (event) => event.preventDefault());
  }

  function showTiles(slotId, chosen) {
    const slot = RIG_SLOTS.find((candidate) => candidate.id === slotId);
    tiles.replaceChildren();
    tiles.setAttribute('aria-label', `${slot.label} fittings`);
    for (const option of slot.options) {
      const tile = el('button', option.id === chosen ? 'tw-tile tw-tile-on' : 'tw-tile');
      tile.type = 'button';
      tile.append(picture(slot.id, option.id), el('span', 'tw-tile-name', option.label));
      draggable(tile, slot.id, option.id);
      tiles.append(tile);
    }
  }

  const measure = () => { trackHeight = track.clientHeight; };
  window.addEventListener('resize', measure);
  const setHeat = (fraction) => {
    heatMark.style.transform = `translateY(${-Math.max(0, Math.min(1, fraction)) * trackHeight}px)`;
  };

  const widgets = [chip, pips, gauge, blends, pump, levels, tiltWrap, anvil, grind, rig, storm, desk, card];
  root.hidden = false;

  return {
    station(id) {
      $('tw-station-name').textContent = STATIONS[id].name;
      $('tw-station-icon').setAttribute('href', `#tw-i-${STATIONS[id].icon}`);
      for (const widget of widgets) widget.hidden = true;
      gauge.classList.remove('tw-in-band', 'tw-gauge-exact', 'tw-gauge-lean');
      grindKey.hidden = false;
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

    // Grind. One bar for each length of the edge: it fills as that length
    // is ground and takes its color from how true the cut has been.
    showGrind(count, { onNudge, onHold }) {
      on.nudge = onNudge;
      on.hold = onHold;
      grind.hidden = false;
      cells.replaceChildren();
      cellState = [];
      cellLit = -1;
      for (let i = 0; i < count; i += 1) {
        const item = el('li', 'tw-cell');
        item.append(el('span', 'tw-cell-bar'));
        cells.append(item);
        cellState.push('');
      }
    },
    cell(index, ground, quality) {
      const item = cells.children[index];
      if (!item) return;
      const fill = Math.round(Math.min(1, ground) * 20) / 20;
      const state = `${fill}:${tierOf(quality ?? 0).id}`;
      if (state === cellState[index]) return;
      cellState[index] = state;
      item.firstChild.className = `tw-cell-bar tw-q-${tierOf(quality ?? 0).id}`;
      item.firstChild.style.transform = `scaleY(${fill})`;
    },
    cellOn(index) {
      if (cells.children[cellLit]) cells.children[cellLit].classList.remove('tw-cell-on');
      cellLit = index;
      if (cells.children[index]) cells.children[index].classList.add('tw-cell-on');
    },
    hideGrind() { grindKey.hidden = true; },
    // The guide upgrade: the true lean as a bracket, and yours as the mark.
    showLean() {
      gauge.hidden = false;
      bandMark.hidden = false;
      sweet.hidden = true;
      coldZone.hidden = true;
      gauge.classList.add('tw-gauge-exact', 'tw-gauge-lean');
      measure();
    },
    lean(want, have) {
      const half = GRIND.sweet + 0.015;
      bandMark.style.bottom = `${(want - half) * 100}%`;
      bandMark.style.height = `${half * 200}%`;
      setHeat(have);
      gauge.classList.toggle('tw-in-band', Math.abs(want - have) <= half);
    },

    // Rig. The order row is the captain's picture; the row under it is what
    // has been fitted so far, and doubles as the tabs that pick a slot.
    showRig({ clue, pinned, peekCost, on: handlers }) {
      on.rig = handlers;
      rigClue = clue;
      rig.hidden = false;
      peek.hidden = pinned;
      $('tw-peek-cost').textContent = `+${peekCost} s`;
      peek.setAttribute('aria-label', `Look at the order again. Adds ${peekCost} seconds to the clock.`);
      yours.replaceChildren();
      for (const slot of RIG_SLOTS) {
        const tab = el('button', 'tw-slot');
        tab.type = 'button';
        tab.dataset.slot = slot.id;
        tab.append(picture(slot.id, ''), el('span', 'tw-slot-name', slot.label));
        tab.addEventListener('click', () => on.rig && on.rig.slot(slot.id));
        yours.append(tab);
      }
    },
    // Face up or face down.
    clue(show) {
      orderRow.replaceChildren();
      for (const slot of RIG_SLOTS) orderRow.append(picture(slot.id, show ? rigClue[slot.id] : '', show ? '' : 'tw-pic-down'));
      $('tw-order-text').textContent = show ? clueText(rigClue) : 'The order is put away.';
      $('tw-clue-bar').style.transform = `scaleX(${show ? 1 : 0})`;
      peek.disabled = show;
    },
    clueLeft(fraction) { $('tw-clue-bar').style.transform = `scaleX(${fraction})`; },
    slot(slotId, chosen) {
      rigSlot = slotId;
      for (const tab of yours.children) tab.setAttribute('aria-pressed', String(tab.dataset.slot === slotId));
      showTiles(slotId, chosen);
    },
    fitted(slotId, optionId) {
      for (const tab of yours.children) {
        if (tab.dataset.slot !== slotId) continue;
        tab.firstChild.replaceWith(picture(slotId, optionId));
        tab.setAttribute('aria-label', `${RIG_SLOTS.find((slot) => slot.id === slotId).label}: ${optionOf(slotId, optionId).label}`);
      }
      if (slotId === rigSlot) showTiles(slotId, optionId);
    },
    ready(yes) {
      handOver.hidden = !yes;
    },
    hideRig() { rig.hidden = true; },
    // For the card: the order again, each fitting marked as matched or not.
    rigResult(clue, fitted) {
      const list = el('ul', 'tw-result');
      for (const slot of RIG_SLOTS) {
        const hit = fitted[slot.id] === clue[slot.id];
        const item = el('li', 'tw-result-item');
        const badge = el('span', `tw-result-badge ${hit ? 'tw-q-perfect' : 'tw-q-rough'}`);
        badge.append(icon(hit ? 'check' : 'wave'));
        item.append(picture(slot.id, clue[slot.id]), badge, el('span', 'visually-hidden', `${optionOf(slot.id, clue[slot.id]).label}: ${hit ? 'matched' : 'not matched'}.`));
        list.append(item);
      }
      return list;
    },

    // The order desk: today's captain and forecast, or the upgrades gold
    // can buy.
    showDesk({ job, gold, view, saved, upgrades, on: handlers }) {
      const moved = on.desk && desk.dataset.view !== view;
      const fresh = desk.hidden;
      on.desk = handlers;
      desk.hidden = false;
      desk.dataset.view = view;
      deskOrder.hidden = view !== 'order';
      deskShop.hidden = view !== 'shop';
      for (const purse of desk.querySelectorAll('.tw-gold')) purse.textContent = String(gold);
      $('tw-desk-day').textContent = `Day ${job.day}`;
      $('tw-desk-name').textContent = `Captain ${job.captain.name}`;
      $('tw-desk-quote').textContent = `"${job.captain.quote}"`;
      $('tw-forecast-icon').setAttribute('href', `#tw-i-${job.forecast.icon}`);
      $('tw-forecast-name').textContent = job.forecast.name;
      $('tw-forecast-hint').textContent = job.forecast.hint;
      $('tw-desk-note').hidden = saved;
      const reach = upgrades.filter((upgrade) => !upgrade.owned && upgrade.reach).length;
      $('tw-shop-open').textContent = reach ? `Upgrades: ${reach} in reach` : 'Upgrades';
      resetArmed = false;
      resetButton.textContent = 'Start over';
      shopList.replaceChildren();
      for (const upgrade of upgrades) {
        const item = el('li', 'tw-up');
        const words = el('p', 'tw-up-words');
        words.append(el('strong', 'tw-up-name', upgrade.name), el('span', 'tw-up-effect', upgrade.effect));
        item.append(icon(upgrade.icon, 'tw-up-icon'), words);
        if (upgrade.owned) {
          const owned = el('span', 'tw-owned');
          owned.append(icon('check'), 'Owned');
          item.append(owned);
        } else {
          const buy = el('button', 'tw-buy');
          buy.type = 'button';
          buy.dataset.upgrade = upgrade.id;
          buy.disabled = !upgrade.reach;
          buy.append(icon('coin'), String(upgrade.price));
          buy.setAttribute('aria-label', upgrade.reach ? `Buy ${upgrade.name} for ${upgrade.price} gold` : `${upgrade.name} costs ${upgrade.price} gold. You have ${gold}.`);
          buy.addEventListener('click', () => on.desk && on.desk.buy(upgrade.id));
          item.append(buy);
        }
        shopList.append(item);
      }
      if (fresh || moved) (view === 'shop' ? $('tw-shop-close') : $('tw-take')).focus({ preventScroll: true });
      else if (view === 'shop' && !desk.contains(document.activeElement)) $('tw-shop-close').focus({ preventScroll: true });
    },
    hideDesk() { desk.hidden = true; on.desk = null; },

    // The Storm Run. One disc for each beat, named for the stat it tests:
    // empty until its beat is settled, then that outcome's color and icon.
    showStorm(beats, { onBoost }) {
      on.boost = onBoost;
      storm.hidden = false;
      beatList.replaceChildren();
      for (const beat of beats) {
        const item = el('li', 'tw-beat');
        item.append(el('span', 'tw-beat-disc tw-q-none'), el('span', 'tw-beat-name', beat.label), el('span', 'visually-hidden', 'Not yet tested.'));
        beatList.append(item);
      }
    },
    stormBeat(index) {
      [...beatList.children].forEach((item, i) => item.classList.toggle('tw-beat-on', i === index));
    },
    stormPip(index, outcome, text) {
      const item = beatList.children[index];
      if (!item) return;
      const tier = tierOf(outcome.quality);
      item.firstChild.className = `tw-beat-disc tw-q-${tier.id}`;
      item.firstChild.replaceChildren(icon(tier.icon));
      item.lastChild.textContent = text;
    },
    hideStorm() { storm.hidden = true; },
    // For the card: what happened at each beat, in the order it happened.
    stormResult(outcomes) {
      const list = el('ul', 'tw-outcomes');
      STORM_BEATS.forEach((beat, i) => {
        const outcome = outcomes[i];
        if (!outcome) return;
        const tier = tierOf(outcome.quality);
        const item = el('li', 'tw-outcome');
        const disc = el('span', `tw-outcome-disc tw-q-${tier.id}`);
        disc.append(icon(tier.icon));
        const words = el('span', 'tw-outcome-text', beat[outcome.level]);
        if (outcome.grade !== 'miss') words.append(' ', el('span', 'tw-outcome-boost', outcome.grade === 'perfect' ? 'Perfect tap.' : 'Good tap.'));
        item.append(disc, el('span', 'tw-outcome-name', STATS.find((stat) => stat.id === beat.stat).label), words);
        list.append(item);
      });
      return list;
    },
    // For the card: how each beat went, and what the day paid. The lines
    // under the rescue pay say why, so the weather and the captains can be
    // learned.
    payResult(outcomes, paid) {
      const wrap = el('div', 'tw-payout');
      const row = el('ol', 'tw-stamps tw-stamps-small');
      row.setAttribute('aria-label', 'How each part held up');
      STORM_BEATS.forEach((beat, i) => {
        const outcome = outcomes[i];
        if (!outcome) return;
        const tier = tierOf(outcome.quality);
        const item = el('li', 'tw-stamp');
        const disc = el('span', `tw-stamp-disc tw-q-${tier.id}`);
        disc.append(icon(tier.icon));
        item.append(disc, el('span', 'tw-stamp-name', STATS.find((stat) => stat.id === beat.stat).label), el('span', 'visually-hidden', beat[outcome.level]));
        row.append(item);
      });
      const list = el('ul', 'tw-pay');
      const line = (mark, words, gold, extra = '') => {
        const item = el('li', `tw-pay-line ${extra}`.trim());
        item.append(icon(mark), el('span', 'tw-pay-words', words), el('span', 'tw-pay-gold', `+${gold}`));
        list.append(item);
      };
      const mark = (level) => ['dash', 'dash', 'check', 'star'][level];
      line('anchor', 'Rescue pay', paid.rescue);
      line(mark(paid.forecast.level), paid.forecastLine, paid.forecast.gold);
      line(mark(paid.tip.level), paid.tipLine, paid.tip.gold);
      line('coin', 'Paid in gold', paid.total, 'tw-pay-total');
      wrap.append(row, list);
      return wrap;
    },
    // A quick curtain over a cut to somewhere else.
    curtain() {
      curtain.classList.remove('tw-curtain-on');
      void curtain.offsetWidth;
      curtain.classList.add('tw-curtain-on');
    },

    // The passport card, shown as each station finishes.
    showCard({ order, title, line, detail = null, stamps: showStamps = true, button, note = '', onNext }) {
      for (const widget of widgets) if (widget !== pips) widget.hidden = true;
      cardExtra.replaceChildren();
      cardExtra.hidden = !detail;
      if (detail) cardExtra.append(detail);
      on.next = onNext;
      $('tw-card-title').textContent = title;
      $('tw-card-line').textContent = line;
      next.textContent = button;
      $('tw-note').textContent = note;
      const stamps = $('tw-stamps');
      stamps.hidden = !showStamps;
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
