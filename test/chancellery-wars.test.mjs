// Chancellery's three wars: every scenario file is well formed, the war list
// and maps are up to date, the grading is fair, and none of the answers
// reach the browser's code.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

import { WARS } from "../functions/_lib/chancellery/wars/index.js";
import { newState, play, objectives, validateScenario, turnView, OBJECTIVES_TO_PASS } from "../functions/_lib/chancellery/engine.js";
import { renderIndex, warFiles } from "../play-src/scripts/chancellery/build-wars.mjs";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const options = (turn) => (turn.type === "treaty" ? turn.articles.map((a) => a.options) : [turn.choices]);
const historical = (war) => war.turns.map((t) => (t.type === "treaty" ? t.articles.map((a) => a.options.findIndex((o) => o.historical)) : t.choices.findIndex((o) => o.historical)));

// A path written as the first words of each chosen label, so it survives
// the options being put in a different order.
function pathOf(war, labels) {
  return war.turns.map((t, i) => {
    const seat = (list, start) => {
      const at = list.findIndex((o) => o.label.startsWith(start));
      assert.notEqual(at, -1, `${war.id} turn ${i + 1}: no option starting "${start}"`);
      return at;
    };
    return t.type === "treaty" ? t.articles.map((a, k) => seat(a.options, labels[i][k])) : seat(t.choices, labels[i]);
  });
}

function met(war, path, roll) {
  let state = newState(war);
  for (const choice of path) state = play(war, state, choice, () => roll).state;
  return objectives(war, state).filter((o) => o.met).length;
}
const passes = (war, path, roll) => met(war, path, roll) >= OBJECTIVES_TO_PASS;

const byId = Object.fromEntries(WARS.map((w) => [w.id, w]));

// What a student who knows the history would do differently.
const INFORMED = {
  "world-war-one": [
    "Back a limited strike", "Send the army east", "Ration food at once", "Rein in the U-boats",
    "Feed the cities first", "Refuse, and accept Wilson", "Offer peace without annexations",
    ["Leave Belgium and France, and return", "Withdraw from all Russian land", "The Kaiser goes"],
  ],
  napoleonic: [
    "Decree the levée", "March to the Danube", "Close the continent", "Ally with Russia and break Prussia",
    "Recognize Ferdinand", "March on Moscow", "Play for time",
    ["The frontiers of 1792", "Restore the Bourbons", "No indemnity"],
  ],
};

test("there are three wars, each one a valid scenario", () => {
  assert.deepEqual(WARS.map((w) => w.id), ["franco-prussian", "world-war-one", "napoleonic"]);
  for (const war of WARS) assert.deepEqual(validateScenario(war), [], war.id);
});

test("the generated war list matches the scenario files", () => {
  assert.equal(read("functions/_lib/chancellery/wars/index.js"), renderIndex(), "run npm run chancellery:data in play-src");
  assert.equal(warFiles().length, WARS.length);
});

test("every war has a map with each country and place its turns point at", () => {
  for (const war of WARS) {
    const file = `chancellery/maps/${war.id}.json`;
    assert.ok(existsSync(new URL("../" + file, import.meta.url)), file + " is missing: run npm run chancellery:data in play-src");
    const map = JSON.parse(read(file));
    const regions = new Set(map.regions.map((r) => r.id));
    assert.ok(regions.has(war.map.player), war.id + " player");
    for (const id of Object.keys(war.map.tones)) assert.ok(regions.has(id), `${war.id}: ${id}`);
    for (const turn of war.turns) {
      for (const id of turn.map.focus) assert.ok(regions.has(id), `${war.id} "${turn.title}": region ${id}`);
      for (const id of turn.map.pins) assert.ok(map.pins[id], `${war.id} "${turn.title}": pin ${id}`);
    }
    assert.deepEqual(Object.keys(map.pins).sort(), Object.keys(war.map.pins).sort(), war.id + " pins are stale");
  }
});

test("the historical choice does not always sit under the same seal", () => {
  for (const war of WARS) {
    const seats = historical(war).flat();
    const counts = [0, 1, 2].map((s) => seats.filter((x) => x === s).length);
    assert.ok(Math.max(...counts) <= 5 && Math.min(...counts) >= 2, `${war.id}: seats ${counts}`);
  }
});

