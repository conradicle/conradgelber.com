# World governments (/governments/)

A Cesium globe of every country's government. Static HTML, CSS and ES
modules, no bundler, like `/aspen/`. Cesium 1.133 loads from cesium.com
through Aspen's loader (`aspen/viewer.js`) and Aspen's CSP
(`functions/governments/_middleware.js` re-exports it). No imagery and no
Cesium ion token: the globe is a plain ocean with Natural Earth shapes drawn
as one batched primitive, so a lens change is an attribute update.

## Files

- `index.html`, `governments.css`, `app.js` (page, tooltip, panel, lenses,
  search, compare, list), `globe.js` (Cesium scene), `panel.js` (country
  panel, power diagram, hemicycle, roster), `lenses.js` (palettes, legends),
  `topo.js` (a small TopoJSON reader).
- Shapes: `/flight-path/countries-50m.json` on desktop (shared with Flight
  path, cached as immutable) and `countries-110m.json` here on phones. Both are
  world-atlas 2.0.2 (Natural Earth, public domain). Countries too small to
  find, or missing from the shapes (Tuvalu), get a point marker at the capital.
- `data/` and `flags/` are generated. Never edit them by hand.

## The data and the nightly refresh

`scripts/governments/build.mjs` writes `data/index.json` (small: globe,
tooltips, lenses, search), `data/c/XX.json` (one per country, fetched on
click), `data/changes.json` (leader changes, newest first), `data/run.json`
(the last run's counts, kept values and changes) and `flags/XX.png`.

Sources, all fetched at build time; the browser never calls them:

- Wikidata SPARQL: heads of state and government (P35, P6, with start and end
  qualifiers), their parties (P102), offices (P1906, P1313) with term length
  (P2097) and appointer (P748), legislature (P194) and seats (P1342), member
  positions (P39 with P580/P582 and P2937 parliamentary term) for rosters,
  top court (P209), constitution (P92) and its date, capital (P36), flag
  (P41), official name (P1448), and future national elections (P585).
- IPU Parline API (`https://api.data.ipu.org/v1`): parliaments, chambers,
  elections (seats per party, expected next election) and political parties.
  CC BY-NC-SA 4.0, credited in the footer.
- Wikimedia Commons: flag thumbnails, downloaded only when a flag's file
  changes (`flags/manifest.json`).

Run it locally (Node 20+), about 10 to 20 minutes with rosters:

```bash
node scripts/governments/build.mjs              # everything
node scripts/governments/build.mjs --no-rosters --no-flags   # quicker
```

`.github/workflows/governments-data.yml` runs it at 04:17 UTC every night
and commits any change to `main`, which Pages deploys. Start a run by hand
from the repo's Actions tab ("Governments data", Run workflow).

Guardrails, in the script:

- Fewer than 190 countries with leader data: the run aborts, writes nothing,
  and the Action fails (GitHub emails the repo owner).
- A field that had a value and comes back empty keeps the old value and is
  flagged in `run.json` and on the country's panel ("kept from an earlier
  update").
- Party seats appear only when the latest election renewed the whole chamber
  and the parties add up to 90-100% of its seats. Otherwise the panel shows
  the total and says the breakdown is unavailable.
- A member roster appears only when Wikidata lists 90-100% of the official
  seats. Otherwise the panel links the parliament's own list.
- Every run logs leader changes to `changes.json` and the Action's output.

## Hand-kept files

All in `scripts/governments/`:

- `countries.mjs`: the country list with Wikidata items, Natural Earth names,
  system type (hand-kept: Wikidata's P122 is too mixed to classify from),
  the federal list, status lines for disputed places, short notes and the
  territories drawn as part of a country. Change a system type when a
  country's system changes; the leader-change log is the usual prompt.
- `diagrams.mjs`: power-diagram templates per system type, and the overrides
  for systems the templates get wrong (Iran, China, Switzerland, Bosnia and
  Herzegovina, UAE, San Marino, the Vatican, Afghanistan).
- `facts.mjs`: how top offices are chosen, terms and limits, checked against
  official sources (the date and URL are in each entry and on the page).
  Countries without an entry show Wikidata's term length and appointer, and
  say the rest is not in the data yet.

## Checks

`node --test test/governments.test.mjs`: unique codes, every system has a
template, the disputed places have status lines, Natural Earth names match
the shapes, diagrams are well formed, hemicycles place one dot per seat,
lenses use the palette and have legends, the CSP is replaced not added, and
the built data keeps the 90% rules.
