// The rules of an order, with no drawing in them: ore blends, the quality
// passport, and how each station works and scores. Plain functions so they can
// be tested without a browser.

// Two properties, Tough and Light. A tougher blend melts hotter.
export const BLENDS = [
  { id: 'tough', name: 'Bog iron', tough: 3, light: 1, note: 'Tough. Melts hottest.', band: { center: 0.8, half: 0.07 } },
  { id: 'even', name: 'Bay blend', tough: 2, light: 2, note: 'Some of each.', band: { center: 0.68, half: 0.08 } },
  { id: 'light', name: 'Reed tin', tough: 1, light: 3, note: 'Light. Melts coolest.', band: { center: 0.56, half: 0.09 } },
];

// Each station stamps one stat on the passport.
export const STATS = [
  { id: 'purity', label: 'Purity', station: 'Smelt' },
  { id: 'fill', label: 'Fill', station: 'Pour' },
  { id: 'strength', label: 'Strength', station: 'Hammer' },
  { id: 'edge', label: 'Edge', station: 'Grind' },
  { id: 'fit', label: 'Fit', station: 'Rig' },
];

// Quality runs blue to orange, and every tier has its own icon as well.
export const TIERS = [
  { id: 'rough', label: 'Rough', min: 0, icon: 'wave' },
  { id: 'fair', label: 'Fair', min: 0.4, icon: 'dash' },
  { id: 'fine', label: 'Fine', min: 0.65, icon: 'check' },
  { id: 'perfect', label: 'Perfect', min: 0.9, icon: 'star' },
];

export function tierOf(quality) {
  let tier = TIERS[0];
  for (const candidate of TIERS) if (quality >= candidate.min) tier = candidate;
  return tier;
}

export function newOrder(blend) {
  return {
    blend,
    // One value, set at the furnace and carried on through Pour and Hammer.
    temperature: 0,
    // Seconds of work so far. A reheat adds to it.
    seconds: 0,
    passport: { purity: null, fill: null, strength: null, edge: null, fit: null },
  };
}

export const SMELT = {
  max: 1.08,
  rise: 0.34,
  fall: 0.17,
  // Half-width of the sweet spot in the middle of the band.
  perfect: 0.025,
  // Each release outside the band lets slag in.
  slipCost: 0.15,
  // Pumping this far past the band scorches the melt, per second.
  scorchMargin: 0.06,
  scorchCost: 0.3,
  // A release this cool is a false start and costs nothing.
  freeBelow: 0.15,
  // How far the untrained eye misjudges the heat. A thermometer removes it.
  fuzz: 0.03,
};

export function stepHeat(heat, pumping, dt) {
  if (pumping) return Math.min(SMELT.max, heat + SMELT.rise * dt);
  return Math.max(0, heat - (SMELT.fall + heat * 0.12) * dt);
}

export function zoneOf(heat, band) {
  if (heat < band.center - band.half) return 'cool';
  if (heat > band.center + band.half) return 'hot';
  return 'band';
}

export function scorching(heat, band) {
  return heat > band.center + band.half + SMELT.scorchMargin;
}

// Purity for a release inside the band: 1 in the sweet spot, falling to 0.45
// at the band's edge, less for every slip and every second of scorching.
export function scoreSmelt({ heat, band, slips = 0, scorch = 0 }) {
  const off = Math.abs(heat - band.center);
  const base = off <= SMELT.perfect ? 1 : 0.9 - 0.45 * Math.min(1, (off - SMELT.perfect) / (band.half - SMELT.perfect));
  const quality = base - slips * SMELT.slipCost - scorch * SMELT.scorchCost;
  return Math.max(0.05, Math.min(1, quality));
}

const clamp01 = (value) => Math.max(0, Math.min(1, value));

// Warmth is how workable the metal is, 0 (set hard) to 1 (running): its
// temperature above the point where this blend goes solid. Pour and Hammer
// both read it, so a hotter tap at the furnace carries all the way through.
export const WORK = { below: 0.16, span: 0.36 };

export function solidOf(blend) {
  return blend.band.center - blend.band.half - WORK.below;
}

export function warmthOf(order) {
  return clamp01((order.temperature - solidOf(order.blend)) / WORK.span);
}

