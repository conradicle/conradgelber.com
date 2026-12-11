import { createSound, SOUNDS, LAYERS, SCENES, MIX, SOUND_KEY, loudest, makeup } from "../src/tidewright/sound.js";
import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import { PALETTE, MOLTEN, OUTLINE, RENDER, LIGHTS, QUALITY, GLOW, HOT, moltenColor, makeHotMaterial, setIron, STORM_LOOK, CAPTAIN_LOOK, WEATHER } from "../src/tidewright/look.js";
import {
  anchor, workbench, room, hammer, ropeCoil, buoy, ingots, bucket, barrel, lantern, weld, furnace, bellows, crucible, flame, oreLump,
  anchorBlank, mold, castingTable, pourPost, tipper, anvil, striker, flawMark, closingRing, MOLD, POUR_SPOT, FLAW_SPOTS, ANCHOR_FLAT,
  anchorCrown, crownBand, grindstone, wheelStand, rigPart, slotMark, CROWN, WHEEL, RIG_AT,
  skiff, crew, crewArm, seabed, channelMarker, stormClouds, farHouse, farMangrove, bendAnchor, speck, rainStreak, captain,
} from "../src/tidewright/parts.js";
import {
  BLENDS, STATS, TIERS, SMELT, POUR, HAMMER, STRIKES, tierOf, newOrder, stepHeat, zoneOf, scorching, scoreSmelt,
  warmthOf, coolBy, heatTo, pourRate, pourReach, moldDrift, streamWobble, caught, newPour, stepPour, pourEnded, scorePour,
  flawCount, strikeWindow, judgeStrike, scoreHammer, clockText,
  STORM, STORM_BEATS, stormSeconds, judgeBoost, stormOutcome, scoreStorm,
  GRIND, RIG, RIG_SLOTS, grindSeconds, newEdge, trueLean, leanError, cutQuality, sparkTilt, sparkWord, cellAt, cellDone, stepGrind,
  edgeGround, edgeDone, cellQuality, scoreGrind, newClue, rigComplete, scoreRig, clueText,
} from "../src/tidewright/order.js";
import {
  FORECASTS, CAPTAINS, UPGRADES, PAY, SAVE_KEY, captainFor, forecastFor, jobFor, suits, payFor, forecastLine, tipLine,
  freshSave, loadSave, storeSave, wipeSave, canBuy, buy, settle, optionsFrom,
} from "../src/tidewright/trade.js";

const triangles = (geometry) => geometry.attributes.position.count / 3;

test("the palette is the agreed one", () => {
  assert.deepEqual(PALETTE, {
    navy: 0x12233f, teal: 0x1f7a8c, seafoam: 0xbfe3dc, sand: 0xf6e7c8, coral: 0xff6b4a, iron: 0x4a5568, steel: 0xc9d6e2,
  });
  assert.deepEqual(MOLTEN, { edge: 0xff5a1f, mid: 0xffb627, core: 0xfff3b0 });
  assert.equal(OUTLINE.color, PALETTE.navy);
});

test("pixel ratio is capped at 1.5 on phones and 2 on desktop, with one small shadow map", () => {
  assert.equal(RENDER.phoneDpr, 1.5);
  assert.equal(RENDER.desktopDpr, 2);
  assert.ok(LIGHTS.shadowSize <= 1024);
});

test("the anchor is one weldable, symmetric piece standing on its crown", () => {
  const geometry = anchor();
  assert.deepEqual(Object.keys(geometry.attributes).sort(), ["color", "normal", "position"]);
  assert.equal(geometry.index, null);
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox;
  assert.ok(Math.abs(min.x + max.x) < 1e-3, "left and right arms match");
  assert.ok(Math.abs(min.y) < 0.06, "crown sits at the origin");
  assert.ok(max.y > 2 && max.y < 2.4);
  for (const value of geometry.attributes.position.array) assert.ok(Number.isFinite(value));
});

test("the look-test scene stays far inside the 60k triangle budget", () => {
  const walls = room();
  const lamp = lantern({});
  const scene = weld([
    ...walls.lit, ...walls.flat, ...workbench(), ...hammer({}), ...ropeCoil({}), ...buoy({}), ...ingots({}),
    ...bucket({}), ...barrel({}), ...lamp.lit, ...lamp.flat,
  ]);
  assert.ok(scene, "every part welds into one mesh");
  const total = triangles(scene) + triangles(anchor()) * 2; // the anchor draws twice: body and outline hull
  assert.ok(total < 20000, `${total} triangles`);
});

test("the furnace station welds into the room and stays inside the triangle budget", () => {
  const walls = room();
  const hearth = furnace();
  const blower = bellows(1);
  const lamp = lantern({});
  const set = weld([
    ...walls.lit, ...workbench(), ...hammer({}), ...ropeCoil({}), ...buoy({}), ...ingots({}), ...bucket({}),
    ...barrel({}), ...lamp.lit, ...hearth.lit, ...blower.fixed,
  ]);
  assert.ok(set, "the static set is one mesh");
  const moving = triangles(blower.board) + triangles(blower.leather) + triangles(hearth.coals)
    + triangles(crucible()) * 2 + triangles(flame()) * 10 + triangles(oreLump()) * 6;
  // Bloom draws the set three times a frame: shadow, color and the glow mask.
  const frame = (triangles(set) + moving) * 3;
  assert.ok(frame < 30000, `${frame} triangles a frame`);
});

test("molten color runs dark, edge, mid, core as the temperature rises", () => {
  const color = new THREE.Color();
  const hex = (t) => moltenColor(t, color).getHex();
  assert.equal(hex(0.3), MOLTEN.edge);
  assert.equal(hex(0.65), MOLTEN.mid);
  assert.equal(hex(1), MOLTEN.core);
  assert.equal(hex(5), MOLTEN.core);
  const cold = moltenColor(0, color);
  assert.ok(cold.r < 0.1 && cold.g < 0.05);
});

