-- The homelab map's readings (functions/_lib/map-stats.js).

-- The latest reading from each box. One row per box, so when one stops
-- answering only its own row grows old.
CREATE TABLE map_stats (
  box  TEXT    PRIMARY KEY,
  body TEXT    NOT NULL,
  at   INTEGER NOT NULL
);

-- About a day of the counters that only ever go up, one row per five
-- minutes, so "last hour" and "last 24 hours" can be worked out.
CREATE TABLE map_counters (
  slot     INTEGER PRIMARY KEY,
  at       INTEGER NOT NULL,
  internet INTEGER,
  home     INTEGER
);
