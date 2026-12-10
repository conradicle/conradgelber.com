// The rules of an order, with no drawing in them: ore blends, the quality
// passport, and how the furnace heats and scores. Plain functions so they can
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

export function strikeWindow(warmth) {
  return HAMMER.window[0] + HAMMER.window[1] * clamp01(warmth);
}

// `error` is seconds from the moment the ring closes; early is negative.
export function judgeStrike(error, warmth) {
  const off = Math.abs(error);
  const good = strikeWindow(warmth);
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