test("bloom runs at half resolution, and quality colors run blue to orange", () => {
  assert.equal(GLOW.scale, 0.5);
  const channel = (hex, shift) => (hex >> shift) & 255;
  assert.ok(channel(QUALITY.low, 0) > channel(QUALITY.low, 16), "low quality is blue");
  assert.ok(channel(QUALITY.high, 16) > channel(QUALITY.high, 0), "high quality is orange");
});

test("ore blends trade Tough for Light, and tougher ore melts hotter", () => {
  assert.equal(BLENDS.length, 3);
  for (const blend of BLENDS) assert.equal(blend.tough + blend.light, 4);
  const byTough = [...BLENDS].sort((a, b) => a.tough - b.tough);
  for (let i = 1; i < byTough.length; i += 1) assert.ok(byTough[i].band.center > byTough[i - 1].band.center);
  for (const blend of BLENDS) {
    assert.ok(blend.band.center + blend.band.half + SMELT.scorchMargin < SMELT.max, "there is room to overshoot");
    assert.ok(blend.band.center - blend.band.half > SMELT.freeBelow);
  }
});

test("a new order has an empty five-stat passport and no temperature", () => {
  const order = newOrder(BLENDS[0]);
  assert.deepEqual(Object.keys(order.passport), STATS.map((stat) => stat.id));
  assert.deepEqual(Object.keys(order.passport), ["purity", "fill", "strength", "edge", "fit"]);
  assert.ok(Object.values(order.passport).every((value) => value === null));
  assert.equal(order.temperature, 0);
});

test("heat rises while pumping, falls when let go, and stays in range", () => {
  let heat = 0.1;
  for (let i = 0; i < 600; i += 1) heat = stepHeat(heat, true, 1 / 60);
  assert.equal(heat, SMELT.max);
  const top = heat;
  heat = stepHeat(heat, false, 0.5);
  assert.ok(heat < top);
  for (let i = 0; i < 6000; i += 1) heat = stepHeat(heat, false, 1 / 60);
  assert.equal(heat, 0);
});

test("the band is scored: best in the middle, worse at the edge, worse again with slips and scorching", () => {
  const { band } = BLENDS[1];
  assert.equal(zoneOf(band.center, band), "band");
  assert.equal(zoneOf(band.center - band.half - 0.01, band), "cool");
  assert.equal(zoneOf(band.center + band.half + 0.01, band), "hot");
  assert.equal(scorching(band.center + band.half + 0.01, band), false);
  assert.equal(scorching(band.center + band.half + SMELT.scorchMargin + 0.01, band), true);

  const middle = scoreSmelt({ heat: band.center, band });
  const edge = scoreSmelt({ heat: band.center + band.half, band });
  assert.equal(middle, 1);
  assert.ok(edge < middle && edge >= 0.4);
  assert.equal(tierOf(middle).id, "perfect");
  assert.equal(tierOf(edge).id, "fair");
  assert.ok(scoreSmelt({ heat: band.center, band, slips: 1 }) < middle);
  assert.ok(scoreSmelt({ heat: band.center, band, scorch: 1 }) < middle);
  assert.ok(scoreSmelt({ heat: band.center + band.half, band, slips: 9, scorch: 9 }) > 0);
});

test("every quality tier has its own icon, so color never carries the meaning alone", () => {
  assert.equal(new Set(TIERS.map((tier) => tier.icon)).size, TIERS.length);
  assert.equal(tierOf(0).id, "rough");
  assert.equal(tierOf(0.5).id, "fair");
  assert.equal(tierOf(0.7).id, "fine");
  assert.equal(tierOf(0.95).id, "perfect");
});

test("warmth is the temperature above each blend's own setting point", () => {
  for (const blend of BLENDS) {
    const order = newOrder(blend);
    order.temperature = blend.band.center - blend.band.half;
    const low = warmthOf(order);
    order.temperature = blend.band.center + blend.band.half;
    const high = warmthOf(order);
    assert.ok(low > 0.4 && low < 0.5, `${blend.id} taps at ${low} at the cool edge`);
    assert.ok(high > low && high <= 1);
    heatTo(order, 0.5);
    assert.ok(Math.abs(warmthOf(order) - 0.5) < 1e-9);
    coolBy(order, 0.2);
    assert.ok(Math.abs(warmthOf(order) - 0.3) < 1e-9);
    coolBy(order, 5);
    assert.equal(warmthOf(order), 0);
  }
});

test("the stream reaches every place the mold can roll to, and no further", () => {
  const cup = (POUR.reach[0] + POUR.reach[1]) / 2;
  let far = 0;
  for (let t = 0; t < 200; t += 0.05) far = Math.max(far, Math.abs(moldDrift(t)));
  assert.ok(far <= POUR.drift + 1e-9);
  assert.ok(far > POUR.drift * 0.9);
  assert.ok(Math.abs(pourReach(POUR.flowStart) - (cup - POUR.drift)) < 1e-9);
  assert.ok(Math.abs(pourReach(1) - (cup + POUR.drift)) < 1e-9);
  assert.equal(pourRate(POUR.flowStart, 1), 0);
  assert.ok(pourRate(1, 1) > pourRate(1, 0.3));
  assert.ok(POUR.steadyDrift < POUR.drift);
  assert.equal(streamWobble(3, POUR.wobbleFrom), 0);
  assert.ok(Math.abs(streamWobble(3, 1)) <= POUR.wobble * 0.45 + 1e-9);
});

