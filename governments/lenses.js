// Lenses recolor the globe. Categories use the Okabe-Ito palette, which stays
// distinguishable with the common kinds of colour blindness; numbers use one
// hue, light to dark. No lens relies on red against green, and every lens has
// a text legend.

export const OKABE_ITO = {
  orange: '#E69F00', sky: '#56B4E9', green: '#009E73', yellow: '#F0E442',
  blue: '#0072B2', vermillion: '#D55E00', purple: '#CC79A7', grey: '#A8A8A8', white: '#F2F2F2',
};
export const NO_DATA = '#3a4a5e';

export const SYSTEMS = {
  presidential: {label: 'Presidential republic', color: OKABE_ITO.orange},
  semi: {label: 'Semi-presidential republic', color: OKABE_ITO.yellow},
  parl: {label: 'Parliamentary republic', color: OKABE_ITO.sky},
  cmon: {label: 'Constitutional monarchy', color: OKABE_ITO.blue},
  amon: {label: 'Absolute monarchy', color: OKABE_ITO.purple},
  oneparty: {label: 'One-party state', color: OKABE_ITO.vermillion},
  military: {label: 'Military government', color: OKABE_ITO.grey},
  directorial: {label: 'Directorial republic', color: OKABE_ITO.white},
  theocratic: {label: 'Theocratic state', color: OKABE_ITO.green},
};

// One hue (blue), light to dark, for years the current leader has held office.
const YEARS_RAMP = ['#d6e8f5', '#9fc8e6', '#5aa0d0', '#2a72ad', '#0d4479'];
const YEAR_BINS = [[0, 1, 'Under 1 year'], [1, 5, '1 to 4 years'], [5, 10, '5 to 9 years'], [10, 20, '10 to 19 years'], [20, Infinity, '20 years or more']];

export function yearsInOffice(since, now = Date.now()) {
  if (!since) return null;
  const t = Date.parse(since);
  return Number.isFinite(t) ? (now - t) / (365.25 * 864e5) : null;
}

export function daysUntil(date, now = Date.now()) {
  const t = Date.parse(date + 'T00:00:00Z');
  return Number.isFinite(t) ? Math.ceil((t - now) / 864e5) : null;
}

export const LENSES = [
  {
    id: 'system', label: 'System of government',
    color: c => SYSTEMS[c.s]?.color || NO_DATA,
    legend: () => Object.values(SYSTEMS).map(s => ({color: s.color, label: s.label})),
  },
  {
    id: 'federal', label: 'Federal or unitary',
    color: c => (c.f ? OKABE_ITO.orange : OKABE_ITO.blue),
    legend: () => [{color: OKABE_ITO.orange, label: 'Federal'}, {color: OKABE_ITO.blue, label: 'Unitary'}],
  },
  {
    id: 'chambers', label: 'One chamber or two',
    color: c => (c.ch === 1 ? OKABE_ITO.sky : c.ch >= 2 ? OKABE_ITO.vermillion : NO_DATA),
    legend: () => [{color: OKABE_ITO.sky, label: 'One chamber'}, {color: OKABE_ITO.vermillion, label: 'Two chambers'}, {color: NO_DATA, label: 'No legislature in the data'}],
  },
  {
    id: 'years', label: 'Years the leader has been in office',
    color: c => {
      const y = yearsInOffice(c.ls);
      if (y == null) return NO_DATA;
      return YEARS_RAMP[YEAR_BINS.findIndex(([a, b]) => y >= a && y < b)];
    },
    legend: () => [...YEAR_BINS.map(([, , label], i) => ({color: YEARS_RAMP[i], label})), {color: NO_DATA, label: 'Start date not in the data'}],
  },
  {
    id: 'elections', label: 'Elections in the next 12 months',
    color: c => {
      const d = c.e ? daysUntil(c.e.d) : null;
      if (d == null || d > 366 || d < 0) return NO_DATA;
      return c.e.k === 's' ? OKABE_ITO.yellow : OKABE_ITO.sky;
    },
    legend: () => [{color: OKABE_ITO.yellow, label: 'Date scheduled'}, {color: OKABE_ITO.sky, label: 'Due within 12 months, date not set'}, {color: NO_DATA, label: 'None in the next 12 months'}],
  },
];
