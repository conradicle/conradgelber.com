// The order's trip through the forge: which station is on, what comes after
// it, and the one order they all work on.

import { BLENDS, newOrder, heatTo } from './order.js';
import { buildSmelt } from './smelt.js';
import { buildPour } from './pour.js';
import { buildHammer } from './hammer.js';

const NEXT = {
  smelt: { to: 'pour', button: 'To the pour' },
  pour: { to: 'hammer', button: 'To the anvil' },
  hammer: { to: 'smelt', button: 'New order', note: 'Grinding comes next, in step 4.' },
};

export function createGame(stage, room, { glow, sparks, hud, options }) {
  const ctx = { stage, room, glow, sparks, hud, options, order: null, finish: null };
  const stations = { smelt: buildSmelt(ctx), pour: buildPour(ctx), hammer: buildHammer(ctx) };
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
  ctx.finish = ({ title, line }) => {
    const from = name;
    const step = NEXT[from];
    window.setTimeout(() => {
      if (name !== from) return;
      hud.showCard({ order: ctx.order, title, line, button: step.button, note: step.note, onNext: () => go(step.to) });
    }, stage.reduced ? 150 : 700);
  };

  stage.live = true;
  stage.onFrame((dt, time, still) => {
    for (const station of Object.values(stations)) station.update(dt, time, still, station === current);
  });

  return {
    stations,
    // Opens on the furnace, or for testing straight at a later station with
    // a stand-in order: `warm` sets how hot the metal arrives.
    start({ at = 'smelt', warm = 0.75, cut = false } = {}) {
      if (at !== 'smelt' && stations[at]) {
        ctx.order = newOrder(BLENDS[1]);
        ctx.order.passport.purity = 0.8;
        if (at === 'hammer') ctx.order.passport.fill = 0.85;
        heatTo(ctx.order, warm);
        go(at, { cut });
        return;
      }
      go('smelt', { cut });
    },
  };
}
