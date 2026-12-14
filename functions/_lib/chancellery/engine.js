// The Chancellery engine. One pure module that plays any war described by a
// JSON file in ./wars/. It runs only on the server (functions/ is never
// served), so meter effects, dice checks, objectives and the history notes
// stay out of the browser until the server chooses to send them.
//
// A scenario is data; this file holds no history. See wars/README in the
// comments of validateScenario() for the shape.

export const METERS = ["army", "treasury", "homeFront", "diplomacy"];
export const METER_NAMES = { army: "Army", treasury: "Treasury", homeFront: "Home Front", diplomacy: "Diplomacy" };
export const TURNS = 8;
export const OBJECTIVES_TO_PASS = 3;
export const REFLECTION_MIN_WORDS = 40;
export const ROLL_MAX = 10; // a check adds a whole number from -10 to +10

const clamp = (n) => Math.max(0, Math.min(100, Math.round(n)));
const ROMAN = ["I", "II", "III"];

export function newState(scenario) {
  return {
    v: 1,
    war: scenario.id,
    turn: 0,
    meters: { ...scenario.meters },
    flags: { ...(scenario.flags || {}) },
    vars: {},
    log: [],
  };
}

// Conditions: {flag}, {flag, is:false}, {meter, min, max}, {var, min, max},
// {all:[...]}, {any:[...]}, {not: cond}. No condition means true.
export function test(cond, state) {
  if (cond == null) return true;
  if (cond.all) return cond.all.every((c) => test(c, state));
  if (cond.any) return cond.any.some((c) => test(c, state));
  if (cond.not) return !test(cond.not, state);
  if (cond.flag) return Boolean(state.flags[cond.flag]) === (cond.is === undefined ? true : cond.is);
  const value = cond.meter ? state.meters[cond.meter] : cond.var ? state.vars[cond.var] || 0 : null;
  if (value === null) throw new Error("bad condition " + JSON.stringify(cond));
  if (cond.min !== undefined && value < cond.min) return false;
  if (cond.max !== undefined && value > cond.max) return false;
  return true;
}

function apply(part, state) {
  if (!part) return;
  for (const [k, v] of Object.entries(part.effects || {})) state.meters[k] = clamp(state.meters[k] + v);
  for (const [k, v] of Object.entries(part.flags || {})) state.flags[k] = v;
  for (const [k, v] of Object.entries(part.vars || {})) state.vars[k] = (state.vars[k] || 0) + v;
}

export function isOver(scenario, state) {
  return state.turn >= scenario.turns.length;
}

function publicOption(o, i) {
  return { seal: ROMAN[i], label: o.label, text: o.text };
}

// What the browser may see of the turn about to be played: the dispatch and
// the labels on the seals. Never effects, flags, checks or history.
export function turnView(scenario, state) {
  const turn = scenario.turns[state.turn];
  const paragraphs = [turn.dispatch];
  for (const note of turn.notes || []) if (test(note.if, state)) paragraphs.push(note.text);
  const view = {
    number: state.turn + 1,
    of: scenario.turns.length,
    date: turn.date,
    place: turn.place,
    title: turn.title,
    dispatch: paragraphs,
    map: turn.map || {},
    type: turn.type === "treaty" ? "treaty" : "choice",
  };
  if (view.type === "treaty") {
    view.articles = turn.articles.map((a) => ({ title: a.title, options: a.options.map(publicOption) }));
  } else {
    view.choices = turn.choices.map(publicOption);
  }
  return view;
}

function validChoice(turn, choice) {
  const ok = (n) => Number.isInteger(n) && n >= 0 && n < 3;
  if (turn.type === "treaty") return Array.isArray(choice) && choice.length === turn.articles.length && choice.every(ok);
  return ok(choice);
}

function runEvents(events, state, roll, out) {
  for (const ev of events || []) {
    if (!test(ev.if, state)) continue;
    if (!ev.check) {
      apply(ev, state);
      out.push({ name: ev.name, text: ev.text });
      continue;
    }
    const c = ev.check;
    let base = c.base || 0;
    for (const [m, w] of Object.entries(c.weights || {})) base += state.meters[m] * w;
    for (const [v, w] of Object.entries(c.vars || {})) base += (state.vars[v] || 0) * w;
    for (const b of c.bonus || []) if (test(b.if, state)) base += b.add;
    const rolled = roll();
    const score = Math.round(base) + rolled;
    const success = score >= c.target;
    const branch = success ? ev.success : ev.failure;
    apply(branch, state);
    out.push({ name: ev.name, text: branch.text, roll: rolled, score, target: c.target, success });
  }
}

// Plays one turn. `choice` is 0 to 2, or for the peace conference one pick
// per article. `roll` returns a whole number from -ROLL_MAX to ROLL_MAX.
// Returns a new state and what the player is told happened.
export function play(scenario, state, choice, roll) {
  if (isOver(scenario, state)) throw new Error("the war is over");
  const turn = scenario.turns[state.turn];
  if (!validChoice(turn, choice)) throw new Error("bad choice");

  const next = structuredClone(state);
  const before = { ...next.meters };
  const picked = turn.type === "treaty" ? turn.articles.map((a, i) => a.options[choice[i]]) : [turn.choices[choice]];
  const texts = [];
  const events = [];
  for (const option of picked) {
    apply(option, next);
    if (option.result) texts.push(option.result);
    runEvents(option.events, next, roll, events);
  }
  runEvents(turn.events, next, roll, events);
  runEvents((scenario.standing || []).filter((s) => state.turn + 1 >= (s.from || 1) && state.turn + 1 <= (s.to || TURNS)), next, roll, events);

  const deltas = {};
  for (const m of METERS) deltas[m] = next.meters[m] - before[m];
  const entry = {
    turn: state.turn + 1,
    choice,
    label: picked.map((o) => o.label).join("; "),
    historical: picked.every((o) => Boolean(o.historical)),
    text: texts,
    events,
    deltas,
    meters: { ...next.meters },
  };
  next.log.push(entry);
  next.turn += 1;
  return { state: next, result: entry };
}

