/** The game folders served on play.conradgelber.com. Everything else stays on conradgelber.com. */
export const PAGES = [
  'play', // Pin drop, with every game under /play/
  'play/fronts', 'play/stack', 'play/sea', 'play/dots', 'play/mancala', 'play/hunt', 'play/reversi', 'play/snake',
  'long-light', 'shoal', 'tidewright', 'flight-path', 'borderline', '12axes', 'pool', 'historybowl', 'chancellery', 'chancellery/teacher',
];

/** Games whose pages come straight from their own Workers (vercel.json's routes). Their source is conradicle/cambio-game. */
export const ELSEWHERE = ['cambio', 'poker'];