test("pouring: metal on the cup fills the mold, metal off it is spilled, and nothing is lost", () => {
  assert.equal(caught(0), 1);
  assert.equal(caught(POUR.cupHalf), 1);
  assert.equal(caught(POUR.cupHalf + POUR.cupEdge), 0);
  assert.ok(caught(POUR.cupHalf + POUR.cupEdge / 2) > 0.4);

  const clean = newPour();
  let steps = 0;
  while (!pourEnded(clean, 0.7) && steps < 5000) { stepPour(clean, { tilt: 0.7, warmth: 0.7, offset: 0, dt: 1 / 60 }); steps += 1; }
  assert.equal(pourEnded(clean, 0.7), "full");
  assert.ok(Math.abs(clean.spill) < 1e-9);
  assert.ok(Math.abs(clean.supply + clean.fill - POUR.supply) < 1e-9);
  assert.equal(scorePour(clean), 1);
  assert.ok(steps / 60 > 2 && steps / 60 < 8, `${steps / 60}s to fill`);

  const sloppy = newPour();
  for (let i = 0; i < 5000 && !pourEnded(sloppy, 0.7); i += 1) {
    stepPour(sloppy, { tilt: 0.9, warmth: 0.7, offset: i % 2 ? 0 : 1, dt: 1 / 60 });
  }
  assert.equal(pourEnded(sloppy, 0.7), "empty");
  assert.ok(sloppy.fill < 0.7 && sloppy.spill > 0.6);
  assert.ok(Math.abs(sloppy.fill + sloppy.spill - POUR.supply) < 1e-6);
  assert.equal(tierOf(scorePour(sloppy)).id, "rough");

  const frozen = newPour();
  assert.deepEqual(stepPour(frozen, { tilt: 1, warmth: POUR.freeze, offset: 0, dt: 1 }), { out: 0, into: 0 });
  assert.equal(pourEnded(frozen, POUR.freeze), "frozen");
  assert.ok(scorePour({ fill: 1, spill: 0.2 }) >= 0.9, "a little spill still earns Perfect");
  assert.ok(scorePour({ fill: 1, spill: 0.3 }) < 0.9);
});

test("a just-melted pour can still be finished before it sets", () => {
  // Tapped at the cool edge of the band, the coldest a pour can start.
  const start = 0.44 - POUR.carry;
  const seconds = (start - POUR.freeze) / POUR.cool;
  const needed = 1 / pourRate(0.6, (start + POUR.freeze) / 2);
  assert.ok(seconds > needed * 1.4, `${seconds}s to pour, ${needed}s needed`);
});

test("the passport flows on: impure metal and a short pour leave more flaws to hammer", () => {
  assert.equal(flawCount({ purity: 1, fill: 1 }), HAMMER.flaws);
  assert.ok(flawCount({ purity: 0.5, fill: 1 }) > HAMMER.flaws);
  assert.ok(flawCount({ purity: 1, fill: 0.6 }) > HAMMER.flaws);
  assert.ok(flawCount({ purity: 0.05, fill: 0.05 }) <= 12);
  assert.equal(flawCount({ purity: null, fill: null }), HAMMER.flaws);
});

test("strikes: warm metal forgives more, cold metal only ever takes a weak blow", () => {
  assert.ok(strikeWindow(1) > strikeWindow(0.2));
  assert.equal(judgeStrike(0, 0.8), "perfect");
  assert.equal(judgeStrike(-0.01, 0.8), "perfect");
  assert.equal(judgeStrike(strikeWindow(0.8) * 0.9, 0.8), "good");
  assert.equal(judgeStrike(-strikeWindow(0.8) * 1.5, 0.8), "weak");
  assert.equal(judgeStrike(strikeWindow(0.8) * 2, 0.8), "miss");
  assert.equal(judgeStrike(0, HAMMER.cold - 0.01), "weak");
  // The same late blow that is good on hot metal is only weak on cool metal.
  const late = strikeWindow(0.9) * 0.95;
  assert.equal(judgeStrike(late, 0.9), "good");
  assert.equal(judgeStrike(late, 0.2), "weak");

  assert.equal(scoreHammer(["perfect", "perfect"]), 1);
  assert.equal(tierOf(scoreHammer(["good", "good", "good"])).id, "fine");
  assert.equal(tierOf(scoreHammer(["miss", "miss", "weak"])).id, "rough");
  assert.ok(scoreHammer([]) > 0);
  for (const kind of Object.values(STRIKES)) assert.ok(TIERS.some((tier) => tier.id === kind.tier));
  assert.equal(clockText(75.4), "1:15");
  assert.equal(clockText(0), "0:00");
});

test("the pour and the anvil stay inside the triangle budget", () => {
  const cast = mold();
  // Stream tube: 12 segments of 6 sides. Each lit hero draws as body, outline hull and shadow, and once more for the glow.
  const count = (geometry) => (geometry.index ? geometry.index.count : geometry.attributes.position.count) / 3;
  const pour = triangles(weld([...castingTable(2.3), ...pourPost()])) + count(tipper()) * 2 + count(cast.body) * 2
    + count(cast.fill) * 2 + count(crucible()) * 4 + 12 * 6 * 2 * 2;
  assert.ok(pour < 12000, `${pour} triangles at the pour`);
  const forge = triangles(weld(anvil())) * 2 + count(anchorBlank()) * 5 + count(striker()) * 2
    + count(flawMark()) * 12 + count(closingRing()) * 4;
  assert.ok(forge < 22000, `${forge} triangles at the anvil`);
});