function historicalLabel(turn) {
  if (turn.type === "treaty") return turn.articles.map((a) => a.options.find((o) => o.historical).label).join("; ");
  return turn.choices.find((o) => o.historical).label;
}

// The end screen: each turn's choice beside what really happened.
export function comparison(scenario, state) {
  return state.log.map((entry, i) => {
    const turn = scenario.turns[i];
    return {
      turn: entry.turn,
      date: turn.date,
      title: turn.title,
      chose: entry.label,
      really: historicalLabel(turn),
      matched: entry.historical,
      history: turn.history,
    };
  });
}

export function objectives(scenario, state) {
  return scenario.objectives.map((o) => ({ id: o.id, title: o.title, met: test(o.met, state), note: o.note }));
}

// Quotes one of the player's own choices back: the first turn that left the
// historical path, or a turn picked by `pick` (0 <= pick() < 1) if none did.
export function reflectionPrompt(scenario, state, pick = Math.random) {
  const off = state.log.find((e) => !e.historical);
  const entry = off || state.log[Math.floor(pick() * state.log.length)];
  const turn = scenario.turns[entry.turn - 1];
  return {
    turn: entry.turn,
    text: `On turn ${entry.turn} (${turn.date}) you chose: "${entry.label}." Explain why that did or did not match what really happened, and what it led to.`,
  };
}

export function countWords(text) {
  return String(text || "").split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

export function verdict(scenario, state, reflection) {
  const list = objectives(scenario, state);
  const met = list.filter((o) => o.met).length;
  const finished = isOver(scenario, state);
  const words = countWords(reflection);
  return {
    finished,
    objectives: list,
    met,
    words,
    passed: finished && met >= OBJECTIVES_TO_PASS && words >= REFLECTION_MIN_WORDS,
  };
}

// What the war picker and briefing may show before the first turn.
export function publicInfo(scenario) {
  return {
    id: scenario.id,
    title: scenario.title,
    years: scenario.years,
    role: scenario.role,
    power: scenario.power,
    blurb: scenario.blurb,
    briefing: scenario.briefing,
    map: scenario.map,
  };
}

// Checks a scenario file's shape. Returns a list of problems; empty is good.
// test/chancellery-wars.test.mjs runs it over every file in wars/.
export function validateScenario(s) {
  const errors = [];
  const need = (ok, msg) => { if (!ok) errors.push(msg); };
  const str = (v) => typeof v === "string" && v.trim().length > 0;
  for (const k of ["id", "title", "years", "role", "power", "blurb", "briefing"]) need(str(s[k]), `missing ${k}`);
  need(s.map && str(s.map.base) && str(s.map.player), "map needs base and player");
  need(s.meters && METERS.every((m) => Number.isInteger(s.meters[m]) && s.meters[m] >= 0 && s.meters[m] <= 100), "meters must be whole numbers 0 to 100");
  need(Array.isArray(s.turns) && s.turns.length === TURNS, `needs exactly ${TURNS} turns`);
  need(Array.isArray(s.objectives) && s.objectives.length === 4, "needs exactly 4 objectives");

  const checkPart = (part, where) => {
    for (const k of Object.keys(part.effects || {})) need(METERS.includes(k), `${where}: unknown meter ${k}`);
  };
  const checkEvents = (events, where) => {
    for (const ev of events || []) {
      need(str(ev.name), `${where}: event needs a name`);
      if (ev.check) {
        need(Number.isFinite(ev.check.target), `${where}: ${ev.name} needs a target`);
        for (const side of ["success", "failure"]) {
          need(ev[side] && str(ev[side].text), `${where}: ${ev.name} needs ${side} text`);
          if (ev[side]) checkPart(ev[side], where);
        }
      } else {
        need(str(ev.text), `${where}: ${ev.name} needs text`);
        checkPart(ev, where);
      }
    }
  };
  const checkOptions = (options, where) => {
    need(Array.isArray(options) && options.length === 3, `${where}: needs exactly 3 options`);
    for (const o of options || []) {
      need(str(o.label) && str(o.text) && str(o.result), `${where}: option needs label, text and result`);
      checkPart(o, where);
      checkEvents(o.events, where);
    }
    need((options || []).filter((o) => o.historical).length === 1, `${where}: exactly one option is historical`);
  };

  (s.turns || []).forEach((t, i) => {
    const where = `turn ${i + 1}`;
    for (const k of ["date", "place", "title", "dispatch", "history"]) need(str(t[k]), `${where}: missing ${k}`);
    if (t.type === "treaty") {
      need(Array.isArray(t.articles) && t.articles.length === 3, `${where}: a treaty has 3 articles`);
      (t.articles || []).forEach((a, j) => { need(str(a.title), `${where}: article needs a title`); checkOptions(a.options, `${where} article ${j + 1}`); });
    } else {
      checkOptions(t.choices, where);
    }
    checkEvents(t.events, where);
  });
  need(s.turns && s.turns[TURNS - 1] && s.turns[TURNS - 1].type === "treaty", "the last turn is the peace conference");
  checkEvents(s.standing, "standing");
  for (const o of s.objectives || []) need(str(o.id) && str(o.title) && str(o.note) && o.met, "objective needs id, title, note and met");
  if (/[—–]/.test(JSON.stringify(s))) errors.push("no em or en dashes in game text");
  return errors;
}
