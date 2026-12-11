// The order's trip through the forge: which station is on, what comes after
// it, the one order they all work on, and the purse it pays into.

import { BLENDS, newOrder, heatTo } from './order.js';
import { jobFor, payFor, forecastLine, tipLine, settle, buy, canBuy, freshSave, loadSave, storeSave, wipeSave, optionsFrom } from './trade.js';
import { buildDesk } from './desk.js';
import { buildSmelt } from './smelt.js';
import { buildPour } from './pour.js';
import { buildHammer } from './hammer.js';
import { buildGrind } from './grind.js';
import { buildRig } from './rig.js';
import { buildStorm } from './storm.js';

const NEXT = {
  smelt: { to: 'pour', button: 'To the pour' },
  pour: { to: 'hammer', button: 'To the anvil' },
  hammer: { to: 'grind', button: 'To the wheel' },
  grind: { to: 'rig', button: 'To the bench' },
  rig: { to: 'storm', button: 'Cast off' },
  storm: { to: 'desk', button: 'Next day' },
};

// `storage` is where progress is kept, or null if the browser will not allow
// it. `forced` turns upgrades on for testing whether or not they are owned.
export function createGame(stage, room, { glow, sparks, hud, sound, storage = null, forced = {} }) {
  const save = loadSave(storage);
  const ctx = {
    stage, room, glow, sparks, hud, sound,
    // The switches the upgrades turn on. One object for the whole game, so a
    // station reads what is owned now.
    options: optionsFrom(save, forced),
    order: null,
    finish: null,
    save,
    // Whether progress can be kept: there is storage, and the last write to
    // it worked.
    saved: Boolean(storage),
    job: jobFor(save.day),
  };

  function keep(next) {
    ctx.save = next;
    ctx.saved = storeSave(storage, next);
    Object.assign(ctx.options, optionsFrom(next, forced));
  }

  ctx.buy = (id) => {
    if (!canBuy(ctx.save, id)) { sound.play('nope'); return false; }
    keep(buy(ctx.save, id));
    sound.play('buy');
    return true;
  };
  ctx.reset = () => {
    wipeSave(storage);
    keep(freshSave());
    ctx.job = jobFor(ctx.save.day);
  };
  // The storm calls this when the rescue is scored: the day is paid and
  // saved at once, and tomorrow's captain is ready at the desk.
  ctx.settle = (order, quality) => {
    const job = ctx.job;
    const pay = payFor(job, order, quality);
    keep(settle(ctx.save, pay.total));
    ctx.job = jobFor(ctx.save.day);
    return {
      ...pay,
      gold: ctx.save.gold,
      forecastIcon: job.forecast.icon,
      forecastLine: forecastLine(job, order, pay.forecast.level),
      tipLine: tipLine(job, pay.tip.level),
    };
  };

  const builders = { desk: buildDesk, smelt: buildSmelt, pour: buildPour, hammer: buildHammer, grind: buildGrind, rig: buildRig, storm: buildStorm };
  // A station is built the first time it is needed. The ones not yet needed
  // are built one at a time in the gaps after the first frame is up, so the
  // page shows the forge sooner and no single pause is long.
  const stations = {};
  // Props of one station that stand in another's view, so must be there
  // when that view is first shown.
  const IN_VIEW = { smelt: ['pour'] };
  function station(id) {
    if (!stations[id]) {
      const began = performance.now();
      stations[id] = builders[id](ctx);
      if (stage.debug) (stage.debug.built = stage.debug.built || {})[id] = Math.round(performance.now() - began);
    }
    return stations[id];
  }
  const later = window.requestIdleCallback ? (work) => window.requestIdleCallback(work, { timeout: 600 }) : (work) => window.setTimeout(work, 120);
  function buildRest() {
    const next = Object.keys(builders).find((id) => !stations[id]);
    if (!next || (stage.debug && stage.debug.holdBuild)) return;
    station(next);
    stage.invalidate();
    later(buildRest);
  }
  let current = null;
  let name = '';

  function go(to, { cut = false } = {}) {
    // The storm is out in the bay. Going there, or coming back, is a cut
    // behind a quick curtain.
    for (const near of IN_VIEW[to] || []) station(near);
    const apart = Boolean(station(to).apart || (current && current.apart));
    if (current) current.leave();
    name = to;
    current = station(to);
    if (to === 'smelt' || to === 'desk') ctx.order = null;
    hud.station(to);
    if (apart) hud.curtain();
    sound.scene(to === 'storm' ? 'storm' : 'forge');
    stage.setShot(current.shot, { cut: cut || apart });
    current.enter(ctx.order);
    // The forecast stays in sight while the ore is chosen.
    if (to === 'smelt') hud.chip(ctx.job.forecast.icon, `Forecast: ${ctx.job.forecast.name}`);
  }
  ctx.take = () => { sound.play('pick'); go('smelt'); };

  // A station calls this when its work is judged and stamped.
  // `paid` rings the coins in once the card is up.
  ctx.finish = ({ title, line, detail, stamps, note, paid = false }) => {
    const from = name;
    const step = NEXT[from];
    window.setTimeout(() => {
      if (name !== from) return;
      sound.play('card');
      if (paid) window.setTimeout(() => { if (name === from) sound.play('pay'); }, 320);
      hud.showCard({ order: ctx.order, title, line, detail, stamps, button: step.button, note: note || step.note, onNext: () => { sound.play('click'); go(step.to); } });
    }, stage.reduced ? 150 : 700);
  };

  stage.live = true;
  stage.onFrame((dt, time, still) => {
    for (const station of Object.values(stations)) station.update(dt, time, still, station === current);
  });

  return {
    // Opens on the order desk, or for testing straight at a station with a
    // stand-in order: `warm` sets how hot the metal arrives, `strength` how
    // well it was forged, `pass` the whole passport, and `blend` the ore.
    start({ at = 'desk', warm = 0.75, strength = 0.7, pass = null, blend = 'even', cut = false } = {}) {
      const order = ['smelt', 'pour', 'hammer', 'grind', 'rig', 'storm'];
      if (order.indexOf(at) > 0) {
        ctx.order = newOrder(BLENDS.find((entry) => entry.id === blend) || BLENDS[1]);
        const done = order.indexOf(at);
        const stand = { purity: 0.8, fill: 0.85, strength, edge: 0.75, fit: 0.75 };
        // `pass` sets the five stats outright, in the passport's own order.
        Object.keys(stand).forEach((stat, i) => { if (pass && Number.isFinite(pass[i])) stand[stat] = pass[i]; });
        Object.keys(stand).slice(0, done).forEach((stat) => { ctx.order.passport[stat] = stand[stat]; });
        if (done > 4) {
          const fitted = { grip: 'cord', rope: 'hawser', float: 'ball', paint: 'one' };
          ctx.order.rig = { fitted, clue: { ...fitted } };
        }
        if (done > 2) ctx.order.seconds = 40;
        heatTo(ctx.order, warm);
        go(at, { cut });
        later(buildRest);
        return;
      }
      go(builders[at] ? at : 'desk', { cut });
      later(buildRest);
    },
  };
}