export function coolBy(order, warmth) {
  order.temperature = Math.max(solidOf(order.blend), order.temperature - warmth * WORK.span);
}

export function heatTo(order, warmth) {
  order.temperature = solidOf(order.blend) + warmth * WORK.span;
}

// How hot the metal is, in words, for players without a thermometer.
export function heatWord(order) {
  const warmth = warmthOf(order);
  if (warmth >= 0.78) return 'running hot';
  if (warmth >= 0.6) return 'good and hot';
  if (warmth >= 0.3) return 'just melted';
  return 'going cold';
}

// Station 2, Pour. Tilt runs 0 (upright) to 1. Past `flowStart` metal runs,
// faster and further the more the crucible tips. Hot metal runs fast and the
// stream wavers; cool metal runs slowly and sets if the pour drags on.
export const POUR = {
  // Metal in the crucible, in molds' worth. The spare is what can be spilled.
  supply: 1.3,
  // Warmth lost carrying the crucible over, and per second at the mold.
  carry: 0.05,
  cool: 0.03,
  // Below this warmth the metal stops running.
  freeze: 0.12,
  flowStart: 0.2,
  // Molds a second at full tilt: `rate[0]` when barely molten, plus
  // `rate[1]` at full warmth.
  rate: [0.3, 0.38],
  // How far from the lip the stream lands, from first trickle to full tilt.
  reach: [0.27, 0.83],
  // How far the mold rolls either way as the house sways. The steadier mold
  // upgrade swaps in the second number.
  drift: 0.28,
  steadyDrift: 0.13,
  // The pouring cup: everything inside `cupHalf` of its centre goes in, and
  // the catch falls away to nothing over `cupEdge` more.
  cupHalf: 0.15,
  cupEdge: 0.05,
  // Above this warmth the stream wavers, by up to `wobble` at full warmth.
  wobbleFrom: 0.55,
  wobble: 0.3,
};

const flowOf = (tilt) => clamp01((tilt - POUR.flowStart) / (1 - POUR.flowStart));

export function pourRate(tilt, warmth) {
  return flowOf(tilt) * (POUR.rate[0] + POUR.rate[1] * warmth);
}

export function pourReach(tilt) {
  return POUR.reach[0] + (POUR.reach[1] - POUR.reach[0]) * flowOf(tilt);
}

// Where the mold has rolled to, either side of rest, at a given time.
export function moldDrift(time, amount = POUR.drift) {
  return amount * (0.72 * Math.sin(time * 0.95) + 0.28 * Math.sin(time * 2.3 + 1.1));
}

export function streamWobble(time, warmth) {
  const amount = Math.max(0, warmth - POUR.wobbleFrom) / (1 - POUR.wobbleFrom) * POUR.wobble * 0.45;
  return amount * (0.6 * Math.sin(time * 11.3) + 0.4 * Math.sin(time * 17.9 + 2));
}

// The share of the stream that goes in, by how far it lands off the cup.
export function caught(offset) {
  const off = Math.abs(offset);
  if (off <= POUR.cupHalf) return 1;
  if (off >= POUR.cupHalf + POUR.cupEdge) return 0;
  return 1 - (off - POUR.cupHalf) / POUR.cupEdge;
}

export function newPour() {
  return { supply: POUR.supply, fill: 0, spill: 0 };
}

// One step of pouring. `offset` is how far off the cup the stream lands.
// Returns how much metal left the crucible and how much of it went in.
export function stepPour(pour, { tilt, warmth, offset, dt }) {
  if (warmth <= POUR.freeze || pour.fill >= 1) return { out: 0, into: 0 };
  let out = Math.min(pour.supply, pourRate(tilt, warmth) * dt);
  let into = out * caught(offset);
  if (into > 1 - pour.fill) {
    // The mold is full: stop the stream there.
    const keep = (1 - pour.fill) / into;
    out *= keep;
    into = 1 - pour.fill;
  }
  pour.supply -= out;
  pour.fill = Math.min(1, pour.fill + into);
  pour.spill += out - into;
  return { out, into };
}

// Why the pour is over, or null while it can go on.
export function pourEnded(pour, warmth) {
  if (pour.fill >= 0.999) return 'full';
  if (pour.supply <= 0.001) return 'empty';
  if (warmth <= POUR.freeze) return 'frozen';
  return null;
}

