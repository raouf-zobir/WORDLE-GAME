import {
  TARGET_WORDS_4,
  TARGET_WORDS_5,
  VALID_WORDS_4,
  VALID_WORDS_5,
} from './words';

export type WordLength = 4 | 5;
export type LetterStatus = 'correct' | 'present' | 'absent';
export type GamePhase = 'title' | 'playing' | 'won' | 'lost';

export const MAX_ATTEMPTS = 6;

export const KEYBOARD_ROWS: readonly (readonly string[])[] = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACKSPACE'],
];

export interface ModeStats {
  played: number;
  wins: number;
  currentStreak: number;
  bestStreak: number;
  totalHintsUsed: number;
  distribution: number[]; // length 6 for attempts 1..6
}

export interface PlayerStats {
  4: ModeStats;
  5: ModeStats;
}

export function createEmptyModeStats(): ModeStats {
  return {
    played: 0,
    wins: 0,
    currentStreak: 0,
    bestStreak: 0,
    totalHintsUsed: 0,
    distribution: [0, 0, 0, 0, 0, 0],
  };
}

export function createInitialStats(): PlayerStats {
  return {
    4: createEmptyModeStats(),
    5: createEmptyModeStats(),
  };
}

/**
 * Evaluates a submitted guess against the target word using exact Wordle duplicate rules:
 * - Pass 1: exact positional matches are marked 'correct' (green) and consume target frequency.
 * - Pass 2: remaining letters present in remaining target frequency are marked 'present' (yellow).
 * - Remaining letters not matched are marked 'absent' (grey).
 */
export function evaluateGuess(guess: string, target: string): LetterStatus[] {
  const normalizedGuess = guess.toUpperCase();
  const normalizedTarget = target.toUpperCase();
  const length = normalizedTarget.length;
  const result: LetterStatus[] = new Array(length).fill('absent');
  const remainingCounts: Record<string, number> = {};

  for (let i = 0; i < length; i++) {
    const targetChar = normalizedTarget[i];
    const guessChar = normalizedGuess[i];
    if (guessChar === targetChar) {
      result[i] = 'correct';
    } else {
      remainingCounts[targetChar] = (remainingCounts[targetChar] ?? 0) + 1;
    }
  }

  for (let i = 0; i < length; i++) {
    if (result[i] === 'correct') {
      continue;
    }
    const guessChar = normalizedGuess[i];
    const count = remainingCounts[guessChar] ?? 0;
    if (count > 0) {
      result[i] = 'present';
      remainingCounts[guessChar] = count - 1;
    }
  }

  return result;
}

const STATUS_PRIORITY: Record<LetterStatus, number> = {
  absent: 1,
  present: 2,
  correct: 3,
};

/**
 * Computes the highest-priority status for every letter guessed so far,
 * plus any letters explicitly revealed via hints (which are marked 'correct' if
 * already revealed in-place or at least 'present' if not yet guessed in place).
 */
export function computeKeyboardStates(
  guesses: string[],
  target: string,
  hintIndices: number[] = []
): Record<string, LetterStatus> {
  const states: Record<string, LetterStatus> = {};
  const normalizedTarget = target.toUpperCase();

  for (const guess of guesses) {
    const evaluation = evaluateGuess(guess, normalizedTarget);
    const upperGuess = guess.toUpperCase();
    for (let i = 0; i < evaluation.length; i++) {
      const letter = upperGuess[i];
      const nextStatus = evaluation[i];
      const currentStatus = states[letter];
      if (
        !currentStatus ||
        STATUS_PRIORITY[nextStatus] > STATUS_PRIORITY[currentStatus]
      ) {
        states[letter] = nextStatus;
      }
    }
  }

  for (const idx of hintIndices) {
    if (idx >= 0 && idx < normalizedTarget.length) {
      const letter = normalizedTarget[idx];
      // A hinted position is confirmed in the word at an exact slot
      states[letter] = 'correct';
    }
  }

  return states;
}

/**
 * Picks the next letter index to reveal for the infinite hint button.
 * Only selects positions not already solved in green by a prior guess and not already hinted.
 * Returns null if all positions of the word are already known/hinted.
 */
export function pickHintIndex(
  target: string,
  guesses: string[],
  revealedIndices: number[],
  rng: () => number = Math.random
): number | null {
  const normalizedTarget = target.toUpperCase();
  const solvedPositions = new Set<number>(revealedIndices);

  for (const guess of guesses) {
    const evals = evaluateGuess(guess, normalizedTarget);
    for (let i = 0; i < evals.length; i++) {
      if (evals[i] === 'correct') {
        solvedPositions.add(i);
      }
    }
  }

  const candidates: number[] = [];
  for (let i = 0; i < normalizedTarget.length; i++) {
    if (!solvedPositions.has(i)) {
      candidates.push(i);
    }
  }

  if (candidates.length === 0) {
    return null;
  }

  const pick = Math.floor(rng() * candidates.length);
  return candidates[Math.min(pick, candidates.length - 1)];
}

export function isValidGuessWord(word: string, length: WordLength): boolean {
  const normalized = word.trim().toUpperCase();
  if (normalized.length !== length) {
    return false;
  }
  const dict = length === 4 ? VALID_WORDS_4 : VALID_WORDS_5;
  return dict.has(normalized);
}

export function pickRandomTarget(
  length: WordLength,
  excludeWord?: string,
  rng: () => number = Math.random
): string {
  const pool = length === 4 ? TARGET_WORDS_4 : TARGET_WORDS_5;
  const excludeUpper = excludeWord?.toUpperCase();
  const filtered =
    excludeUpper && pool.length > 1
      ? pool.filter((w) => w !== excludeUpper)
      : pool;
  const idx = Math.floor(rng() * filtered.length);
  return filtered[Math.min(idx, filtered.length - 1)];
}

export function recordGameResult(
  stats: PlayerStats,
  length: WordLength,
  won: boolean,
  attempts: number,
  hintsUsed: number
): PlayerStats {
  const prev = stats[length];
  const nextDist = [...prev.distribution];
  if (won && attempts >= 1 && attempts <= MAX_ATTEMPTS) {
    nextDist[attempts - 1] += 1;
  }
  const nextStreak = won ? prev.currentStreak + 1 : 0;

  return {
    ...stats,
    [length]: {
      played: prev.played + 1,
      wins: prev.wins + (won ? 1 : 0),
      currentStreak: nextStreak,
      bestStreak: Math.max(prev.bestStreak, nextStreak),
      totalHintsUsed: prev.totalHintsUsed + hintsUsed,
      distribution: nextDist,
    },
  };
}