test("the mold: the cup is under the stream, and every flaw spot sits on the casting", () => {
  // The cup has to sit inside the mold, clear of the anchor cavity.
  assert.ok(MOLD.cupX - MOLD.cupR > -MOLD.halfX);
  assert.ok(MOLD.cupX + MOLD.cupR < MOLD.anchorX - ANCHOR_FLAT.halfLength * MOLD.scale);
  // The crucible's lip clears the mold top.
  assert.ok(POUR_SPOT.pivotY > POUR_SPOT.moldTop + 0.3);
  const blank = anchorBlank();
  blank.computeBoundingBox();
  for (const [x, z] of FLAW_SPOTS) {
    assert.ok(Math.abs(x) < blank.boundingBox.max.x && Math.abs(z) < blank.boundingBox.max.z, `${x}, ${z}`);
  }
  assert.ok(new Set(FLAW_SPOTS.map(([x, z]) => `${x},${z}`)).size === FLAW_SPOTS.length);
});

test("iron on the anvil glows brighter the hotter it is, and is bare steel when the heat is gone", () => {
  const material = makeHotMaterial();
  const brightness = (warmth) => {
    setIron(material, warmth);
    return material.emissive.r + material.emissive.g + material.emissive.b;
  };
  assert.equal(brightness(0), 0);
  assert.equal(material.color.getHex(), 0xffffff);
  assert.ok(brightness(0.1) > 0, "cold iron still shows a dull ember");
  assert.ok(brightness(0.1) < brightness(0.5) && brightness(0.5) < brightness(1));
  assert.ok(HOT.dull > 0 && HOT.dull < 0.5);
});

const forged = (strength, blend = BLENDS[1]) => {
  const order = newOrder(blend);
  order.passport.strength = strength;
  return order;
};

test("grinding: the true lean stays on the scale, and wanders more on a badly forged piece", () => {
  for (const strength of [0, 0.5, 1]) {
    for (let seed = 0; seed < 10; seed += 1) {
      const edge = newEdge(forged(strength), () => seed / 10);
      for (let i = 0; i <= 100; i += 1) {
        const lean = trueLean(edge, i / 100);
        assert.ok(lean > 0.2 && lean < 0.8, `${lean}`);
      }
    }
  }
  assert.ok(newEdge(forged(0.2)).wander > newEdge(forged(0.95)).wander);
  assert.ok(grindSeconds(BLENDS[0]) > grindSeconds(BLENDS[1]) && grindSeconds(BLENDS[1]) > grindSeconds(BLENDS[2]));
});

test("grinding: sparks fly level on the true lean, high above it and low below it", () => {
  assert.equal(sparkTilt(0), 0);
  assert.equal(sparkWord(0.01), "level");
  assert.equal(sparkWord(0.2), "high");
  assert.equal(sparkWord(-0.2), "low");
  assert.ok(sparkTilt(0.1) > 0 && sparkTilt(-0.1) < 0);
  assert.equal(sparkTilt(5), 1);
  assert.equal(sparkTilt(-5), -1);
  assert.equal(cutQuality(0), 1);
  assert.equal(cutQuality(GRIND.sweet), 1);
  assert.ok(cutQuality(0.1) > 0 && cutQuality(0.1) < 1);
  assert.equal(cutQuality(GRIND.tolerance), 0);
  assert.equal(cutQuality(-0.5), 0);
});

test("grinding: a true hand makes a perfect edge, a wandering one a worse edge, and each cell is ground once", () => {
  const run = (hold) => {
    const edge = newEdge(forged(0.7), () => 0.3);
    let seconds = 0;
    // Sweep back and forth along the edge until it is all ground.
    for (let step = 0; !edgeDone(edge) && step < 20000; step += 1) {
      const sweep = (step * 0.004) % 2;
      const along = sweep < 1 ? sweep : 2 - sweep;
      stepGrind(edge, { along, lean: hold(edge, along), dt: 1 / 60 });
      seconds += 1 / 60;
    }
    return { edge, seconds };
  };
  const steady = run((edge, along) => trueLean(edge, along));
  assert.ok(edgeDone(steady.edge));
  assert.ok(scoreGrind(steady.edge) > 0.99);
  assert.equal(tierOf(scoreGrind(steady.edge)).id, "perfect");
  assert.ok(steady.seconds > 6 && steady.seconds < 40, `${steady.seconds} s`);
  const flat = run(() => 0.5);
  const off = run((edge, along) => trueLean(edge, along) + 0.3);
  assert.ok(scoreGrind(flat.edge) < scoreGrind(steady.edge));
  assert.ok(scoreGrind(off.edge) <= 0.05 + 1e-9);

  const edge = newEdge(forged(0.7), () => 0.3);
  assert.equal(cellQuality(edge, 3), null);
  const along = 3.5 / GRIND.cells;
  assert.equal(cellAt(along), 3);
  assert.equal(cellAt(1), GRIND.cells - 1);
  for (let i = 0; i < 600; i += 1) stepGrind(edge, { along, lean: trueLean(edge, along), dt: 1 / 60 });
  assert.ok(cellDone(edge, 3));
  assert.ok(Math.abs(edge.good[3] - 1) < 1e-6, "a done cell takes no more grinding");
  assert.ok(Math.abs(edgeGround(edge) - 1 / GRIND.cells) < 1e-6);
  assert.equal(stepGrind(edge, { along, lean: 0, dt: 1 }).off, 0);
});

