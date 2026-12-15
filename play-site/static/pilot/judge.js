// Turns what the school test saw into seven lines that say PASS or FAIL.

/** A whole Stack Four game, column by column, that fills the board with nobody winning. */
export const SCRIPT = '440320043103423240412565036352266516611155';

const clock = (ms) => `${Math.floor(ms / 60_000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;
const seconds = (ms) => `${(ms / 1000).toFixed(1)} s`;

/**
 * seen: served (the x-vercel-id), fatal, connectMs, room, joined, rtts, renewals
 * (times), awayA, dropsA, cuts ({ at, backMs }), refused, board (columns played),
 * answered (moves the server said yes to), hiddenMs, finished.
 */
export function judge(seen) {
  const connected = seen.connectMs !== null;
  const line = (label, reached, pass, detail, sure = seen.finished) => ({
    label,
    result: !reached && seen.finished ? 'NOT TESTED' : !sure || !reached ? 'RUNNING' : pass ? 'PASS' : 'FAIL',
    detail: reached ? detail : '',
  });
  const sorted = seen.rtts.toSorted((a, b) => a - b);
  const at = (q) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * q))];
  const inOrder = seen.board.length > 0 && seen.board.every((c, i) => c === Number(SCRIPT[i]));
  const playing = connected && seen.joined;
  return [
    line('Page loaded from Vercel', true, Boolean(seen.served), seen.served ? `Server ${seen.served.split(':')[0]}` : 'The answer did not come from Vercel', true),
    line('WebSocket connected', true, connected, connected ? `In ${Math.round(seen.connectMs)} ms` : seen.fatal || 'No answer', connected || seen.finished),
    line('Room opened and second player joined', connected, seen.joined, seen.joined ? 'Both seats taken' : seen.fatal || 'Nobody could join', seen.joined || seen.finished),
    line('Round-trip time', playing && sorted.length > 0, at(0.95) < 1_500, `Middle ${Math.round(at(0.5))} ms, slowest 5% ${Math.round(at(0.95))} ms`),
    line(
      'Player A renewed twice with no gap',
      playing,
      seen.renewals.length >= 2 && !seen.awayA && !seen.dropsA,
      `${seen.renewals.length ? `Renewed at ${seen.renewals.map(clock).join(' and ')}` : 'No renewals'}${seen.dropsA ? `, dropped ${seen.dropsA} times` : ''}${seen.awayA ? `, seen away ${seen.awayA} times` : ''}`,
    ),
    line(
      'Player B was cut off on purpose and came back within 5 seconds',
      playing,
      seen.cuts.length > 0 && seen.cuts.every((c) => c.backMs !== null && c.backMs <= 5_000),
      seen.cuts.length ? seen.cuts.map((c) => `Cut at ${clock(c.at)}, ${c.backMs === null ? 'never back' : `back in ${seconds(c.backMs)}`}`).join('. ') : 'Never cut off',
    ),
    line(
      'Every move arrived once, in order',
      playing,
      inOrder && seen.refused.length === 0 && seen.board.length >= seen.answered,
      `${seen.answered} moves answered, ${seen.board.length} on the board${seen.refused.length ? `. Refused: ${seen.refused[0]}` : ''}`,
    ),
  ];
}

/** The results as plain text, to paste. No room code or player details. */
export function report(seen, when, ranMs) {
  const lines = judge(seen);
  return [
    `Stack Four school test, ${when}, ran ${clock(ranMs)}`,
    `${lines.filter((l) => l.result === 'PASS').length} of ${lines.length} passed`,
    ...lines.map((l, i) => `${i + 1}. ${l.result}: ${l.label}${l.detail ? `. ${l.detail}` : ''}`),
    ...(seen.hiddenMs > 5_000 ? [`Note: the tab was in the background for ${Math.round(seen.hiddenMs / 1000)} s, so run it again with the tab in front.`] : []),
  ].join('\n');
}