// Fill: a full mold with nothing spilled is 1. A short mold costs twice its
// shortfall, and spilled metal costs half of what was spilled.
export function scorePour({ fill, spill }) {
  return Math.max(0.05, Math.min(1, 1 - (1 - fill) * 2 - spill * 0.5));
}

// Station 3, Hammer. Flaws show one after another, each with a ring closing
// on it. A strike is judged by how far it lands from the moment the ring
// closes. Warm metal forgives more; cold metal will not shape at all.
export const HAMMER = {
  // Warmth lost between mold and anvil, and per second on the anvil.
  carry: 0.08,
  cool: 0.035,
  // Below this warmth every strike is weak. A reheat costs `reheatSeconds`.
  cold: 0.15,
  reheatTo: 0.85,
  reheatSeconds: 2.6,
  // Seconds a ring takes to close, and between one flaw and the next.
  approach: 1.15,
  gap: 0.85,
  // Half-width in seconds of a good strike: `window[0]` on cold metal, plus
  // `window[1]` at full warmth. Perfect is the middle `perfect` of that, and
  // a strike within `weak` times it still counts for something.
  window: [0.1, 0.13],
  // How much wider a heavy hammer makes it.
  heavy: 1.35,
  perfect: 0.4,
  weak: 1.9,
  // How close to a flaw a strike must land, in world units.
  hitRadius: 0.2,
  // Flaws on a clean, full casting, and how many more impure metal and a
  // short pour each add.
  flaws: 5,
  perImpurity: 4,
  perVoid: 3,
};

export const STRIKES = {
  perfect: { score: 1, tier: 'perfect', label: 'Perfect' },
  good: { score: 0.75, tier: 'fine', label: 'Good' },
  weak: { score: 0.4, tier: 'fair', label: 'Weak' },
  miss: { score: 0, tier: 'rough', label: 'Missed' },
};

// The passport flows on: impure metal and a short pour both leave more flaws
// for the hammer to close.
export function flawCount(passport) {
  const purity = passport.purity ?? 1;
  const fill = passport.fill ?? 1;
  return HAMMER.flaws + Math.round((1 - purity) * HAMMER.perImpurity) + Math.round((1 - fill) * HAMMER.perVoid);
}

// `widen` is 1 for a plain hammer and HAMMER.heavy for the heavy one.
export function strikeWindow(warmth, widen = 1) {
  return (HAMMER.window[0] + HAMMER.window[1] * clamp01(warmth)) * widen;
}

// `error` is seconds from the moment the ring closes; early is negative.
export function judgeStrike(error, warmth, widen = 1) {
  const off = Math.abs(error);
  const good = strikeWindow(warmth, widen);
  if (off > good * HAMMER.weak) return 'miss';
  if (warmth < HAMMER.cold) return 'weak';
  if (off <= good * HAMMER.perfect) return 'perfect';
  if (off <= good) return 'good';
  return 'weak';
}

export function scoreHammer(kinds) {
  if (!kinds.length) return 0.05;
  const total = kinds.reduce((sum, kind) => sum + STRIKES[kind].score, 0);
  return Math.max(0.05, total / kinds.length);
}

