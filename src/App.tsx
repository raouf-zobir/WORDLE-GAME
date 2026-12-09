import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  HelpCircle,
  Moon,
  RotateCw,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  GamePhase,
  MAX_ATTEMPTS,
  PlayerStats,
  WordLength,
  computeKeyboardStates,
  createInitialStats,
  evaluateGuess,
  isValidGuessWord,
  pickHintIndex,
  pickRandomTarget,
  recordGameResult,
} from './game/engine';
import {
  playDeleteTick,
  playHintChime,
  playInvalidBuzz,
  playKeyTick,
  playLossTone,
  playRowReveal,
  playWinFanfare,
} from './utils/sound';
import { RetroEmblem } from './components/RetroEmblem';
import { TitleScreen } from './components/TitleScreen';
import { HintStrip } from './components/HintStrip';
import { GameBoard } from './components/GameBoard';
import { RetroKeyboard } from './components/RetroKeyboard';
import { HelpModal, OutcomeModal } from './components/GameModals';

const STORAGE_KEYS = {
  theme: 'wordl_retro_theme',
  length: 'wordl_retro_length',
  stats: 'wordl_retro_stats',
  muted: 'wordl_retro_muted',
} as const;

function loadInitialDarkMode(): boolean {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  } catch {
    return false;
  }
}

function loadInitialWordLength(): WordLength {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.length);
    return saved === '4' ? 4 : 5;
  } catch {
    return 5;
  }
}

function loadInitialStats(): PlayerStats {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.stats);
    if (!raw) return createInitialStats();
    const parsed = JSON.parse(raw) as Partial<PlayerStats>;
    const base = createInitialStats();
    return {
      4: parsed[4] ? { ...base[4], ...parsed[4] } : base[4],
      5: parsed[5] ? { ...base[5], ...parsed[5] } : base[5],
    };
  } catch {
    return createInitialStats();
  }
}

function loadInitialMuted(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEYS.muted) === '1';
  } catch {
    return false;
  }
}