test("rigging: the order names one fitting for each slot, and Fit is the share that match", () => {
  for (let i = 0; i < 30; i += 1) {
    const clue = newClue();
    for (const slot of RIG_SLOTS) assert.ok(slot.options.some((option) => option.id === clue[slot.id]));
  }
  assert.deepEqual(newClue(() => 0), { grip: "cord", rope: "line", float: "ball", paint: "one" });
  assert.deepEqual(newClue(() => 0.9999), { grip: "bands", rope: "chain", float: "ring", paint: "three" });
  const clue = { grip: "cord", rope: "chain", float: "ring", paint: "two" };
  assert.equal(rigComplete({ grip: "cord", rope: "chain" }), false);
  assert.equal(rigComplete(clue), true);
  assert.deepEqual(scoreRig(clue, clue), { matches: 4, quality: 1 });
  assert.equal(tierOf(scoreRig(clue, { ...clue, paint: "one" }).quality).id, "fine");
  assert.equal(tierOf(scoreRig(clue, { ...clue, paint: "one", float: "ball" }).quality).id, "fair");
  assert.equal(scoreRig(clue, { grip: "leather", rope: "line", float: "ball", paint: "one" }).matches, 0);
  assert.ok(scoreRig(clue, {}).quality > 0);
  assert.equal(clueText(clue), "Grip: Cord wrap. Rope: Chain. Float: Ring. Paint: Two bands.");
  assert.ok(RIG.peekCost > 0 && RIG.clueSeconds > RIG.peekSeconds);
  // Every option in a slot has its own id and name, so no two look alike in words.
  for (const slot of RIG_SLOTS) assert.equal(new Set(slot.options.map((option) => option.label)).size, 3);
});

test("grinding: a length left a sliver short is finished by the stroke, never stranded", () => {
  const edge = newEdge(forged(0.7), () => 0.3);
  const along = 0.5;
  // Stop and start on one cell in strokes of any length.
  for (let step = 0; step < 400 && !cellDone(edge, cellAt(along)); step += 1) {
    stepGrind(edge, { along, lean: trueLean(edge, along), dt: 0.001 + (step % 7) * 0.003 });
    const ground = edge.good[cellAt(along)] + edge.bad[cellAt(along)];
    assert.ok(ground <= 1 - GRIND.sliver + 1e-9 || cellDone(edge, cellAt(along)), `${ground}`);
  }
  assert.ok(cellDone(edge, cellAt(along)));
});

test("the wheel and the rigging bench stay inside the triangle budget", () => {
  const count = (geometry) => (geometry.index ? geometry.index.count : geometry.attributes.position.count) / 3;
  // The piece draws twice (body and outline hull) and again into the shadow map.
  const wheel = count(weld(wheelStand())) + count(grindstone()) * 2 + count(anchorCrown()) * 3 + count(crownBand(GRIND.cells));
  assert.ok(wheel < 12000, `${wheel} triangles at the wheel`);
  // The heaviest fitting of each slot, all on at once.
  let fittings = 0;
  for (const slot of RIG_SLOTS) fittings += Math.max(...slot.options.map((option) => count(rigPart(slot.id, option.id))));
  const bench = count(anchor({ bands: false })) * 3 + fittings * 2 + count(slotMark());
  assert.ok(bench < 18000, `${bench} triangles on the bench`);
});

test("every fitting in the rules has a model, and sits where its slot is marked", () => {
  for (const slot of RIG_SLOTS) {
    assert.equal(RIG_AT.spots[slot.id].length, 3, slot.id);
    for (const option of slot.options) {
      const geometry = rigPart(slot.id, option.id);
      geometry.computeBoundingBox();
      const size = geometry.boundingBox.getSize(new THREE.Vector3());
      assert.ok(size.length() > 0.1 && size.length() < 4, `${slot.id} ${option.id}`);
      assert.ok(geometry.attributes.color, `${slot.id} ${option.id} carries its color`);
    }
  }
  // A plain anchor leaves the stock bare for a grip.
  assert.ok(anchor({ bands: false }).attributes.position.count < anchor().attributes.position.count);
});

test("the crown band has one strip to color for each length of the edge, on the arc the wheel grinds", () => {
  const band = crownBand(GRIND.cells);
  assert.equal(band.attributes.position.count, GRIND.cells * 6);
  assert.equal(band.attributes.color.count, GRIND.cells * 6);
  assert.ok(CROWN.to > CROWN.from && CROWN.radius > 0);
  assert.ok(WHEEL.x > 5.5 && WHEEL.x < 8.5, "the wheel stands inside the widened room");
});

test("the storm run has one beat for each stat on the passport, and lasts about half a minute", () => {
  assert.deepEqual(STORM_BEATS.map((beat) => beat.stat).sort(), STATS.map((stat) => stat.id).sort());
  for (const beat of STORM_BEATS) {
    for (const key of ["name", "ask", "clean", "shaky", "bad"]) assert.ok(beat[key].length > 5, `${beat.stat} ${key}`);
  }
  assert.ok(stormSeconds() >= 28 && stormSeconds() <= 34, `${stormSeconds()} seconds`);
  // The ring has closed, with time left to watch what happens.
  assert.ok(STORM.ringAt + STORM.approach + STORM.window < STORM.beat - 2);
});

test("a storm boost: a tap on the closing ring is perfect, near it good, and anything else no help", () => {
  assert.equal(judgeBoost(0), "perfect");
  assert.equal(judgeBoost(-STORM.perfect), "perfect");
  assert.equal(judgeBoost(STORM.perfect + 0.01), "good");
  assert.equal(judgeBoost(-STORM.window), "good");
  assert.equal(judgeBoost(STORM.window + 0.01), "miss");
  assert.equal(judgeBoost(STORM.window * 1.4, 1.5), "good");
  assert.ok(STORM.boost.perfect > STORM.boost.good && STORM.boost.miss === 0);
});

test("the storm reads the passport: good gear comes through clean, poor gear fails, and a boost can lift it a level", () => {
  assert.equal(stormOutcome(0.9).level, "clean");
  assert.equal(stormOutcome(0.5).level, "shaky");
  assert.equal(stormOutcome(0.2).level, "bad");
  assert.equal(stormOutcome(0.5, "perfect").level, "clean");
  assert.equal(stormOutcome(0.32, "good").level, "shaky");
  assert.equal(stormOutcome(0.1, "perfect").level, "bad");
  assert.equal(stormOutcome(0.95, "perfect").quality, 1);
  assert.equal(stormOutcome(null).level, "bad");
  // A boost never makes things worse.
  for (const stat of [0, 0.3, 0.6, 0.9]) {
    assert.ok(stormOutcome(stat, "good").quality >= stormOutcome(stat).quality);
  }
});

