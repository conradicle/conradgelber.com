// Power diagrams for /governments/: who elects or appoints whom, and who can
// remove whom. Simplified on purpose, and labelled so on the page.
//
// A diagram is {nodes, edges}. Nodes sit in rows (0 at the top). Edge kinds:
//   elects, appoints, nominates, confirms, inherits, installs, vets,
//   removes (can remove), dissolves (can dissolve), rotates
// The page draws the nodes and edges and also lists every edge as a sentence,
// so the diagram is never the only way to read it.
//
// TEMPLATES build one from a country's own offices. OVERRIDES replace the
// template for systems it gets wrong; they are written by hand.

const shortTitle = (office, fallback) => {
  if (!office) return fallback;
  const t = office.replace(/\s+of\s+(the\s+)?.*$/i, '').trim();
  return t.length >= 3 ? t[0].toUpperCase() + t.slice(1) : office;
};

function legislatureNode(ctx, row = 1) {
  const label = ctx.legislature || 'Legislature';
  return {id: 'leg', label, sub: ctx.chambers > 1 ? `${ctx.chambers} chambers` : null, row};
}

// How the head of state is chosen, from the curated facts when present.
// Returns 'voters', 'legislature', 'college' or null (unknown).
function hosRoute(ctx) {
  const t = (ctx.hosChosen || '').toLowerCase();
  if (!t) return null;
  if (/electoral college|federal convention|electoral body/.test(t)) return 'college';
  if (/popular|direct|voters|national vote/.test(t)) return 'voters';
  if (/parliament|assembly|congress|legislat|diet|house|council/.test(t)) return 'legislature';
  return null;
}

