// The trade around an order, with no drawing in it: the day's forecast, the
// three captains, what a rescue pays, the upgrades gold buys, and the save.
// Plain functions so they can be tested without a browser.

// Each forecast favours one kind of metal. The hint says so without saying so.
export const FORECASTS = [
  { id: 'swell', name: 'Heavy swell', icon: 'swell', wants: 'tough', hint: 'Long, hard seas that pull at a hook all night.' },
  { id: 'squall', name: 'Quick squalls', icon: 'gust', wants: 'light', hint: 'Short, sudden blows. No time to haul a heavy hook.' },
  { id: 'shifting', name: 'Shifting wind', icon: 'vane', wants: 'even', hint: 'It could turn either way. Best be ready for both.' },
];

// Three captains who keep coming back, each wanting one thing.
export const CAPTAINS = [
  { id: 'cautious', name: 'Hesper Quill', short: 'Quill', wants: 'tough', quote: 'I do not gamble with my crew. Make me one that will not let go.' },
  { id: 'racer', name: 'Dax Loring', short: 'Loring', wants: 'light', quote: 'First boat out makes the rescue. Do not weigh me down.' },
  { id: 'showoff', name: 'Bellamy Roe', short: 'Roe', wants: 'paint', quote: 'The whole bay watches my boat come in. Mind the paint.' },
];

// Each upgrade does one thing: `option` is the switch it turns on.
export const UPGRADES = [
  { id: 'thermometer', option: 'thermometer', name: 'Thermometer', icon: 'flame', price: 80, effect: 'Shows the true heat of the metal.' },
  { id: 'clip', option: 'pinned', name: 'Order clip', icon: 'anchor', price: 100, effect: 'The order stays in view at the bench.' },
  { id: 'chocks', option: 'steady', name: 'Mold chocks', icon: 'drop', price: 120, effect: 'The mold rolls less at the pour.' },
  { id: 'gauge', option: 'guide', name: 'Lean gauge', icon: 'wheel', price: 140, effect: 'Shows the true lean at the wheel.' },
  { id: 'hammer', option: 'heavy', name: 'Heavy hammer', icon: 'hammer', price: 160, effect: 'A wider moment to strike at the anvil.' },
  { id: 'drill', option: 'calm', name: 'Crew drill', icon: 'storm', price: 200, effect: 'A wider moment to boost in the storm.' },
];

export const PAY = {
  base: 30,
  // Added in full for a flawless rescue.
  quality: 70,
  // By how well the metal suited the weather, or the work suited the
  // captain: 1 not at all, 2 partly, 3 fully.
  forecast: [0, 0, 12, 28],
  tip: [0, 0, 12, 30],
};

// A steady number from 0 to 1 for a whole number, so a day's weather is the
// same every time it is asked for.
function roll(seed) {
  let t = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b) >>> 0;
  t ^= t >>> 13;
  t = Math.imul(t, 0xc2b2ae35) >>> 0;
  t ^= t >>> 16;
  return (t >>> 0) / 4294967296;
}

const ORDERS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];

// Every three days each captain calls once. The first three days go in order.
export function captainFor(day) {
  const turn = (day - 1) % 3;
  const round = Math.floor((day - 1) / 3);
  const order = round === 0 ? ORDERS[0] : ORDERS[Math.floor(roll(round * 31 + 7) * ORDERS.length)];
  return CAPTAINS[order[turn]];
}

export function forecastFor(day) {
  if (day <= FORECASTS.length) return FORECASTS[day - 1];
  return FORECASTS[Math.floor(roll(day * 17 + 3) * FORECASTS.length)];
}

export const jobFor = (day) => ({ day, forecast: forecastFor(day), captain: captainFor(day) });

// How well a blend suits a want, 1 to 3.
export function suits(blend, wants) {
  if (wants === 'tough') return blend.tough;
  if (wants === 'light') return blend.light;
  return Math.min(blend.tough, blend.light) + 1;
}

// How pleased the captain is with the order, 1 to 3. The show-off only looks
// at the paint.
export function pleased(captain, order) {
  if (captain.wants !== 'paint') return suits(order.blend, captain.wants);
  const rig = order.rig;
  return rig && rig.clue && rig.fitted && rig.fitted.paint === rig.clue.paint ? 3 : 1;
}

