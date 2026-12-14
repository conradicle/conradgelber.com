// What the teacher dashboard shows: a class's table, one attempt turn by
// turn, and the CSV export.

import { WAR_BY_ID } from "./wars/index.js";
import { METERS, METER_NAMES } from "./engine.js";

const STATUS = (row) => (row.status === "done" ? (row.passed ? "PASS" : "NOT YET") : "IN PROGRESS");

export async function classRows(env, code) {
  const rows = await env.CHANCELLERY_DB
    .prepare(
      `SELECT id, student_name, student_id, war, status, turn, passed, objectives, objectives_met, reflection, started_at, finished_at
       FROM attempts WHERE class_code = ? ORDER BY student_name COLLATE NOCASE, student_id, started_at`
    )
    .bind(code)
    .all();
  return rows.results.map((r) => ({
    id: r.id,
    name: r.student_name,
    studentId: r.student_id,
    war: WAR_BY_ID[r.war]?.title || r.war,
    result: STATUS(r),
    turn: r.turn,
    objectivesMet: r.status === "done" ? r.objectives_met : null,
    objectives: r.objectives ? JSON.parse(r.objectives) : null,
    date: r.finished_at || r.started_at,
    reflection: r.reflection || "",
  }));
}

export function attemptDetail(scenario, { row, run }) {
  return {
    id: row.id,
    name: row.student_name,
    studentId: row.student_id,
    war: scenario.title,
    result: STATUS(row),
    objectives: row.objectives ? JSON.parse(row.objectives) : null,
    started: row.started_at,
    finished: row.finished_at,
    prompt: row.reflection_prompt,
    reflection: row.reflection || "",
    meterNames: METERS.map((m) => METER_NAMES[m]),
    turns: run.state.log.map((entry, i) => ({
      turn: entry.turn,
      date: scenario.turns[i].date,
      title: scenario.turns[i].title,
      chose: entry.label,
      matchedHistory: entry.historical,
      events: entry.events.map((e) => ({ name: e.name, text: e.text, roll: e.roll, success: e.success })),
      meters: METERS.map((m) => entry.meters[m]),
    })),
  };
}

// Dates in the school's time zone, so the CSV reads the same as the wall clock.
const stamp = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false,
});
export const formatDate = (ms) => stamp.format(new Date(ms)).replace(",", "");

// Quotes every cell, and puts an apostrophe before one that a spreadsheet
// would run as a formula.
function cell(value) {
  let s = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
}

export function toCsv(cls, rows) {
  const head = ["Class", "Class code", "Name", "Student ID", "War", "Result", "Objectives met", "Objectives", "Date (Eastern)", "Reflection"];
  const lines = rows.map((r) => [
    cls.name,
    cls.code,
    r.name,
    r.studentId,
    r.war,
    r.result,
    r.objectivesMet == null ? "" : `${r.objectivesMet} of 4`,
    r.objectives ? r.objectives.map((o) => `${o.met ? "Met" : "Not met"}: ${o.title}`).join(" | ") : "",
    formatDate(r.date),
    r.reflection,
  ]);
  return "﻿" + [head, ...lines].map((l) => l.map(cell).join(",")).join("\r\n") + "\r\n";
}