export const TEMPLATES = {
  presidential(ctx) {
    const pres = shortTitle(ctx.hosOffice, 'President');
    const nodes = [
      {id: 'voters', label: 'Voters', row: 0},
      {id: 'hos', label: pres, sub: 'head of state and government', row: 1},
      legislatureNode(ctx),
      {id: 'cab', label: 'Cabinet', row: 2},
    ];
    const edges = [
      {from: 'voters', to: 'hos', kind: 'elects'},
      {from: 'voters', to: 'leg', kind: 'elects'},
      {from: 'hos', to: 'cab', kind: 'appoints'},
      {from: 'leg', to: 'hos', kind: 'removes', note: 'by impeachment'},
    ];
    if (!ctx.sameHead && ctx.hogOffice) {
      nodes.push({id: 'hog', label: shortTitle(ctx.hogOffice, 'Prime Minister'), row: 2});
      edges.push({from: 'hos', to: 'hog', kind: 'appoints'});
    }
    if (ctx.court) {
      nodes.push({id: 'court', label: ctx.court, row: 2});
      edges.push({from: 'hos', to: 'court', kind: 'nominates'});
    }
    return {nodes, edges};
  },

  semi(ctx) {
    return {
      nodes: [
        {id: 'voters', label: 'Voters', row: 0},
        {id: 'hos', label: shortTitle(ctx.hosOffice, 'President'), sub: 'head of state', row: 1},
        legislatureNode(ctx),
        {id: 'hog', label: shortTitle(ctx.hogOffice, 'Prime Minister'), sub: 'head of government', row: 2},
      ],
      edges: [
        {from: 'voters', to: 'hos', kind: 'elects'},
        {from: 'voters', to: 'leg', kind: 'elects'},
        {from: 'hos', to: 'hog', kind: 'appoints'},
        {from: 'leg', to: 'hog', kind: 'removes', note: 'by a vote of no confidence'},
        {from: 'hos', to: 'leg', kind: 'dissolves'},
      ],
    };
  },

  parl(ctx) {
    if (ctx.sameHead) {
      return {
        nodes: [
          {id: 'voters', label: 'Voters', row: 0},
          legislatureNode(ctx),
          {id: 'hos', label: shortTitle(ctx.hosOffice, 'President'), sub: 'head of state and government', row: 2},
        ],
        edges: [
          {from: 'voters', to: 'leg', kind: 'elects'},
          {from: 'leg', to: 'hos', kind: 'elects'},
          {from: 'leg', to: 'hos', kind: 'removes', note: 'by a vote of no confidence'},
        ],
      };
    }
    const nodes = [
      {id: 'voters', label: 'Voters', row: 0},
      legislatureNode(ctx),
      {id: 'hos', label: shortTitle(ctx.hosOffice, 'President'), sub: 'head of state', row: 1},
      {id: 'hog', label: shortTitle(ctx.hogOffice, 'Prime Minister'), sub: 'head of government', row: 2},
    ];
    const edges = [
      {from: 'voters', to: 'leg', kind: 'elects'},
      {from: 'leg', to: 'hog', kind: 'confirms', note: 'by electing or backing them'},
      {from: 'hos', to: 'hog', kind: 'appoints', note: 'formally'},
      {from: 'leg', to: 'hog', kind: 'removes', note: 'by a vote of no confidence'},
    ];
    const route = hosRoute(ctx);
    if (route === 'voters') edges.push({from: 'voters', to: 'hos', kind: 'elects'});
    else if (route === 'legislature') edges.push({from: 'leg', to: 'hos', kind: 'elects'});
    else if (route === 'college') {
      nodes.push({id: 'college', label: 'Electoral college', row: 0});
      edges.push({from: 'college', to: 'hos', kind: 'elects'});
    }
    return {nodes, edges, gaps: route ? [] : ['How the head of state is chosen is not in the data yet.']};
  },

  cmon(ctx) {
    const realm = ctx.realm; // a Commonwealth realm other than the UK
    const nodes = [
      {id: 'heir', label: 'Royal succession', row: 0},
      {id: 'voters', label: 'Voters', row: 0},
      {id: 'hos', label: realm ? 'Monarch' : shortTitle(ctx.hosOffice, 'Monarch'), sub: 'head of state', row: 1},
      legislatureNode(ctx),
      {id: 'hog', label: shortTitle(ctx.hogOffice, 'Prime Minister'), sub: 'head of government', row: 2},
    ];
    const edges = [
      {from: 'heir', to: 'hos', kind: 'inherits'},
      {from: 'voters', to: 'leg', kind: 'elects'},
      {from: realm ? 'gg' : 'hos', to: 'hog', kind: 'appoints', note: 'formally'},
      {from: 'leg', to: 'hog', kind: 'removes', note: 'by a vote of no confidence'},
    ];
    if (realm) {
      nodes.push({id: 'gg', label: 'Governor-General', sub: 'represents the monarch', row: 2});
      edges.push({from: 'hos', to: 'gg', kind: 'appoints', note: 'on the prime minister’s advice'});
    }
    return {nodes, edges};
  },

  amon(ctx) {
    const nodes = [
      {id: 'heir', label: 'Royal family', row: 0},
      {id: 'hos', label: shortTitle(ctx.hosOffice, 'Monarch'), sub: 'head of state', row: 1},
      {id: 'cab', label: 'Council of ministers', row: 2},
      {id: 'council', label: ctx.legislature || 'Consultative council', row: 2},
    ];
    const edges = [
      {from: 'heir', to: 'hos', kind: 'inherits'},
      {from: 'hos', to: 'cab', kind: 'appoints'},
      {from: 'hos', to: 'cab', kind: 'removes'},
      {from: 'hos', to: 'council', kind: 'appoints', note: 'all or some members'},
    ];
    if (!ctx.sameHead && ctx.hogOffice) {
      nodes.push({id: 'hog', label: shortTitle(ctx.hogOffice, 'Prime Minister'), sub: 'head of government', row: 1});
      edges.push({from: 'hos', to: 'hog', kind: 'appoints'});
      edges.push({from: 'hog', to: 'cab', kind: 'nominates'});
    }
    return {nodes, edges};
  },

  oneparty(ctx) {
    return {
      nodes: [
        {id: 'party', label: ctx.party || 'Ruling party', sub: 'the only legal or leading party', row: 0},
        {id: 'leader', label: 'Party leader', row: 1},
        legislatureNode(ctx),
        {id: 'hos', label: shortTitle(ctx.hosOffice, 'President'), sub: 'head of state', row: 2},
        {id: 'hog', label: shortTitle(ctx.hogOffice, 'Premier'), sub: 'head of government', row: 2},
      ],
      edges: [
        {from: 'party', to: 'leader', kind: 'elects'},
        {from: 'party', to: 'leg', kind: 'vets', note: 'candidates'},
        {from: 'leg', to: 'hos', kind: 'elects', note: 'formally'},
        {from: 'leg', to: 'hog', kind: 'confirms'},
      ],
    };
  },

  military(ctx) {
    const nodes = [
      {id: 'army', label: 'Armed forces', row: 0},
      {id: 'hos', label: shortTitle(ctx.hosOffice, 'Transitional president'), sub: 'military leader', row: 1},
      {id: 'leg', label: ctx.legislature || 'Transitional council', sub: 'appointed', row: 2},
    ];
    const edges = [
      {from: 'army', to: 'hos', kind: 'installs'},
      {from: 'hos', to: 'leg', kind: 'appoints'},
    ];
    if (!ctx.sameHead && ctx.hogOffice) {
      nodes.push({id: 'hog', label: shortTitle(ctx.hogOffice, 'Prime Minister'), sub: 'head of government', row: 2});
      edges.push({from: 'hos', to: 'hog', kind: 'appoints'});
      edges.push({from: 'hos', to: 'hog', kind: 'removes'});
    }
    return {nodes, edges};
  },

  directorial(ctx) {
    return {
      nodes: [
        {id: 'voters', label: 'Voters', row: 0},
        legislatureNode(ctx),
        {id: 'council', label: 'Executive council', sub: 'collective head of state and government', row: 2},
      ],
      edges: [
        {from: 'voters', to: 'leg', kind: 'elects'},
        {from: 'leg', to: 'council', kind: 'elects'},
      ],
    };
  },

  theocratic(ctx) {
    return {
      nodes: [
        {id: 'clergy', label: 'Religious authority', row: 0},
        {id: 'hos', label: shortTitle(ctx.hosOffice, 'Supreme leader'), row: 1},
        {id: 'gov', label: 'Government', row: 2},
      ],
      edges: [
        {from: 'clergy', to: 'hos', kind: 'elects'},
        {from: 'hos', to: 'gov', kind: 'appoints'},
      ],
    };
  },
};

