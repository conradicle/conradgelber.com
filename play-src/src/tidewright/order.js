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

// How the metal leaves the fire, in words, for players without a thermometer.
export function heatWord(temperature) {
  if (temperature >= 0.76) return 'running hot';
  if (temperature >= 0.62) return 'good and hot';
  return 'just melted';
}
