import test from 'node:test';
import assert from 'node:assert/strict';
import { SCRIPT, judge, report } from '../static/pilot/judge.js';
import stack from '../../wire/games/stack.js';

const good = () => ({
  served: 'iad1::abc', fatal: null, connectMs: 240, room: 'K7Q2', joined: true, rtts: [40, 42, 45, 50, 44, 41, 43, 47, 46, 300],
  renewals: [270_000, 540_000], awayA: 0, dropsA: 0, cuts: [{ at: 290_000, backMs: 1400 }, { at: 581_000, backMs: 1300 }],
  refused: [], board: [...SCRIPT].slice(0, 36).map(Number), answered: 36, hiddenMs: 0, finished: true,
});
const result = (change) => judge({ ...good(), ...change }).map((l) => l.result);

test('the scripted match fills the board with nobody winning', () => {
  let s = stack.setup({ first: 0 });
  for (const [i, c] of [...SCRIPT].entries()) {
    const seat = stack.toMove(s)[0];
    const move = { col: Number(c) };
    assert.ok(stack.check(s, seat, move).ok, `move ${i}`);
    s = stack.resolve(s, seat === 0 ? [move, null] : [null, move]);
    assert.equal(s.win, null, `move ${i}`);
  }
  assert.equal(s.moves.length, 42);
});

test('a clean run passes all seven', () => {
  const lines = judge(good());
  assert.equal(lines.length, 7);
  assert.deepEqual(lines.map((l) => l.result), Array(7).fill('PASS'));
  assert.match(lines[3].detail, /45 ms/);
  assert.match(lines[4].detail, /4:30.*9:00/);
  assert.match(lines[5].detail, /4:50.*1\.4 s/);
  assert.match(lines[6].detail, /36/);
});

test('each failure shows on its own line', () => {
  const P = 'PASS', F = 'FAIL';
  assert.deepEqual(result({ served: null }), [F, P, P, P, P, P, P]);
  assert.deepEqual(result({ rtts: Array(20).fill(2500) }), [P, P, P, F, P, P, P]);
  assert.deepEqual(result({ renewals: [270_000] }), [P, P, P, P, F, P, P]);
  assert.deepEqual(result({ awayA: 1 }), [P, P, P, P, F, P, P]);
  assert.deepEqual(result({ dropsA: 1 }), [P, P, P, P, F, P, P]);
  assert.deepEqual(result({ cuts: [] }), [P, P, P, P, P, F, P]);
  assert.deepEqual(result({ cuts: [{ at: 290_000, backMs: 5001 }] }), [P, P, P, P, P, F, P]);
  assert.deepEqual(result({ cuts: [{ at: 290_000, backMs: null }] }), [P, P, P, P, P, F, P]);
  assert.deepEqual(result({ refused: ['Not your turn.'] }), [P, P, P, P, P, P, F]);
  assert.deepEqual(result({ board: [4, 4, 4] }), [P, P, P, P, P, P, F]);
  assert.deepEqual(result({ answered: 37 }), [P, P, P, P, P, P, F]);
  assert.deepEqual(result({ board: [], answered: 0 }), [P, P, P, P, P, P, F]);
});

test('a socket that never connects fails there, and the rest are not tested', () => {
  const lines = judge({ ...good(), connectMs: null, room: null, joined: false, rtts: [], renewals: [], cuts: [], board: [], answered: 0, fatal: 'Could not reach the game server.', finished: true });
  assert.deepEqual(lines.map((l) => l.result), ['PASS', 'FAIL', ...Array(5).fill('NOT TESTED')]);
  assert.match(lines[1].detail, /Could not reach/);
});

test('while it runs, nothing is failed early', () => {
  const lines = judge({ ...good(), renewals: [], cuts: [], finished: false });
  assert.deepEqual(lines.map((l) => l.result), ['PASS', 'PASS', 'PASS', 'RUNNING', 'RUNNING', 'RUNNING', 'RUNNING']);
});

test('the copied report is plain words, and warns if the tab was in the background', () => {
  const text = report({ ...good(), hiddenMs: 65_000 }, '2026-12-16 10:00', 720_000);
  assert.match(text, /7 of 7 passed/);
  assert.match(text, /1\. PASS/);
  assert.match(text, /background for 65 s/);
  assert.doesNotMatch(report(good(), 'x', 720_000), /background/);
  assert.doesNotMatch(text, /K7Q2/);
});
