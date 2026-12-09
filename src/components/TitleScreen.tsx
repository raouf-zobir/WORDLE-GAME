import { Moon, Sun, Play } from 'lucide-react';
import { PlayerStats, WordLength } from '../game/engine';
import { RetroEmblem } from './RetroEmblem';

interface TitleScreenProps {
  wordLength: WordLength;
  onSelectLength: (length: WordLength) => void;
  onStartGame: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  stats: PlayerStats;
}

const LOGO_TILES = [
  { letter: 'W', state: 'correct' as const },
  { letter: 'O', state: 'absent' as const },
  { letter: 'R', state: 'present' as const },
  { letter: 'D', state: 'correct' as const },
  { letter: 'L', state: 'present' as const },
  { letter: 'E', state: 'correct' as const },
];

export function TitleScreen({
  wordLength,
  onSelectLength,
  onStartGame,
  darkMode,
  onToggleDarkMode,
  stats,
}: TitleScreenProps) {
  const activeStats = stats[wordLength];

  return (
    <main className="min-h-screen w-full flex flex-col justify-between px-6 py-6 sm:px-10 sm:py-8 bg-[#F4F1EA] dark:bg-[#141312] text-[#1C1917] dark:text-[#F2EFE9]">
      {/* Minimal corner utility bar */}
      <div className="w-full max-w-4xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <RetroEmblem size="sm" />
          <span className="font-display text-lg font-bold tracking-tight whitespace-nowrap shrink-0">
            Wordle
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleDarkMode}
          aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-[#D6D0C4] dark:border-[#3A3632] bg-[#FDFBF7] dark:bg-[#1E1C1A] text-sm font-medium hover:bg-[#EAE4D7] dark:hover:bg-[#2A2724] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1917] dark:focus-visible:outline-[#F2EFE9]"
        >
          {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          <span>{darkMode ? 'Light' : 'Dark'}</span>
        </button>
      </div>

      {/* Centered Retro Hardware Showcase */}
      <section className="w-full max-w-xl mx-auto my-auto py-8 flex flex-col items-center text-center">
        {/* Static Retro WORDLE Tile Logo */}
        <div
          className="flex items-center justify-center gap-2 sm:gap-2.5 mb-7"
          aria-hidden="true"
        >
          {LOGO_TILES.map((tile, idx) => {
            const colorClass =
              tile.state === 'correct'
                ? 'bg-[#2E7D32] text-white border-[#1E5622]'
                : tile.state === 'present'
                  ? 'bg-[#E5A91A] text-[#1A1714] border-[#B8830A]'
                  : 'bg-[#78716C] dark:bg-[#4A4641] text-white border-[#57534E] dark:border-[#35322E]';
            return (
              <div
                key={idx}
                className={`w-11 h-11 sm:w-14 sm:h-14 rounded-lg border-b-4 flex items-center justify-center font-mono-tile text-xl sm:text-2xl font-bold select-none ${colorClass}`}
              >
                {tile.letter}
              </div>
            );
          })}
        </div>

        <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-balance mb-3">
          Retro English Word Puzzle
        </h1>
        <p className="text-base sm:text-lg text-[#5C574F] dark:text-[#ABA499] max-w-md mb-8 leading-relaxed">
          Guess the hidden English word in six tries. Choose 4 or 5 letters, use unlimited on-demand hints anytime, and clear dead letters off your keyboard.
        </p>

        {/* Word Length Segmented Selector */}
        <div className="w-full max-w-sm mb-6">
          <div className="text-xs font-medium text-[#6B655B] dark:text-[#9E978C] mb-2">
            Word Length
          </div>
          <div
            role="group"
            aria-label="Choose word length"
            className="grid grid-cols-2 gap-2 p-1.5 rounded-xl bg-[#E8E3D8] dark:bg-[#1E1C1A] border border-[#D6D0C4] dark:border-[#3A3632]"
          >
            <button
              type="button"
              onClick={() => onSelectLength(4)}
              aria-pressed={wordLength === 4}
              className={`py-2.5 px-4 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1917] dark:focus-visible:outline-[#F2EFE9] ${
                wordLength === 4
                  ? 'bg-[#FDFBF7] dark:bg-[#2F2B27] text-[#1C1917] dark:text-[#F2EFE9] border-b-2 border-[#B8B0A0] dark:border-[#11100F]'
                  : 'text-[#5C574F] dark:text-[#9E978C] hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
              }`}
            >
              4 Letters
            </button>
            <button
              type="button"
              onClick={() => onSelectLength(5)}
              aria-pressed={wordLength === 5}
              className={`py-2.5 px-4 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1917] dark:focus-visible:outline-[#F2EFE9] ${
                wordLength === 5
                  ? 'bg-[#FDFBF7] dark:bg-[#2F2B27] text-[#1C1917] dark:text-[#F2EFE9] border-b-2 border-[#B8B0A0] dark:border-[#11100F]'
                  : 'text-[#5C574F] dark:text-[#9E978C] hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
              }`}
            >
              5 Letters
            </button>
          </div>
        </div>

        {/* Primary Start CTA */}
        <button
          type="button"
          data-start="true"
          onClick={onStartGame}
          className="inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl bg-[#1C1917] dark:bg-[#F2EFE9] text-[#FDFBF7] dark:text-[#141312] font-semibold text-base border-b-4 border-[#000000] dark:border-[#C2BDB2] hover:opacity-95 active:translate-y-0.5 transition-all cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1917] dark:focus-visible:outline-[#F2EFE9]"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>Start {wordLength}-Letter Game</span>
        </button>

        {/* Quiet inline stats summary if user has played this mode */}
        {activeStats.played > 0 && (
          <div className="mt-5 flex items-center gap-3 text-xs text-[#6B655B] dark:text-[#9E978C] font-mono-tile">
            <span>{activeStats.played} Played</span>
            <span aria-hidden="true">·</span>
            <span>
              {Math.round((activeStats.wins / activeStats.played) * 100)}% Win
            </span>
            <span aria-hidden="true">·</span>
            <span>Streak {activeStats.currentStreak}</span>
          </div>
        )}
      </section>

      {/* Single flat borderless control hint line */}
      <footer className="w-full max-w-4xl mx-auto text-center text-xs text-[#6B655B] dark:text-[#9E978C]">
        Type A–Z · Enter Submit · Backspace Delete · Click Hint for ∞ Letters
      </footer>
    </main>
  );
}