export function clockText(seconds) {
  const whole = Math.max(0, Math.round(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

// Station 4, Grind. The crown's edge is a row of cells. Each has a fixed
// amount of metal to come off; how true the lean was while it came off is
// how sharp that cell ends up. There is no going back over a cell.
export const GRIND = {
  cells: 24,
  // Seconds on the wheel to grind one cell through, for an even blend.
  cellSeconds: 0.3,
  // A cell this close to ground through is finished by the same stroke.
  sliver: 0.04,
  // Lean error with a full-quality cut, and the error where the cut is wasted.
  sweet: 0.045,
  tolerance: 0.2,
  // How far the true lean wanders along the edge: a well forged piece, a
  // badly forged one.
  wander: [0.1, 0.25],
  // Lean error at which the sparks fly at full tilt, and inside which they
  // count as level.
  sparkTurn: 0.28,
  level: 0.06,
};

// Tough ore grinds slower, light ore faster.
export const grindSeconds = (blend) => GRIND.cellSeconds * (0.7 + 0.15 * blend.tough);

export function newEdge(order, random = Math.random) {
  const strength = order.passport.strength ?? 0.7;
  return {
    good: new Array(GRIND.cells).fill(0),
    bad: new Array(GRIND.cells).fill(0),
    wander: GRIND.wander[0] + (GRIND.wander[1] - GRIND.wander[0]) * (1 - clamp01(strength)),
    phase: [random(), random()],
    seconds: grindSeconds(order.blend),
  };
}

// The lean that cuts true at `along` (0 to 1) of the edge. Leans run 0 to 1.
export function trueLean(edge, along) {
  const turn = Math.PI * 2;
  return 0.5 + edge.wander * (0.62 * Math.sin(turn * (0.85 * along + edge.phase[0])) + 0.38 * Math.sin(turn * (2.1 * along + edge.phase[1])));
}

export const leanError = (edge, along, lean) => lean - trueLean(edge, along);

export function cutQuality(error) {
  const off = Math.abs(error);
  return clamp01(1 - (off - GRIND.sweet) / (GRIND.tolerance - GRIND.sweet));
}

// Which way the sparks fly: -1 hard down, 0 level, 1 hard up.
export const sparkTilt = (error) => Math.max(-1, Math.min(1, error / GRIND.sparkTurn));
export const sparkWord = (error) => (Math.abs(error) <= GRIND.level ? 'level' : error > 0 ? 'high' : 'low');
export const cellAt = (along) => Math.min(GRIND.cells - 1, Math.floor(clamp01(along) * GRIND.cells));
export const cellDone = (edge, cell) => edge.good[cell] + edge.bad[cell] >= 1 - 1e-9;

// One frame on the wheel. Returns the cell touched and how much came off.
export function stepGrind(edge, { along, lean, dt }) {
  const cell = cellAt(along);
  const left = 1 - edge.good[cell] - edge.bad[cell];
  // The last sliver comes off with the stroke before it, so a length that
  // looks ground is ground.
  let off = Math.max(0, Math.min(left, dt / edge.seconds));
  if (off > 0 && left - off < GRIND.sliver) off = left;
  const quality = cutQuality(leanError(edge, along, lean));
  edge.good[cell] += off * quality;
  edge.bad[cell] += off * (1 - quality);
  return { cell, off, quality };
}

export const edgeGround = (edge) => edge.good.reduce((sum, good, i) => sum + good + edge.bad[i], 0) / GRIND.cells;
export const edgeDone = (edge) => edge.good.every((good, i) => cellDone(edge, i));
// How well a cell is coming out so far, 0 to 1, or null before it is touched.
export function cellQuality(edge, cell) {
  const total = edge.good[cell] + edge.bad[cell];
  return total > 1e-6 ? edge.good[cell] / total : null;
}
export const scoreGrind = (edge) => Math.max(0.05, Math.min(1, edge.good.reduce((sum, good) => sum + good, 0) / GRIND.cells));

// Station 5, Rig. The captain's order is a picture of four fittings, one for
// each slot. It is shown for a moment, then put away; another look costs
// time on the clock.
export const RIG_SLOTS = [
  { id: 'grip', label: 'Grip', options: [{ id: 'cord', label: 'Cord wrap' }, { id: 'leather', label: 'Leather' }, { id: 'bands', label: 'Iron bands' }] },
  { id: 'rope', label: 'Rope', options: [{ id: 'line', label: 'Thin line' }, { id: 'hawser', label: 'Hawser' }, { id: 'chain', label: 'Chain' }] },
  { id: 'float', label: 'Float', options: [{ id: 'ball', label: 'Ball' }, { id: 'cone', label: 'Cone' }, { id: 'ring', label: 'Ring' }] },
  { id: 'paint', label: 'Paint', options: [{ id: 'one', label: 'One band' }, { id: 'two', label: 'Two bands' }, { id: 'three', label: 'Three bands' }] },
];

export const RIG = { clueSeconds: 5, peekSeconds: 2.5, peekCost: 3 };

export function newClue(random = Math.random) {
  const clue = {};
  for (const slot of RIG_SLOTS) clue[slot.id] = slot.options[Math.min(slot.options.length - 1, Math.floor(random() * slot.options.length))].id;
  return clue;
}

export const rigComplete = (fitted) => RIG_SLOTS.every((slot) => fitted[slot.id]);

export function scoreRig(clue, fitted) {
  const matches = RIG_SLOTS.filter((slot) => fitted[slot.id] && fitted[slot.id] === clue[slot.id]).length;
  return { matches, quality: Math.max(0.05, matches / RIG_SLOTS.length) };
}

// The order in words, for screen readers.
export function clueText(clue) {
  return RIG_SLOTS.map((slot) => `${slot.label}: ${slot.options.find((option) => option.id === clue[slot.id]).label}`).join('. ') + '.';
}

// The Storm Run: an auto-played rescue of about half a minute. It has one
// beat for each stat on the passport, and every beat turns that stat into
// something that happens to the gear. One timed tap a beat can lift it.
export const STORM = {
  // Seconds: casting off, each beat, and the run home.
  intro: 2,
  beat: 5.2,
  outro: 3,
  // Into a beat, when its ring starts to close and how long it takes.
  ringAt: 0.9,
  approach: 1.5,
  // Half-width in seconds of a tap that counts, and of a perfect one.
  window: 0.2,
  // How much wider a drilled crew makes it.
  drilled: 1.6,
  perfect: 0.075,
  // What a well timed tap adds to the stat for this run.
  boost: { perfect: 0.2, good: 0.1, miss: 0 },
  // Seconds each kind of trouble costs on the way home.
  delay: { clean: 0, shaky: 1.5, bad: 3.5 },
  // Gear that is at least this good comes through clean, or only shaken.
  clean: 0.65,
  shaky: 0.4,
};

// The beats in the order they happen, and what each stat does out there.
export const STORM_BEATS = [
  {
    stat: 'fit', name: 'The ride out', ask: 'Tap as the ring closes to lash the rigging down.',
    clean: 'Every fitting rides tight.', shaky: 'The rigging rattles.', bad: 'Fittings shake loose.',
  },
  {
    stat: 'fill', name: 'The drop', ask: 'Tap as the ring closes to let the anchor go clean.',
    clean: 'A sound casting. It sinks true.', shaky: 'A seam weeps air on the way down.', bad: 'A leaking seam. It sinks slow.',
  },
  {
    stat: 'edge', name: 'The bite', ask: 'Tap as the ring closes to set the flukes.',
    clean: 'The flukes bite at once.', shaky: 'The flukes skip, then bite.', bad: 'Dull flukes drag the bottom.',
  },
  {
    stat: 'strength', name: 'The surge', ask: 'Tap as the ring closes to ease the line.',
    clean: 'It holds against the surge.', shaky: 'The shank creaks.', bad: 'The shank bends.',
  },
  {
    stat: 'purity', name: 'The haul', ask: 'Tap as the ring closes to haul on the roll.',
    clean: 'The ring hauls up clean.', shaky: 'Slag shows in the ring.', bad: 'The ring cracks under the haul.',
  },
];

export const stormSeconds = () => STORM.intro + STORM_BEATS.length * STORM.beat + STORM.outro;

// How a tap landed: `offset` is seconds from the moment the ring closes,
// early or late. `widen` stretches the window, for an upgrade to come.
export function judgeBoost(offset, widen = 1) {
  const off = Math.abs(offset);
  if (off <= STORM.perfect * widen) return 'perfect';
  if (off <= STORM.window * widen) return 'good';
  return 'miss';
}

// One beat's result: the stat as stamped, lifted by the tap, and what the
// gear does about it.
export function stormOutcome(stat, grade = 'miss') {
  const quality = clamp01((stat ?? 0) + STORM.boost[grade]);
  const level = quality >= STORM.clean ? 'clean' : quality >= STORM.shaky ? 'shaky' : 'bad';
  return { quality, level, grade };
}

// The whole run: how good the rescue was and how long the way home took.
export function scoreStorm(outcomes) {
  const quality = outcomes.reduce((sum, outcome) => sum + outcome.quality, 0) / Math.max(1, outcomes.length);
  const seconds = stormSeconds() + outcomes.reduce((sum, outcome) => sum + STORM.delay[outcome.level], 0);
  return { quality: Math.max(0.05, quality), seconds, troubles: outcomes.filter((outcome) => outcome.level !== 'clean').length };
}