function hasAutostartFlag(): boolean {
  try {
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  } catch {
    return false;
  }
}

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(loadInitialDarkMode);
  const [wordLength, setWordLength] = useState<WordLength>(loadInitialWordLength);
  const [stats, setStats] = useState<PlayerStats>(loadInitialStats);
  const [muted, setMuted] = useState<boolean>(loadInitialMuted);

  const [phase, setPhase] = useState<GamePhase>(() =>
    hasAutostartFlag() ? 'playing' : 'title'
  );
  const [target, setTarget] = useState<string>(() =>
    pickRandomTarget(loadInitialWordLength())
  );
  const [guesses, setGuesses] = useState<string[]>([]);
  const [currentGuess, setCurrentGuess] = useState<string>('');
  const [hintIndices, setHintIndices] = useState<number[]>([]);
  const [hintsUsed, setHintsUsed] = useState<number>(0);

  const [statusMessage, setStatusMessage] = useState<string>('');
  const [invalidShake, setInvalidShake] = useState<boolean>(false);
  const [lastSubmittedRow, setLastSubmittedRow] = useState<number | null>(null);
  const [showHelp, setShowHelp] = useState<boolean>(false);
  const [showOutcomeModal, setShowOutcomeModal] = useState<boolean>(false);

  const messageTimerRef = useRef<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);
  const outcomeTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string, duration = 2200) => {
    setStatusMessage(msg);
    if (messageTimerRef.current !== null) {
      window.clearTimeout(messageTimerRef.current);
    }
    messageTimerRef.current = window.setTimeout(() => {
      setStatusMessage('');
      messageTimerRef.current = null;
    }, duration);
  }, []);

  const triggerShake = useCallback(() => {
    setInvalidShake(true);
    if (shakeTimerRef.current !== null) {
      window.clearTimeout(shakeTimerRef.current);
    }
    shakeTimerRef.current = window.setTimeout(() => {
      setInvalidShake(false);
      shakeTimerRef.current = null;
    }, 360);
  }, []);

  // Sync dark mode class on <html> and persist preference
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem(STORAGE_KEYS.theme, darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  // Persist wordLength, stats, muted
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.length, String(wordLength));
    } catch {
      // Ignore storage errors
    }
  }, [wordLength]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.stats, JSON.stringify(stats));
    } catch {
      // Ignore storage errors
    }
  }, [stats]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.muted, muted ? '1' : '0');
    } catch {
      // Ignore storage errors
    }
  }, [muted]);

  // Sync body dataset state for deterministic state verification
  useEffect(() => {
    document.body.dataset.state =
      phase === 'title' ? 'title' : phase === 'playing' ? 'playing' : 'gameover';
  }, [phase]);

  // Cleanup pending timers on unmount
  useEffect(() => {
    return () => {
      if (messageTimerRef.current !== null) window.clearTimeout(messageTimerRef.current);
      if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);
      if (outcomeTimerRef.current !== null) window.clearTimeout(outcomeTimerRef.current);
    };
  }, []);

  const startRound = useCallback(
    (nextLength: WordLength) => {
      if (outcomeTimerRef.current !== null) {
        window.clearTimeout(outcomeTimerRef.current);
        outcomeTimerRef.current = null;
      }
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      setWordLength(nextLength);
      setTarget((prevTarget) =>
        pickRandomTarget(
          nextLength,
          prevTarget.length === nextLength ? prevTarget : undefined
        )
      );
      setGuesses([]);
      setCurrentGuess('');
      setHintIndices([]);
      setHintsUsed(0);
      setStatusMessage('');
      setInvalidShake(false);
      setLastSubmittedRow(null);
      setShowOutcomeModal(false);
      setPhase('playing');
    },
    []
  );

  const handleSelectLengthOnTitle = useCallback((len: WordLength) => {
    setWordLength(len);
    setTarget(pickRandomTarget(len));
  }, []);

  const handleStartFromTitle = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setGuesses([]);
    setCurrentGuess('');
    setHintIndices([]);
    setHintsUsed(0);
    setStatusMessage('');
    setInvalidShake(false);
    setLastSubmittedRow(null);
    setShowOutcomeModal(false);
    setPhase('playing');
  }, []);

  const handleSwitchModeInGame = useCallback(
    (nextLength: WordLength) => {
      if (nextLength === wordLength && phase === 'playing') return;
      startRound(nextLength);
    },
    [wordLength, phase, startRound]
  );

  const handleRequestHint = useCallback(() => {
    if (phase !== 'playing') return;
    const nextIdx = pickHintIndex(target, guesses, hintIndices);
    if (nextIdx === null) {
      showToast('All letters are already revealed');
      return;
    }
    const updatedHints = [...hintIndices, nextIdx];
    setHintIndices(updatedHints);
    setHintsUsed((h) => h + 1);
    playHintChime(muted);
    showToast(`Hint: ${target[nextIdx]} is in position ${nextIdx + 1}`);
  }, [phase, target, guesses, hintIndices, muted, showToast]);

  const submitCurrentGuess = useCallback(() => {
    if (phase !== 'playing') return;

    if (currentGuess.length < wordLength) {
      playInvalidBuzz(muted);
      triggerShake();
      showToast(`Enter ${wordLength} letters`);
      return;
    }

    if (!isValidGuessWord(currentGuess, wordLength)) {
      playInvalidBuzz(muted);
      triggerShake();
      showToast('Not in English word list');
      return;
    }

    const rowIdx = guesses.length;
    const evaluation = evaluateGuess(currentGuess, target);
    const nextGuesses = [...guesses, currentGuess];
    setGuesses(nextGuesses);
    setCurrentGuess('');
    setLastSubmittedRow(rowIdx);
    playRowReveal(muted, evaluation);

    const won = currentGuess === target;
    const lost = !won && nextGuesses.length >= MAX_ATTEMPTS;

    if (won || lost) {
      const nextPhase: GamePhase = won ? 'won' : 'lost';
      setPhase(nextPhase);
      setStats((prev) =>
        recordGameResult(prev, wordLength, won, nextGuesses.length, hintsUsed)
      );
      outcomeTimerRef.current = window.setTimeout(() => {
        if (won) {
          playWinFanfare(muted);
        } else {
          playLossTone(muted);
        }
        setShowOutcomeModal(true);
        outcomeTimerRef.current = null;
      }, 480);
    }
  }, [
    phase,
    currentGuess,
    wordLength,
    muted,
    guesses,
    target,
    hintsUsed,
    triggerShake,
    showToast,
  ]);

  const handleKeyInput = useCallback(
    (key: string) => {
      if (phase !== 'playing' || showHelp) return;

      if (key === 'ENTER') {
        submitCurrentGuess();
        return;
      }

      if (key === 'BACKSPACE') {
        if (currentGuess.length > 0) {
          setCurrentGuess((prev) => prev.slice(0, -1));
          playDeleteTick(muted);
        }
        return;
      }

      if (/^[A-Z]$/.test(key) && currentGuess.length < wordLength) {
        setCurrentGuess((prev) => prev + key);
        playKeyTick(muted);
      }
    },
    [phase, showHelp, currentGuess.length, wordLength, muted, submitCurrentGuess]
  );

  // Global physical keyboard listener
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (phase === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleStartFromTitle();
        }
        return;
      }

      if (showHelp) {
        if (e.key === 'Escape') {
          setShowHelp(false);
        }
        return;
      }

      if (phase !== 'playing') return;

      if (e.key === 'Enter') {
        e.preventDefault();
        handleKeyInput('ENTER');
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleKeyInput('BACKSPACE');
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        handleKeyInput(e.key.toUpperCase());
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, showHelp, handleStartFromTitle, handleKeyInput]);

  const keyStates = useMemo(
    () => computeKeyboardStates(guesses, target, hintIndices),
    [guesses, target, hintIndices]
  );

  const canRevealMore = useMemo(
    () => pickHintIndex(target, guesses, hintIndices) !== null,
    [target, guesses, hintIndices]
  );

  if (phase === 'title') {
    return (
      <TitleScreen
        wordLength={wordLength}
        onSelectLength={handleSelectLengthOnTitle}
        onStartGame={handleStartFromTitle}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        stats={stats}
      />
    );
  }

  return (
    <div className="min-h-screen w-full flex flex-col justify-between bg-[#F4F1EA] dark:bg-[#141312] text-[#1C1917] dark:text-[#F2EFE9] px-3 py-3 sm:px-6 sm:py-4">
      {/* Unified Perimeter Game Dock */}
      <div className="w-full max-w-2xl mx-auto flex items-center justify-between gap-2 pb-2.5 border-b border-[#D6D0C4] dark:border-[#3A3632]">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              setPhase('title');
            }}
            aria-label="Return to title screen"
            className="inline-flex items-center gap-2 rounded-lg hover:opacity-80 transition-opacity cursor-pointer shrink-0"
          >
            <RetroEmblem size="sm" />
            <span className="font-display text-lg font-bold tracking-tight whitespace-nowrap">
              Wordle
            </span>
          </button>

          {/* 4 / 5 Letter Mode Switcher */}
          <div
            role="group"
            aria-label="Word length mode"
            className="inline-flex items-center p-0.5 rounded-lg bg-[#E8E3D8] dark:bg-[#1E1C1A] border border-[#D6D0C4] dark:border-[#3A3632] shrink-0"
          >
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                handleSwitchModeInGame(4);
              }}
              aria-pressed={wordLength === 4}
              className={`px-2.5 py-1 rounded-md text-xs font-mono-tile font-bold transition-colors cursor-pointer whitespace-nowrap ${
                wordLength === 4
                  ? 'bg-[#FDFBF7] dark:bg-[#2F2B27] text-[#1C1917] dark:text-[#F2EFE9] shadow-xs'
                  : 'text-[#6B655B] dark:text-[#9E978C] hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
              }`}
            >
              4L
            </button>
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                handleSwitchModeInGame(5);
              }}
              aria-pressed={wordLength === 5}
              className={`px-2.5 py-1 rounded-md text-xs font-mono-tile font-bold transition-colors cursor-pointer whitespace-nowrap ${
                wordLength === 5
                  ? 'bg-[#FDFBF7] dark:bg-[#2F2B27] text-[#1C1917] dark:text-[#F2EFE9] shadow-xs'
                  : 'text-[#6B655B] dark:text-[#9E978C] hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
              }`}
            >
              5L
            </button>
          </div>
        </div>

        {/* Utility Icons */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              startRound(wordLength);
            }}
            aria-label="New word"
            title="New word"
            className="p-2 rounded-lg border border-[#D6D0C4] dark:border-[#3A3632] bg-[#FDFBF7] dark:bg-[#1E1C1A] hover:bg-[#EAE4D7] dark:hover:bg-[#2A2724] transition-colors cursor-pointer"
          >
            <RotateCw className="w-4 h-4" />
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              setShowHelp(true);
            }}
            aria-label="How to play"
            title="How to play"
            className="p-2 rounded-lg border border-[#D6D0C4] dark:border-[#3A3632] bg-[#FDFBF7] dark:bg-[#1E1C1A] hover:bg-[#EAE4D7] dark:hover:bg-[#2A2724] transition-colors cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              setMuted((m) => !m);
            }}
            aria-label={muted ? 'Unmute sound' : 'Mute sound'}
            title={muted ? 'Unmute sound' : 'Mute sound'}
            className="p-2 rounded-lg border border-[#D6D0C4] dark:border-[#3A3632] bg-[#FDFBF7] dark:bg-[#1E1C1A] hover:bg-[#EAE4D7] dark:hover:bg-[#2A2724] transition-colors cursor-pointer"
          >
            {muted ? (
              <VolumeX className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              setDarkMode((d) => !d);
            }}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            className="p-2 rounded-lg border border-[#D6D0C4] dark:border-[#3A3632] bg-[#FDFBF7] dark:bg-[#1E1C1A] hover:bg-[#EAE4D7] dark:hover:bg-[#2A2724] transition-colors cursor-pointer"
          >
            {darkMode ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Main Playfield */}
      <main className="flex-1 w-full max-w-2xl mx-auto flex flex-col items-center justify-center gap-3 py-2">
        <HintStrip
          target={target}
          wordLength={wordLength}
          hintIndices={hintIndices}
          canRevealMore={canRevealMore}
          onRequestHint={handleRequestHint}
          disabled={phase !== 'playing'}
        />

        {/* Fixed-height status feedback slot so grid never jumps */}
        <div
          className="h-6 flex items-center justify-center"
          role="status"
          aria-live="polite"
        >
          {statusMessage ? (
            <span className="px-3 py-0.5 rounded-md bg-[#1C1917] dark:bg-[#F2EFE9] text-[#FDFBF7] dark:text-[#141312] text-xs font-semibold tracking-wide">
              {statusMessage}
            </span>
          ) : (
            <span className="text-xs text-[#6B655B] dark:text-[#9E978C] font-mono-tile">
              Attempt {Math.min(guesses.length + 1, MAX_ATTEMPTS)}/{MAX_ATTEMPTS} · Streak {stats[wordLength].currentStreak}
            </span>
          )}
        </div>

        <GameBoard
          wordLength={wordLength}
          guesses={guesses}
          currentGuess={currentGuess}
          target={target}
          hintIndices={hintIndices}
          invalidShake={invalidShake}
          lastSubmittedRow={lastSubmittedRow}
          isGameOver={phase !== 'playing'}
        />
      </main>

      {/* Retro Mechanical Keyboard */}
      <div className="w-full max-w-2xl mx-auto pt-2 pb-1">
        <RetroKeyboard
          keyStates={keyStates}
          onKey={handleKeyInput}
          disabled={phase !== 'playing'}
        />
      </div>

      <HelpModal open={showHelp} onClose={() => setShowHelp(false)} />

      <OutcomeModal
        open={showOutcomeModal && (phase === 'won' || phase === 'lost')}
        won={phase === 'won'}
        target={target}
        wordLength={wordLength}
        attemptsUsed={guesses.length}
        hintsUsed={hintsUsed}
        modeStats={stats[wordLength]}
        onPlayAgain={() => startRound(wordLength)}
        onSwitchMode={(nextLen) => startRound(nextLen)}
      />
    </div>
  );
}
