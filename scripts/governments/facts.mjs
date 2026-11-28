// Hand-checked facts the nightly build cannot take from Wikidata or the IPU:
// how each top office is chosen, its term, and its limits. Each entry names
// the official source it was checked against. A country with no entry shows
// what Wikidata has (term length, "appointed by") and says the rest is not in
// the data yet; nothing is filled in by guessing.
//
// coalition: patterns matched against the IPU's party names to mark the
// governing parties in the seat chart. Without it, the build marks only the
// head of government's own party, and only when the names match.
// govParty: a pattern for the head of government's party (or alliance) where
// the IPU's name differs from Wikidata's.

export const FACTS = {
  US: {
    hos: {chosen: 'Electoral College, after a popular vote in each state', term: '4 years', limits: 'Two terms (22nd Amendment)'},
    court: 'Supreme Court of the United States', constitution: {name: 'Constitution of the United States', year: 1787},
    checked: {date: '2026-11-28', url: 'https://www.usa.gov/branches-of-government'},
  },
  GB: {
    hos: {chosen: 'Hereditary', term: 'For life', limits: 'None'},
    hog: {chosen: 'Appointed by the monarch; the leader who can command a majority in the House of Commons', term: 'No fixed term; holds office while keeping the confidence of the Commons', limits: 'None'},
    govParty: '^Labour',
    court: 'Supreme Court of the United Kingdom', constitution: {name: 'Uncodified constitution', year: null},
    checked: {date: '2026-11-28', url: 'https://www.gov.uk/government/how-government-works'},
  },
  FR: {
    hos: {chosen: 'Direct popular vote, in two rounds if needed', term: '5 years', limits: 'No more than two consecutive terms'},
    hog: {chosen: 'Appointed by the President', term: 'No fixed term; the National Assembly can remove the government by a motion of censure', limits: 'None'},
    govParty: '^Ensemble',
    court: 'Constitutional Council', constitution: {name: 'Constitution of the Fifth Republic', year: 1958},
    checked: {date: '2026-11-28', url: 'https://www.elysee.fr/en/french-presidency/the-constitution-of-the-4th-october-1958'},
  },
  DE: {
    hos: {chosen: 'Elected by the Federal Convention (the Bundestag plus an equal number of state delegates)', term: '5 years', limits: 'No more than two consecutive terms'},
    hog: {chosen: 'Elected by the Bundestag on the Federal President’s proposal', term: 'Tied to the Bundestag’s four-year term; removable only by a constructive vote of no confidence', limits: 'None'},
    coalition: ['Christian Democratic Union', 'Christian Social Union', 'Social Democratic Party'],
    court: 'Federal Constitutional Court', constitution: {name: 'Basic Law', year: 1949},
    checked: {date: '2026-11-28', url: 'https://www.bundestag.de/en/parliament/function/legislation/basic-law'},
  },
  JP: {
    hos: {chosen: 'Hereditary', term: 'For life', limits: 'None'},
    hog: {chosen: 'Designated by the National Diet from among its members, then appointed by the Emperor', term: 'No fixed term; the House of Representatives can pass a no-confidence resolution', limits: 'None'},
    court: 'Supreme Court of Japan', constitution: {name: 'Constitution of Japan', year: 1947},
    checked: {date: '2026-11-28', url: 'https://japan.kantei.go.jp/constitution_and_government_of_japan/constitution_e.html'},
  },
  IN: {
    hos: {chosen: 'Elected by an electoral college of the elected members of Parliament and the state legislatures', term: '5 years', limits: 'None; re-election is allowed'},
    hog: {chosen: 'Appointed by the President; must have the support of a majority in the Lok Sabha', term: 'No fixed term; holds office while keeping the Lok Sabha’s confidence', limits: 'None'},
    court: 'Supreme Court of India', constitution: {name: 'Constitution of India', year: 1950},
    checked: {date: '2026-11-28', url: 'https://www.india.gov.in/my-government/constitution-india'},
  },
  BR: {
    hos: {chosen: 'Direct popular vote, in two rounds if needed', term: '4 years', limits: 'No more than two consecutive terms'},
    court: 'Supreme Federal Court', constitution: {name: 'Constitution of the Federative Republic of Brazil', year: 1988},
    checked: {date: '2026-11-28', url: 'https://www.gov.br/planalto/en'},
  },
  NG: {
    hos: {chosen: 'Direct popular vote; the winner also needs a quarter of the vote in two-thirds of the states', term: '4 years', limits: 'Two terms'},
    court: 'Supreme Court of Nigeria', constitution: {name: 'Constitution of the Federal Republic of Nigeria', year: 1999},
    checked: {date: '2026-11-28', url: 'https://statehouse.gov.ng/'},
  },
  IR: {
    hos: {chosen: 'Elected by the Assembly of Experts', term: 'No fixed term', limits: 'None'},
    hog: {chosen: 'Direct popular vote among candidates approved by the Guardian Council', term: '4 years', limits: 'No more than two consecutive terms'},
    court: 'Supreme Court of Iran', constitution: {name: 'Constitution of the Islamic Republic of Iran', year: 1979},
    checked: {date: '2026-11-28', url: 'https://www.leader.ir/en/content/8155/'},
  },
  CN: {
    hos: {chosen: 'Elected by the National People’s Congress', term: '5 years, the same as the Congress', limits: 'None since 2018'},
    hog: {chosen: 'Nominated by the President, decided by the National People’s Congress', term: '5 years, the same as the Congress', limits: 'No more than two consecutive terms'},
    court: 'Supreme People’s Court', constitution: {name: 'Constitution of the People’s Republic of China', year: 1982},
    checked: {date: '2026-11-28', url: 'http://www.npc.gov.cn/englishnpc/constitution2019/201911/1f65146fb6104dd3a2793875d19b5b29.shtml'},
  },
  CH: {
    hos: {chosen: 'The seven members are elected by the Federal Assembly; it also elects one of them President of the Confederation each year', term: '4 years for members; 1 year as President', limits: 'A President cannot serve two years in a row'},
    coalition: ['Swiss People', 'Socialist Party', 'Centre', 'FDP'],
    court: 'Federal Supreme Court', constitution: {name: 'Federal Constitution of the Swiss Confederation', year: 1999},
    checked: {date: '2026-11-28', url: 'https://www.admin.ch/gov/en/start/federal-council.html'},
  },
};
