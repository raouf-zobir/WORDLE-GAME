import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeKeyboardStates,
  createInitialStats,
  evaluateGuess,
  isValidGuessWord,
  pickHintIndex,
  pickRandomTarget,
  recordGameResult,
} from './engine';
import {
  TARGET_WORDS_4,
  TARGET_WORDS_5,
  VALID_WORDS_4,
  VALID_WORDS_5,
} from './words';

test('dictionary integrity: 4-letter and 5-letter lists contain valid unique uppercase words', () => {
  assert.ok(TARGET_WORDS_4.length >= 250, 'Expected substantial 4-letter target pool');
  assert.ok(TARGET_WORDS_5.length >= 300, 'Expected substantial 5-letter target pool');

  for (const w of TARGET_WORDS_4) {
    assert.match(w, /^[A-Z]{4}$/);
    assert.ok(VALID_WORDS_4.has(w), `Missing ${w} from VALID_WORDS_4`);
  }

  for (const w of TARGET_WORDS_5) {
    assert.match(w, /^[A-Z]{5}$/);
    assert.ok(VALID_WORDS_5.has(w), `Missing ${w} from VALID_WORDS_5`);
  }

  assert.equal(isValidGuessWord('word', 4), true);
  assert.equal(isValidGuessWord('zzzz', 4), false);
  assert.equal(isValidGuessWord('crane', 5), true);
  assert.equal(isValidGuessWord('word', 5), false);
});

test('evaluateGuess marks green (correct), yellow (present), and grey (absent) accurately', () => {
  // 5-letter standard case
  assert.deepEqual(evaluateGuess('CRANE', 'CRANE'), [
    'correct',
    'correct',
    'correct',
    'correct',
    'correct',
  ]);

  assert.deepEqual(evaluateGuess('STARE', 'CRANE'), [
    'absent',
    'absent',
    'correct',
    'present',
    'correct',
  ]);

  // 4-letter case
  assert.deepEqual(evaluateGuess('PLAY', 'PLAN'), [
    'correct',
    'correct',
    'correct',
    'absent',
  ]);

  assert.deepEqual(evaluateGuess('TONE', 'NOTE'), [
    'present',
    'correct',
    'present',
    'correct',
  ]);
});

test('evaluateGuess handles duplicate letters without false yellows', () => {
  // Target: ERASE (2 E's, at 0 and 4). Guess: SPEED (2 E's, at 2 and 3) -> both E's in wrong spots -> present, present
  assert.deepEqual(evaluateGuess('SPEED', 'ERASE'), [
    'present',
    'absent',
    'present',
    'present',
    'absent',
  ]);

  // Target: BOOK (2 O's at 1,2). Guess: SOLO (2 O's at 1,3) -> O@1 correct, O@3 present
  assert.deepEqual(evaluateGuess('SOLO', 'BOOK'), [
    'absent',
    'correct',
    'absent',
    'present',
  ]);

  // Target: CAKE (1 E at 3). Guess: EELS (2 E's at 0,1) -> first E present, second E absent
  assert.deepEqual(evaluateGuess('EELS', 'CAKE'), [
    'present',
    'absent',
    'absent',
    'absent',
  ]);

  // Target: TENT (2 T's at 0,3). Guess: TEST (T at 0, 3) -> T@0 correct, E@1 correct, S@2 absent, T@3 correct
  assert.deepEqual(evaluateGuess('TEST', 'TENT'), [
    'correct',
    'correct',
    'absent',
    'correct',
  ]);
});

test('computeKeyboardStates preserves highest priority and flags absent letters for deletion', () => {
  const states = computeKeyboardStates(['STARE', 'CRONE'], 'CRANE');
  assert.equal(states['C'], 'correct');
  assert.equal(states['R'], 'correct');
  assert.equal(states['A'], 'correct');
  assert.equal(states['N'], 'correct');
  assert.equal(states['E'], 'correct');
  // Eliminated letters should be marked 'absent' so the keyboard deletes them
  assert.equal(states['S'], 'absent');
  assert.equal(states['T'], 'absent');
  assert.equal(states['O'], 'absent');
  assert.equal(states['Z'], undefined);
});

test('computeKeyboardStates upgrades duplicate guess status from absent/present to correct', () => {
  const states = computeKeyboardStates(['ALLEY', 'APPLE'], 'APPLE');
  // L in ALLEY: pos 1 is absent, pos 2 is absent -> Wait, pos 3 is L in APPLE -> pos 2 in ALLEY is L (present), pos 1 is absent
  // With APPLE guessed, A,P,L,E are all 'correct'
  assert.equal(states['L'], 'correct');
});

test('pickHintIndex gives unlimited sequential/random hints without repeating solved or hinted slots', () => {
  const target = 'PLAN';
  const guesses = ['PLAY']; // indices 0,1,2 are already 'correct'
  const hint1 = pickHintIndex(target, guesses, [], () => 0);
  assert.equal(hint1, 3);

  // Once index 3 is hinted, no remaining unrevealed positions
  const hint2 = pickHintIndex(target, guesses, [3], () => 0);
  assert.equal(hint2, null);

  // Without prior guesses, user can click Hint repeatedly to reveal every letter
  const revealed: number[] = [];
  for (let step = 0; step < 4; step++) {
    const idx = pickHintIndex(target, [], revealed, () => 0);
    assert.notEqual(idx, null);
    revealed.push(idx as number);
  }
  assert.deepEqual(revealed.sort((a, b) => a - b), [0, 1, 2, 3]);
  assert.equal(pickHintIndex(target, [], revealed, () => 0), null);
});

test('pickRandomTarget excludes previous word and respects mode length', () => {
  const w4 = pickRandomTarget(4, 'ABLE', () => 0);
  assert.equal(w4.length, 4);
  assert.notEqual(w4, 'ABLE');

  const w5 = pickRandomTarget(5, 'ABOUT', () => 0);
  assert.equal(w5.length, 5);
  assert.notEqual(w5, 'ABOUT');
});

test('recordGameResult updates wins, streaks, hints, and distribution per mode', () => {
  let stats = createInitialStats();
  stats = recordGameResult(stats, 4, true, 3, 2);
  assert.equal(stats[4].played, 1);
  assert.equal(stats[4].wins, 1);
  assert.equal(stats[4].currentStreak, 1);
  assert.equal(stats[4].bestStreak, 1);
  assert.equal(stats[4].totalHintsUsed, 2);
  assert.deepEqual(stats[4].distribution, [0, 0, 1, 0, 0, 0]);
  assert.equal(stats[5].played, 0);

  stats = recordGameResult(stats, 4, false, 6, 1);
  assert.equal(stats[4].played, 2);
  assert.equal(stats[4].wins, 1);
  assert.equal(stats[4].currentStreak, 0);
  assert.equal(stats[4].bestStreak, 1);
});
