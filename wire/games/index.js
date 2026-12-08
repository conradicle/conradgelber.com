/** Every game on the Wire, by id. A new game adds its rules module here. */
import fronts from './fronts.js';
import stack from './stack.js';
import sea from './sea.js';
import dots from './dots.js';
import mancala from './mancala.js';
import hunt from './hunt.js';
import reversi from './reversi.js';

export const GAMES = { fronts, stack, sea, dots, mancala, hunt, reversi };
