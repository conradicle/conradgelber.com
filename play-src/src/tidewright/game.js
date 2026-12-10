// The order's trip through the forge: which station is on, what comes after
// it, and the one order they all work on.

import { BLENDS, newOrder, heatTo } from './order.js';
import { buildSmelt } from './smelt.js';
import { buildPour } from './pour.js';
import { buildHammer } from './hammer.js';
import { buildGrind } from './grind.js';
import { buildRig } from './rig.js';

const NEXT = {
  smelt: { to: 'pour', button: 'To the pour' },
  pour: { to: 'hammer', button: 'To the anvil' },
  hammer: { to: 'grind', button: 'To the wheel' },
  grind: { to: 'rig', button: 'To the bench' },
  rig: { to: 'smelt', button: 'New order', note: 'The Storm Run comes next, in step 5.' },
};

export function createGame(stage, room, { glow, sparks, hud, options }) {
  const ctx = { stage, room, glow, sparks, hud, options, order: null, finish: null };
  const stations = { smelt: buildSmelt(ctx), pour: buildPour(ctx), hammer: buildHammer(ctx), grind: buildGrind(ctx), rig: buildRig(ctx) };
  let current = null;
  let name = '';

  function go(to, { cut = false } = {}) {
    if (current) current.leave();
    name = to;
    current = stations[to];
    if (to === 'smelt') ctx.order = null;
    hud.station(to);
    stage.setShot(current.shot, { cut });
    current.enter(ctx.order);
  }

  // A station calls this when its work is judged and stamped.
  ctx.finish = ({ title, line, detail }) => {
    const from = name;
    const step = NEXT[from];
    window.setTimeout(() => {
      if (name !== from) return;
      hud.showCard({ order: ctx.order, title, line, detail, button: step.button, note: step.note, onNext: () => go(step.to) });
    }, stage.reduced ? 150 : 700);
  };

  stage.live = true;
  stage.onFrame((dt, time, still) => {
    for (const station of Object.values(stations)) station.update(dt, time, still, station === current);
  });

  return {
    stations,
    // Opens on the furnace, or for testing straight at a later station with
    // a stand-in order: `warm` sets how hot the metal arrives, `strength`
    // how well it was forged.
    start({ at = 'smelt', warm = 0.75, strength = 0.7, cut = false } = {}) {
      if (at !== 'smelt' && stations[at]) {
        ctx.order = newOrder(BLENDS[1]);
        const done = ['smelt', 'pour', 'hammer', 'grind', 'rig'].indexOf(at);
        const stand = { purity: 0.8, fill: 0.85, strength, edge: 0.75 };
        Object.keys(stand).slice(0, done).forEach((stat) => { ctx.order.passport[stat] = stand[stat]; });
        if (done > 2) ctx.order.seconds = 40;
        heatTo(ctx.order, warm);
        go(at, { cut });
        return;
      }
      go('smelt', { cut });
    },
  };
}