test("the storm run scores the rescue and adds time for every bit of trouble", () => {
  const clean = scoreStorm([0.9, 0.9, 0.9, 0.9, 0.9].map((stat) => stormOutcome(stat, "perfect")));
  const rough = scoreStorm([0.2, 0.5, 0.2, 0.5, 0.2].map((stat) => stormOutcome(stat)));
  assert.equal(clean.quality, 1);
  assert.equal(clean.seconds, stormSeconds());
  assert.equal(clean.troubles, 0);
  assert.ok(rough.quality < 0.4);
  assert.equal(rough.troubles, 5);
  assert.equal(rough.seconds, stormSeconds() + 3 * STORM.delay.bad + 2 * STORM.delay.shaky);
  assert.equal(tierOf(clean.quality).id, "perfect");
  assert.equal(tierOf(rough.quality).id, "rough");
});

test("the storm run's models stay inside the triangle budget", () => {
  const count = (geometry) => (geometry.index ? geometry.index.count : geometry.attributes.position.count) / 3;
  const all = (parts) => parts.reduce((sum, part) => sum + count(part), 0);
  const boat = skiff();
  // The hull carries the helm, draws twice (body and outline hull) and again into the shadow map.
  const hull = (all(boat.lit) + count(weld(crew()))) * 3 + all(boat.flat);
  const people = count(weld(crew())) * 2 + count(weld(crew({ arms: false }))) + count(crewArm()) * 2;
  const hero = count(bendAnchor(anchor({ bands: false }))) * 3 + count(rigPart("grip", "bands")) + count(rigPart("paint", "three"));
  const set = all(seabed(-7.2, 22, { colors: STORM_LOOK })) + all(channelMarker(3.5).parts) + all(stormClouds(30, 5, 0, [0, 0])) + all(farHouse(0).dark)
    + all(farMangrove(0, 1)) * 5;
  // The sea is 36 by 5 quads with a foam edge and a glass face; the rest is specks and rain.
  const water = 36 * 5 * 2 + 36 * 2 * 2;
  const loose = count(speck()) * 56 + count(rainStreak()) * 64 + count(slotMark()) * 2;
  const total = hull + people + hero + set + water + loose;
  assert.ok(total < 30000, `${total} triangles in the storm`);
});

test("a bent anchor keeps every vertex and only moves the top of the shank", () => {
  const straight = anchor({ bands: false });
  const bent = bendAnchor(anchor({ bands: false }));
  assert.equal(bent.attributes.position.count, straight.attributes.position.count);
  let moved = 0;
  for (let i = 0; i < bent.attributes.position.count; i += 1) {
    const shift = Math.hypot(bent.attributes.position.getX(i) - straight.attributes.position.getX(i), bent.attributes.position.getY(i) - straight.attributes.position.getY(i));
    if (shift > 0.001) { moved += 1; assert.ok(straight.attributes.position.getY(i) > 0.5, "only above the crown"); }
  }
  assert.ok(moved > 0 && moved < bent.attributes.position.count);
});

test("every three days each captain calls once, and a day's captain and weather never change", () => {
  for (let round = 0; round < 40; round += 1) {
    const ids = [1, 2, 3].map((turn) => captainFor(round * 3 + turn).id).sort();
    assert.deepEqual(ids, ["cautious", "racer", "showoff"]);
  }
  const seen = new Set();
  for (let day = 1; day <= 60; day += 1) {
    assert.equal(forecastFor(day), forecastFor(day));
    assert.equal(jobFor(day).captain, captainFor(day));
    seen.add(forecastFor(day).id);
  }
  assert.equal(seen.size, FORECASTS.length, "every kind of weather turns up");
  assert.deepEqual([1, 2, 3].map((day) => forecastFor(day).wants), ["tough", "light", "even"]);
});

test("each kind of weather has one best blend, and it is a different blend each time", () => {
  const best = FORECASTS.map((forecast) => {
    const levels = BLENDS.map((blend) => suits(blend, forecast.wants));
    assert.equal(levels.filter((level) => level === 3).length, 1, forecast.id);
    assert.ok(levels.every((level) => level >= 1 && level <= 3));
    return BLENDS[levels.indexOf(3)].id;
  });
  assert.equal(new Set(best).size, 3);
});

test("pay: a better rescue pays more, the right metal earns the forecast bonus, and a pleased captain tips", () => {
  const [tough, even, light] = BLENDS;
  const order = (blend, paint = "one") => ({ blend, rig: { clue: { paint: "one" }, fitted: { paint } } });
  const swellQuill = jobFor(1);
  assert.equal(swellQuill.captain.id, "cautious");
  const right = payFor(swellQuill, order(tough), 1);
  const wrong = payFor(swellQuill, order(light), 1);
  assert.equal(right.total, PAY.base + PAY.quality + PAY.forecast[3] + PAY.tip[3]);
  assert.equal(wrong.total, PAY.base + PAY.quality);
  assert.ok(payFor(swellQuill, order(even), 1).total > wrong.total && payFor(swellQuill, order(even), 1).total < right.total);
  assert.ok(payFor(swellQuill, order(tough), 0.2).rescue < right.rescue);
  // The show-off only cares that the paint matches.
  const roe = jobFor(3);
  assert.equal(roe.captain.id, "showoff");
  assert.equal(payFor(roe, order(even, "one"), 0.5).tip.gold, PAY.tip[3]);
  assert.equal(payFor(roe, order(even, "two"), 0.5).tip.gold, 0);
  assert.equal(payFor(roe, { blend: even }, 0.5).tip.gold, 0);
  for (const level of [1, 2, 3]) {
    assert.ok(forecastLine(swellQuill, order(tough), level).includes("Heavy swell"));
    assert.ok(tipLine(swellQuill, level).startsWith("Quill"));
    assert.ok(tipLine(roe, level).startsWith("Roe"));
  }
});

