-- Chancellery's own D1 database (binding CHANCELLERY_DB in wrangler.jsonc).
-- Separate from the hub's database: student records never share it.

-- A class a teacher made. Students join with the code.
CREATE TABLE classes (
  code       TEXT    PRIMARY KEY,
  name       TEXT    NOT NULL,
  created_at INTEGER NOT NULL
);

-- Graded attempts only: one row per student per war in a class. Practice
-- runs are never stored. `state` is the engine's JSON state, including every
-- choice and its result; the summary columns are filled in when it ends.
CREATE TABLE attempts (
  id                TEXT    PRIMARY KEY,
  class_code        TEXT    NOT NULL REFERENCES classes (code),
  student_id        TEXT    NOT NULL,
  student_name      TEXT    NOT NULL,
  war               TEXT    NOT NULL,
  status            TEXT    NOT NULL CHECK (status IN ('playing', 'reflecting', 'done')),
  turn              INTEGER NOT NULL DEFAULT 0,
  state             TEXT    NOT NULL,
  objectives        TEXT,
  objectives_met    INTEGER,
  passed            INTEGER,
  reflection_prompt TEXT,
  reflection        TEXT,
  started_at        INTEGER NOT NULL,
  finished_at       INTEGER,
  UNIQUE (class_code, student_id, war)
);

-- Wrong teacher passwords, one row each, by a keyed hash of the client's
-- address (never stored in the clear). See functions/_lib/chancellery/server.js.
CREATE TABLE teacher_login_failures (
  id      INTEGER PRIMARY KEY,
  ip_hash TEXT    NOT NULL,
  at      INTEGER NOT NULL
);
CREATE INDEX teacher_login_failures_ip_at ON teacher_login_failures (ip_hash, at);
