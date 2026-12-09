import { RotateCcw, X } from 'lucide-react';
import { MAX_ATTEMPTS, ModeStats, WordLength } from '../game/engine';

interface HelpModalProps {
  open: boolean;
  onClose: () => void;
}

export function HelpModal({ open, onClose }: HelpModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55"
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-modal-title"
    >
      <div className="w-full max-w-md rounded-xl bg-[#FDFBF7] dark:bg-[#1E1C1A] text-[#1C1917] dark:text-[#F2EFE9] border-2 border-[#1C1917] dark:border-[#4A4641] p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 id="help-modal-title" className="font-display text-xl font-bold">
            How to Play
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close instructions"
            className="p-2 rounded-lg hover:bg-[#EAE4D7] dark:hover:bg-[#2A2724] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-[#5C574F] dark:text-[#ABA499] mb-4 leading-relaxed">
          Guess the hidden English word in {MAX_ATTEMPTS} tries. Switch between 4-letter and 5-letter modes anytime.
        </p>

        <div className="space-y-3 mb-5 text-sm">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-md bg-[#2E7D32] text-white border-b-2 border-[#1E5622] flex items-center justify-center font-mono-tile font-bold shrink-0">
              W
            </span>
            <p className="text-[#1C1917] dark:text-[#F2EFE9]">
              <strong>Green:</strong> Letter is in the word and in the right place.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-md bg-[#E5A91A] text-[#1A1714] border-b-2 border-[#B8830A] flex items-center justify-center font-mono-tile font-bold shrink-0">
              O
            </span>
            <p className="text-[#1C1917] dark:text-[#F2EFE9]">
              <strong>Yellow:</strong> Letter is in the word, but in the wrong place.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-md bg-[#78716C] dark:bg-[#4A4641] text-white border-b-2 border-[#57534E] flex items-center justify-center font-mono-tile font-bold shrink-0">
              R
            </span>
            <p className="text-[#1C1917] dark:text-[#F2EFE9]">
              <strong>Grey:</strong> Letter is not in the word and is removed from the keyboard.
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-[#D6D0C4] dark:border-[#3A3632] text-sm text-[#5C574F] dark:text-[#ABA499] space-y-2 mb-5">
          <p>
            <strong className="text-[#1C1917] dark:text-[#F2EFE9]">Infinite Hints:</strong>{' '}
            Click <strong>Hint · ∞</strong> whenever you want to reveal an unguessed letter in its exact slot.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 px-4 rounded-lg bg-[#1C1917] dark:bg-[#F2EFE9] text-[#FDFBF7] dark:text-[#141312] font-semibold text-sm hover:opacity-95 cursor-pointer"
        >
          Back to Game
        </button>
      </div>
    </div>
  );
}

interface OutcomeModalProps {
  open: boolean;
  won: boolean;
  target: string;
  wordLength: WordLength;
  attemptsUsed: number;
  hintsUsed: number;
  modeStats: ModeStats;
  onPlayAgain: () => void;
  onSwitchMode: (nextLength: WordLength) => void;
}

export function OutcomeModal({
  open,
  won,
  target,
  wordLength,
  attemptsUsed,
  hintsUsed,
  modeStats,
  onPlayAgain,
  onSwitchMode,
}: OutcomeModalProps) {
  if (!open) return null;

  const otherLength: WordLength = wordLength === 4 ? 5 : 4;
  const winPct =
    modeStats.played > 0
      ? Math.round((modeStats.wins / modeStats.played) * 100)
      : 0;
  const maxBucket = Math.max(1, ...modeStats.distribution);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55"
      role="dialog"
      aria-modal="true"
      aria-labelledby="outcome-modal-title"
    >
      <div className="w-full max-w-md rounded-xl bg-[#FDFBF7] dark:bg-[#1E1C1A] text-[#1C1917] dark:text-[#F2EFE9] border-2 border-[#1C1917] dark:border-[#4A4641] p-6">
        <div className="text-center mb-5">
          <div className="text-xs font-medium text-[#6B655B] dark:text-[#ABA499] mb-1">
            {wordLength}-Letter Mode
          </div>
          <h2
            id="outcome-modal-title"
            className="font-display text-2xl sm:text-3xl font-extrabold mb-3"
          >
            {won ? 'Word Solved' : 'Out of Guesses'}
          </h2>
          <div className="inline-flex items-center gap-1.5" aria-label={`Answer: ${target}`}>
            {target.split('').map((ch, idx) => (
              <span
                key={idx}
                className={`w-10 h-10 rounded-md flex items-center justify-center font-mono-tile text-lg font-bold border-b-2 ${
                  won
                    ? 'bg-[#2E7D32] text-white border-[#1E5622]'
                    : 'bg-[#1C1917] dark:bg-[#F2EFE9] text-[#FDFBF7] dark:text-[#141312] border-black dark:border-[#B8B0A0]'
                }`}
              >
                {ch}
              </span>
            ))}
          </div>
        </div>

        {/* Tabular summary stats */}
        <div className="grid grid-cols-3 gap-2.5 mb-5">
          <div className="p-3 rounded-lg bg-[#F4F1EA] dark:bg-[#141312] border border-[#D6D0C4] dark:border-[#3A3632] text-center">
            <div className="font-mono-tile text-xl font-bold">
              {won ? `${attemptsUsed}/${MAX_ATTEMPTS}` : `X/${MAX_ATTEMPTS}`}
            </div>
            <div className="text-xs text-[#6B655B] dark:text-[#9E978C]">Tries</div>
          </div>
          <div className="p-3 rounded-lg bg-[#F4F1EA] dark:bg-[#141312] border border-[#D6D0C4] dark:border-[#3A3632] text-center">
            <div className="font-mono-tile text-xl font-bold">{hintsUsed}</div>
            <div className="text-xs text-[#6B655B] dark:text-[#9E978C]">Hints</div>
          </div>
          <div className="p-3 rounded-lg bg-[#F4F1EA] dark:bg-[#141312] border border-[#D6D0C4] dark:border-[#3A3632] text-center">
            <div className="font-mono-tile text-xl font-bold">
              {modeStats.currentStreak}
            </div>
            <div className="text-xs text-[#6B655B] dark:text-[#9E978C]">
              Streak ({winPct}%)
            </div>
          </div>
        </div>

        {/* Guess distribution */}
        <div className="mb-6">
          <div className="text-xs font-semibold text-[#5C574F] dark:text-[#ABA499] mb-2">
            Guess Distribution ({modeStats.played} Played · Best Streak {modeStats.bestStreak})
          </div>
          <div className="space-y-1.5">
            {modeStats.distribution.map((count, i) => {
              const widthPct = Math.max(8, Math.round((count / maxBucket) * 100));
              const isCurrentRow = won && attemptsUsed === i + 1;
              return (
                <div key={i} className="flex items-center gap-2 text-xs font-mono-tile">
                  <span className="w-3 text-right text-[#6B655B] dark:text-[#9E978C]">
                    {i + 1}
                  </span>
                  <div className="flex-1 bg-[#EAE4D7] dark:bg-[#141312] rounded h-5 overflow-hidden">
                    <div
                      style={{ width: `${count === 0 ? 8 : widthPct}%` }}
                      className={`h-full px-2 flex items-center justify-end font-bold text-xs ${
                        isCurrentRow
                          ? 'bg-[#2E7D32] text-white'
                          : count > 0
                            ? 'bg-[#78716C] dark:bg-[#4A4641] text-white'
                            : 'bg-transparent text-[#6B655B] dark:text-[#78716C]'
                      }`}
                    >
                      {count}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            data-start="true"
            onClick={onPlayAgain}
            className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-[#1C1917] dark:bg-[#F2EFE9] text-[#FDFBF7] dark:text-[#141312] font-semibold text-sm border-b-3 border-black dark:border-[#B8B0A0] hover:opacity-95 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Play Again</span>
          </button>
          <button
            type="button"
            onClick={() => onSwitchMode(otherLength)}
            className="py-3 px-4 rounded-lg bg-[#EAE4D7] dark:bg-[#2A2724] text-[#1C1917] dark:text-[#F2EFE9] border border-[#D6D0C4] dark:border-[#3A3632] font-semibold text-sm hover:bg-[#DFD8C8] dark:hover:bg-[#35312D] cursor-pointer whitespace-nowrap"
          >
            Switch to {otherLength} Letters
          </button>
        </div>
      </div>
    </div>
  );
}