// What the day pays: for the rescue, for metal that suited the weather, and
// the captain's tip.
export function payFor(job, order, quality) {
  const rescue = PAY.base + Math.round(PAY.quality * Math.max(0, Math.min(1, quality)));
  const weather = suits(order.blend, job.forecast.wants);
  const mood = pleased(job.captain, order);
  const forecast = { level: weather, gold: PAY.forecast[weather] };
  const tip = { level: mood, gold: PAY.tip[mood] };
  return { rescue, forecast, tip, total: rescue + forecast.gold + tip.gold };
}

// The line on the pay card for each, so the hidden rules can be learned.
export function forecastLine(job, order, level) {
  const metal = order.blend.name;
  if (level >= 3) return `${job.forecast.name}: ${metal} was the right metal.`;
  if (level === 2) return `${job.forecast.name}: ${metal} did well enough.`;
  return `${job.forecast.name}: ${metal} was the wrong metal for it.`;
}

export function tipLine(job, level) {
  const { short, wants } = job.captain;
  if (wants === 'paint') return level >= 3 ? `${short}'s paint matches. A proud captain tips well.` : `${short} wanted the paint to match. No tip.`;
  const word = wants === 'tough' ? 'tough' : 'light';
  if (level >= 3) return `${short} wanted it ${word}, and got it.`;
  if (level === 2) return `${short} wanted it ${word}er than that.`;
  return `${short} wanted it ${word}. No tip.`;
}

// The save: gold, the day, and which upgrades are owned. Nothing else.
export const SAVE_KEY = 'tidewright.save.v1';
const MAX_GOLD = 999999;

export const freshSave = () => ({ v: 1, gold: 0, day: 1, owned: [] });

// Whatever was stored, hand back something the game can trust.
export function cleanSave(data) {
  const save = freshSave();
  if (!data || typeof data !== 'object') return save;
  if (Number.isFinite(data.gold)) save.gold = Math.max(0, Math.min(MAX_GOLD, Math.floor(data.gold)));
  if (Number.isFinite(data.day)) save.day = Math.max(1, Math.min(MAX_GOLD, Math.floor(data.day)));
  if (Array.isArray(data.owned)) save.owned = UPGRADES.map((upgrade) => upgrade.id).filter((id) => data.owned.includes(id));
  return save;
}

// Storage can be missing, full or forbidden. None of that may stop the game.
export function loadSave(storage) {
  try {
    const raw = storage && storage.getItem(SAVE_KEY);
    return raw ? cleanSave(JSON.parse(raw)) : freshSave();
  } catch {
    return freshSave();
  }
}

export function storeSave(storage, save) {
  try {
    storage.setItem(SAVE_KEY, JSON.stringify(cleanSave(save)));
    return true;
  } catch {
    return false;
  }
}

export function wipeSave(storage) {
  try {
    storage.removeItem(SAVE_KEY);
    return true;
  } catch {
    return false;
  }
}

export const owns = (save, id) => save.owned.includes(id);

export function canBuy(save, id) {
  const upgrade = UPGRADES.find((entry) => entry.id === id);
  return Boolean(upgrade) && !owns(save, id) && save.gold >= upgrade.price;
}

// A new save with the upgrade bought, or the same one if it cannot be.
export function buy(save, id) {
  if (!canBuy(save, id)) return save;
  const upgrade = UPGRADES.find((entry) => entry.id === id);
  return cleanSave({ ...save, gold: save.gold - upgrade.price, owned: [...save.owned, id] });
}

// The end of a day: the pay goes in the purse and tomorrow comes.
export const settle = (save, total) => cleanSave({ ...save, gold: save.gold + total, day: save.day + 1 });

// The switches the stations read: on if the upgrade is owned, or if it was
// forced on for testing.
export function optionsFrom(save, forced = {}) {
  const options = {};
  for (const upgrade of UPGRADES) options[upgrade.option] = Boolean(forced[upgrade.option]) || owns(save, upgrade.id);
  return options;
}