// Hand-written diagrams for systems the templates get wrong.
export const OVERRIDES = {
  IR: {
    nodes: [
      {id: 'voters', label: 'Voters', row: 0},
      {id: 'experts', label: 'Assembly of Experts', row: 1},
      {id: 'leader', label: 'Supreme Leader', sub: 'head of state', row: 1},
      {id: 'guardian', label: 'Guardian Council', sub: '6 clerics, 6 jurists', row: 2},
      {id: 'pres', label: 'President', sub: 'head of government', row: 2},
      {id: 'majlis', label: 'Islamic Consultative Assembly', row: 2},
      {id: 'judiciary', label: 'Head of the judiciary', row: 3},
    ],
    edges: [
      {from: 'voters', to: 'experts', kind: 'elects'},
      {from: 'experts', to: 'leader', kind: 'elects'},
      {from: 'experts', to: 'leader', kind: 'removes'},
      {from: 'leader', to: 'guardian', kind: 'appoints', note: 'the six clerics'},
      {from: 'leader', to: 'judiciary', kind: 'appoints'},
      {from: 'judiciary', to: 'guardian', kind: 'nominates', note: 'the six jurists'},
      {from: 'guardian', to: 'pres', kind: 'vets', note: 'candidates'},
      {from: 'guardian', to: 'majlis', kind: 'vets', note: 'candidates and laws'},
      {from: 'voters', to: 'pres', kind: 'elects'},
      {from: 'voters', to: 'majlis', kind: 'elects'},
      {from: 'majlis', to: 'pres', kind: 'removes', note: 'by impeachment, with the Supreme Leader’s approval'},
    ],
  },
  CN: {
    nodes: [
      {id: 'congress', label: 'Party Congress', row: 0},
      {id: 'cc', label: 'Central Committee', row: 1},
      {id: 'npc', label: 'National People’s Congress', row: 1},
      {id: 'gs', label: 'General Secretary', sub: 'and Politburo Standing Committee', row: 2},
      {id: 'pres', label: 'President', sub: 'head of state', row: 2},
      {id: 'premier', label: 'Premier', sub: 'head of government', row: 3},
    ],
    edges: [
      {from: 'congress', to: 'cc', kind: 'elects'},
      {from: 'cc', to: 'gs', kind: 'elects'},
      {from: 'cc', to: 'npc', kind: 'vets', note: 'candidates, through the party'},
      {from: 'npc', to: 'pres', kind: 'elects'},
      {from: 'pres', to: 'premier', kind: 'nominates'},
      {from: 'npc', to: 'premier', kind: 'confirms'},
      {from: 'npc', to: 'pres', kind: 'removes'},
    ],
  },
  CH: {
    nodes: [
      {id: 'voters', label: 'Voters', sub: 'also vote in referendums', row: 0},
      {id: 'nc', label: 'National Council', row: 1},
      {id: 'sc', label: 'Council of States', row: 1},
      {id: 'fa', label: 'Federal Assembly', sub: 'both chambers together', row: 2},
      {id: 'council', label: 'Federal Council', sub: '7 members, collective head of state and government', row: 3},
      {id: 'pres', label: 'President of the Confederation', sub: 'one year, first among equals', row: 3},
    ],
    edges: [
      {from: 'voters', to: 'nc', kind: 'elects'},
      {from: 'voters', to: 'sc', kind: 'elects', note: 'by canton'},
      {from: 'fa', to: 'council', kind: 'elects', note: 'for four years; no vote of no confidence'},
      {from: 'fa', to: 'pres', kind: 'elects', note: 'from the Federal Council, each year'},
    ],
  },
  BA: {
    nodes: [
      {id: 'voters', label: 'Voters', row: 0},
      {id: 'presidency', label: 'Presidency', sub: '3 members: Bosniak, Croat, Serb', row: 1},
      {id: 'pa', label: 'Parliamentary Assembly', sub: '2 chambers', row: 1},
      {id: 'chair', label: 'Chair of the Council of Ministers', sub: 'head of government', row: 2},
      {id: 'ohr', label: 'High Representative', sub: 'international', row: 0},
    ],
    edges: [
      {from: 'voters', to: 'presidency', kind: 'elects'},
      {from: 'voters', to: 'pa', kind: 'elects', note: 'the House of Representatives'},
      {from: 'presidency', to: 'chair', kind: 'nominates'},
      {from: 'pa', to: 'chair', kind: 'confirms'},
      {from: 'pa', to: 'chair', kind: 'removes', note: 'by a vote of no confidence'},
      {from: 'ohr', to: 'presidency', kind: 'removes', note: 'can dismiss officials and impose laws'},
    ],
  },
  AE: {
    nodes: [
      {id: 'rulers', label: 'Rulers of the seven emirates', sub: 'hereditary', row: 0},
      {id: 'fsc', label: 'Federal Supreme Council', row: 1},
      {id: 'pres', label: 'President', sub: 'head of state', row: 2},
      {id: 'pm', label: 'Prime Minister', sub: 'head of government', row: 2},
      {id: 'fnc', label: 'Federal National Council', sub: 'advisory', row: 2},
      {id: 'college', label: 'Electoral college', sub: 'chosen by the rulers', row: 1},
    ],
    edges: [
      {from: 'rulers', to: 'fsc', kind: 'forms'},
      {from: 'fsc', to: 'pres', kind: 'elects', note: 'for five years'},
      {from: 'pres', to: 'pm', kind: 'appoints', note: 'with the council’s approval'},
      {from: 'rulers', to: 'fnc', kind: 'appoints', note: 'half the members'},
      {from: 'rulers', to: 'college', kind: 'appoints'},
      {from: 'college', to: 'fnc', kind: 'elects', note: 'the other half'},
    ],
  },
  SM: {
    nodes: [
      {id: 'voters', label: 'Voters', row: 0},
      {id: 'council', label: 'Grand and General Council', sub: '60 members', row: 1},
      {id: 'regents', label: 'Captains Regent', sub: 'two, jointly head of state', row: 2},
      {id: 'congress', label: 'Congress of State', sub: 'the government', row: 2},
    ],
    edges: [
      {from: 'voters', to: 'council', kind: 'elects'},
      {from: 'council', to: 'regents', kind: 'elects', note: 'every six months'},
      {from: 'council', to: 'congress', kind: 'elects'},
      {from: 'council', to: 'congress', kind: 'removes', note: 'by a vote of no confidence'},
    ],
  },
  VA: {
    nodes: [
      {id: 'cardinals', label: 'College of Cardinals', sub: 'those under 80 vote', row: 0},
      {id: 'pope', label: 'Pope', sub: 'sovereign, for life', row: 1},
      {id: 'commission', label: 'Pontifical Commission', sub: 'legislature of the city state', row: 2},
      {id: 'gov', label: 'President of the Governorate', sub: 'administration', row: 2},
    ],
    edges: [
      {from: 'cardinals', to: 'pope', kind: 'elects', note: 'in a conclave'},
      {from: 'pope', to: 'cardinals', kind: 'appoints'},
      {from: 'pope', to: 'commission', kind: 'appoints'},
      {from: 'pope', to: 'gov', kind: 'appoints'},
    ],
  },
  AF: {
    nodes: [
      {id: 'movement', label: 'Taliban leadership', row: 0},
      {id: 'leader', label: 'Supreme Leader', sub: 'head of state', row: 1},
      {id: 'pm', label: 'Prime Minister', sub: 'head of government', row: 2},
      {id: 'cab', label: 'Cabinet', row: 2},
    ],
    edges: [
      {from: 'movement', to: 'leader', kind: 'elects', note: 'chosen by its senior members'},
      {from: 'leader', to: 'pm', kind: 'appoints'},
      {from: 'leader', to: 'cab', kind: 'appoints'},
      {from: 'leader', to: 'pm', kind: 'removes'},
    ],
  },
};

export function buildDiagram(code, system, ctx) {
  const d = OVERRIDES[code] || TEMPLATES[system]?.(ctx);
  if (!d) return null;
  return {simplified: true, source: OVERRIDES[code] ? 'override' : 'template', gaps: [], ...d};
}