test("every turn has three distinct choices and a line of history", () => {
  for (const war of WARS) {
    for (const turn of war.turns) {
      for (const list of options(turn)) {
        assert.equal(new Set(list.map((o) => o.label)).size, 3, `${war.id} "${turn.title}"`);
        for (const o of list) assert.ok(o.label && o.text && o.result, `${war.id} "${turn.title}": ${o.label}`);
      }
      const sentences = turn.history.split(/(?<=[.!?])\s+/).length;
      assert.ok(sentences >= 1 && sentences <= 4 && turn.history.length <= 520, `${war.id} "${turn.title}": history runs long`);
      assert.ok(turn.dispatch.split(/\s+/).length <= 120, `${war.id} "${turn.title}": dispatch runs long`);
    }
  }
});

test("Franco-Prussian War: doing what Bismarck did passes, whatever the dice say", () => {
  const war = byId["franco-prussian"];
  for (const roll of [-10, -5, 0, 5, 10]) assert.equal(met(war, historical(war), roll), 4, "roll " + roll);
});

test("the Great War and the Napoleonic Wars: repeating the losing side's choices is not enough", () => {
  for (const id of ["world-war-one", "napoleonic"]) {
    for (const roll of [-10, -5, 0, 5, 10]) assert.ok(!passes(byId[id], historical(byId[id]), roll), `${id} roll ${roll}`);
  }
});

test("a student who knows what went wrong passes those two wars, whatever the dice say", () => {
  for (const [id, labels] of Object.entries(INFORMED)) {
    const path = pathOf(byId[id], labels);
    for (const roll of [-10, -5, 0, 5, 10]) assert.ok(passes(byId[id], path, roll), `${id} roll ${roll}: ${met(byId[id], path, roll)} objectives`);
  }
});

test("careless play is NOT YET in every war", () => {
  for (const war of WARS) {
    const hist = historical(war);
    // Never the historical option, and the first of the other two each time.
    const careless = war.turns.map((t, i) => (t.type === "treaty" ? hist[i].map((h) => (h === 0 ? 1 : 0)) : hist[i] === 0 ? 1 : 0));
    const last = war.turns.map((t, i) => (t.type === "treaty" ? hist[i].map((h) => (h === 2 ? 1 : 2)) : hist[i] === 2 ? 1 : 2));
    const fails = [careless, last].filter((p) => !passes(war, p, 0)).length;
    assert.ok(fails >= 1, war.id);
  }
});

test("what the browser is sent for a turn holds no answers", () => {
  for (const war of WARS) {
    let state = newState(war);
    const hist = historical(war);
    for (let i = 0; i < war.turns.length; i++) {
      const text = JSON.stringify(turnView(war, state));
      for (const word of ["historical", "effects", "flags", "vars", "history", "check", "target"]) assert.ok(!text.includes(`"${word}"`), `${war.id} turn ${i + 1} leaks ${word}`);
      state = play(war, state, hist[i], () => 0).state;
    }
  }
});

test("the browser's own code holds no scenario text", () => {
  for (const file of ["chancellery/chancellery.js", "chancellery/teacher/teacher.js", "chancellery/index.html"]) {
    const code = read(file);
    for (const war of WARS) {
      for (const o of war.objectives) assert.ok(!code.includes(o.title), `${file} holds an objective of ${war.id}`);
      for (const turn of war.turns) {
        assert.ok(!code.includes(turn.history.slice(0, 40)), `${file} holds history from ${war.id}`);
        for (const list of options(turn)) for (const o of list) assert.ok(!code.includes(o.label), `${file} holds a choice from ${war.id}`);
      }
    }
  }
});

test("the game text has no long dashes", () => {
  for (const file of ["chancellery/index.html", "chancellery/teacher/index.html", "play-src/src/chancellery/main.js", "play-src/src/chancellery/teacher.js", ...warFiles().map((f) => "functions/_lib/chancellery/wars/" + f)]) {
    assert.doesNotMatch(read(file), /[–—]/, file);
  }
});