test("upgrades: each turns on one switch, costs gold once, and cannot be bought twice or on credit", () => {
  assert.equal(new Set(UPGRADES.map((upgrade) => upgrade.option)).size, UPGRADES.length);
  let save = { ...freshSave(), gold: 100 };
  assert.equal(canBuy(save, "thermometer"), true);
  assert.equal(canBuy(save, "drill"), false);
  assert.equal(buy(save, "drill"), save);
  save = buy(save, "thermometer");
  assert.deepEqual([save.gold, save.owned], [20, ["thermometer"]]);
  assert.equal(buy(save, "thermometer"), save);
  assert.equal(canBuy(save, "no-such-thing"), false);
  const options = optionsFrom(save, { calm: true });
  assert.deepEqual([options.thermometer, options.calm, options.steady, options.heavy], [true, true, false, false]);
  assert.deepEqual(settle(save, 55), { v: 1, gold: 75, day: 2, owned: ["thermometer"] });
});

test("the save survives broken, missing and forbidden storage", () => {
  const box = new Map();
  const storage = { getItem: (key) => (box.has(key) ? box.get(key) : null), setItem: (key, value) => box.set(key, value), removeItem: (key) => box.delete(key) };
  assert.deepEqual(loadSave(storage), freshSave());
  assert.equal(storeSave(storage, { v: 1, gold: 120, day: 4, owned: ["clip", "gauge"] }), true);
  assert.deepEqual(loadSave(storage), { v: 1, gold: 120, day: 4, owned: ["clip", "gauge"] });
  box.set(SAVE_KEY, "{not json");
  assert.deepEqual(loadSave(storage), freshSave());
  box.set(SAVE_KEY, JSON.stringify({ gold: -5, day: "x", owned: ["clip", "cheat", 7], extra: true }));
  assert.deepEqual(loadSave(storage), { v: 1, gold: 0, day: 1, owned: ["clip"] });
  box.set(SAVE_KEY, JSON.stringify({ gold: 1e12, day: 2.9, owned: "clip" }));
  assert.deepEqual(loadSave(storage), { v: 1, gold: 999999, day: 2, owned: [] });
  assert.equal(wipeSave(storage), true);
  assert.deepEqual(loadSave(storage), freshSave());
  const broken = { getItem() { throw new Error("no"); }, setItem() { throw new Error("full"); }, removeItem() { throw new Error("no"); } };
  assert.deepEqual(loadSave(broken), freshSave());
  assert.equal(storeSave(broken, freshSave()), false);
  assert.equal(wipeSave(broken), false);
  assert.deepEqual(loadSave(null), freshSave());
  assert.equal(storeSave(null, freshSave()), false);
});

test("a heavy hammer and a drilled crew each widen one window and nothing else", () => {
  assert.ok(Math.abs(strikeWindow(0.5, HAMMER.heavy) - strikeWindow(0.5) * HAMMER.heavy) < 1e-9);
  const edge = strikeWindow(0.8) * 1.15;
  assert.equal(judgeStrike(edge, 0.8), "weak");
  assert.equal(judgeStrike(edge, 0.8, HAMMER.heavy), "good");
  assert.equal(judgeBoost(STORM.window * 1.3), "miss");
  assert.equal(judgeBoost(STORM.window * 1.3, STORM.drilled), "good");
});

test("every captain has a figure of their own, and every forecast has its weather", () => {
  const count = (geometry) => (geometry.index ? geometry.index.count : geometry.attributes.position.count) / 3;
  const shapes = new Set();
  for (const who of CAPTAINS) {
    const look = CAPTAIN_LOOK[who.id];
    assert.ok(look, who.id);
    const figure = weld(captain(who.id, look));
    // Drawn twice (body and outline hull) and again into the shadow map.
    assert.ok(count(figure) * 3 < 9000, `${who.id}: ${count(figure)} triangles`);
    figure.computeBoundingBox();
    assert.ok(Math.abs(figure.boundingBox.min.y) < 0.01, "feet on the floor");
    // Told apart by outline: no two are the same height and width.
    shapes.add(`${figure.boundingBox.max.y.toFixed(2)}x${(figure.boundingBox.max.x - figure.boundingBox.min.x).toFixed(2)}`);
  }
  assert.equal(shapes.size, CAPTAINS.length);
  for (const forecast of FORECASTS) assert.ok(WEATHER[forecast.id], forecast.id);
});

// A stand-in for the browser's audio, counting what gets made.
function fakeAudio() {
  const made = { voices: 0, resumed: 0, suspended: 0 };
  const param = () => ({ value: 0, setValueAtTime() {}, setTargetAtTime() {}, exponentialRampToValueAtTime() {} });
  const node = (extra = {}) => ({ connect() {}, disconnect() {}, start() {}, stop() {}, gain: param(), frequency: param(), Q: param(), threshold: param(), ratio: param(), ...extra });
  class Fake {
    constructor() { this.currentTime = 0; this.sampleRate = 8000; this.state = 'running'; this.destination = node(); }
    createGain() { return node(); }
    createDynamicsCompressor() { return node(); }
    createAnalyser() { return node({ fftSize: 0, getFloatTimeDomainData() {} }); }
    createBiquadFilter() { return node(); }
    createBuffer(channels, length) { const data = new Float32Array(length); return { getChannelData: () => data }; }
    createBufferSource() { made.voices += 1; return node(); }
    createOscillator() { made.voices += 1; return node(); }
    resume() { made.resumed += 1; this.state = 'running'; }
    suspend() { made.suspended += 1; this.state = 'suspended'; }
  }
  return { Fake, made };
}

const SOUND_OPTIONS = {
  verdict: TIERS.map((tier) => ({ tier: tier.id })),
  clang: ["perfect", "good", "weak", "miss"].flatMap((kind) => [{ kind, level: 0 }, { kind, level: 1 }]),
  boost: [{ grade: "perfect" }, { grade: "good" }, { grade: "miss" }],
  puff: [{ level: 0 }, { level: 1 }],
  thunder: [{ level: 1 }],
  bite: [{ level: 1 }],
  crackle: [{ level: 1 }],
};

test("every sound is a short list of sane parts, and none can clip on its own", () => {
  for (const [name, plan] of Object.entries(SOUNDS)) {
    for (const options of SOUND_OPTIONS[name] || [undefined]) {
      const parts = plan(options);
      assert.ok(parts.length >= 1 && parts.length <= 10, `${name}: ${parts.length} parts`);
      for (const part of parts) {
        assert.ok(part.kind === "tone" || part.kind === "noise", name);
        assert.ok(part.freq >= 40 && part.freq <= 12000, `${name}: ${part.freq} Hz`);
        assert.ok(part.gain > 0 && part.gain <= 0.5, `${name}: gain ${part.gain}`);
        assert.ok(part.at >= 0 && part.at < 1 && part.decay > 0 && part.decay < 3, name);
        if (part.kind === "noise") assert.ok(["lowpass", "highpass", "bandpass"].includes(part.filter), name);
      }
      assert.ok(loudest(parts) <= MIX.ceiling, `${name} ${JSON.stringify(options)}: ${loudest(parts).toFixed(2)}`);
    }
  }
  for (const scene of Object.values(SCENES)) for (const layer of Object.keys(scene)) assert.ok(LAYERS[layer], layer);
});

test("better work is heard: the verdict climbs and the hammer rings longer", () => {
  const top = (tier) => Math.max(...SOUNDS.verdict({ tier }).map((part) => part.freq));
  assert.ok(top("perfect") > top("fine") && top("fine") > top("fair") && top("fair") > top("rough"));
  const ring = (kind, level = 1) => Math.max(...SOUNDS.clang({ kind, level }).map((part) => part.decay));
  assert.ok(ring("perfect") > ring("good") && ring("good") > ring("weak") && ring("weak") > ring("miss"));
  // Cold metal is duller than hot.
  assert.ok(ring("good", 0.1) < ring("good", 1));
});

test("sound waits for a tap, remembers the mute, and never throws without audio or storage", () => {
  const kept = new Map();
  const storage = { getItem: (key) => (kept.has(key) ? kept.get(key) : null), setItem: (key, value) => kept.set(key, value) };
  const { Fake, made } = fakeAudio();
  const sound = createSound({ storage, make: Fake });
  assert.equal(sound.muted, false);
  // Before the first tap nothing is built, but the call is still counted.
  sound.play("clang", { kind: "good" });
  assert.equal(sound.ready, false);
  assert.equal(made.voices, 0);
  sound.wake();
  assert.equal(sound.ready, true);
  const layers = made.voices;
  assert.equal(layers, Object.keys(LAYERS).length);
  sound.play("clang", { kind: "good" });
  assert.equal(made.voices, layers + SOUNDS.clang({ kind: "good" }).length);
  assert.equal(sound.state().counts.clang, 2);
  // An unknown sound is ignored.
  sound.play("nothing");
  // Muted: remembered, and nothing more is made.
  sound.setMuted(true);
  assert.equal(kept.get(SOUND_KEY), "off");
  const quiet = made.voices;
  sound.play("verdict", { tier: "perfect" });
  assert.equal(made.voices, quiet);
  assert.equal(createSound({ storage, make: Fake }).muted, true);
  sound.setMuted(false);
  assert.equal(kept.get(SOUND_KEY), "on");
  sound.play("coin");
  assert.equal(made.voices, quiet + 2);
  // The background follows the place, and the furnace lifts the fire.
  sound.scene("forge");
  assert.ok(sound.state().levels.fire > 0 && sound.state().levels.rain === 0);
  const low = sound.state().levels.fire;
  sound.fire(1);
  assert.ok(sound.state().levels.fire > low);
  sound.scene("storm");
  assert.ok(sound.state().levels.rain > 0 && sound.state().levels.fire === 0);
  // A hidden page makes no sound.
  sound.setHidden(true);
  const hiddenAt = made.voices;
  sound.play("coin");
  assert.equal(made.voices, hiddenAt);

  // Storage that throws, and no audio at all.
  const broken = { getItem() { throw new Error("no"); }, setItem() { throw new Error("no"); } };
  const second = createSound({ storage: broken, make: Fake });
  assert.equal(second.muted, false);
  second.wake();
  second.setMuted(true);
  assert.equal(second.muted, true);
  const none = createSound({ storage: null, make: null });
  assert.equal(none.able, false);
  none.wake();
  none.play("clang");
  none.hold("pour", 1);
  none.scene("storm");
  none.frame(0.016);
  none.setMuted(true);
  assert.equal(none.state().running, "none");
});

test("filtered noise is turned back up by how much the filter took away", () => {
  // A deep rumble needs far more lift than a hiss.
  assert.ok(makeup("lowpass", 190) > 4 && makeup("lowpass", 190) <= 8);
  assert.ok(makeup("highpass", 5200) < 1);
  assert.ok(makeup("bandpass", 950, 0.9) > makeup("bandpass", 2600, 0.5));
  // Never unbounded, whatever is asked.
  assert.ok(makeup("lowpass", 1) <= 8 && makeup("bandpass", 30, 20) <= 8);
  for (const spec of Object.values(LAYERS)) assert.ok(spec.level * makeup(spec.filter, spec.freq, spec.q) < 1.2);
});
