import { Lightbulb } from 'lucide-react';
import { WordLength } from '../game/engine';

interface HintStripProps {
  target: string;
  wordLength: WordLength;
  hintIndices: number[];
  canRevealMore: boolean;
  onRequestHint: () => void;
  disabled: boolean;
}

export function HintStrip({
  target,
  wordLength,
  hintIndices,
  canRevealMore,
  onRequestHint,
  disabled,
}: HintStripProps) {
  const hintSet = new Set(hintIndices);

  return (
    <div className="w-full max-w-md mx-auto flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#EAE4D7]/80 dark:bg-[#1E1C1A] border border-[#D6D0C4] dark:border-[#3A3632]">
      {/* Hint letter slots */}
      <div className="flex items-center gap-1.5" aria-label="Revealed hint letters">
        {Array.from({ length: wordLength }).map((_, idx) => {
          const isHinted = hintSet.has(idx);
          const letter = isHinted ? target[idx] : '';
          return (
            <div
              key={idx}
              data-testid={`hint-slot-${idx}`}
              aria-label={
                isHinted
                  ? `Hint position ${idx + 1}: ${letter}`
                  : `Hint position ${idx + 1}: hidden`
              }
              className={`w-8 h-9 sm:w-9 sm:h-10 rounded-md flex items-center justify-center font-mono-tile text-sm sm:text-base font-bold transition-colors ${
                isHinted
                  ? 'bg-[#1D4ED8] dark:bg-[#2563EB] text-white border-b-2 border-[#1E3A8A]'
                  : 'bg-[#FDFBF7]/70 dark:bg-[#141312] text-[#8A8377] dark:text-[#6B655B] border border-dashed border-[#C7C0B2] dark:border-[#3A3632]'
              }`}
            >
              {isHinted ? letter : '·'}
            </div>
          );
        })}
      </div>

      {/* Infinite Hint trigger + counter */}
      <div className="flex items-center gap-2.5 shrink-0">
        {hintIndices.length > 0 && (
          <span className="text-xs font-mono-tile text-[#5C574F] dark:text-[#ABA499] whitespace-nowrap">
            {hintIndices.length}/{wordLength}
          </span>
        )}
        <button
          type="button"
          onClick={(e) => {
            e.currentTarget.blur();
            onRequestHint();
          }}
          disabled={disabled || !canRevealMore}
          aria-label={
            canRevealMore
              ? 'Reveal a letter hint (unlimited)'
              : 'All letters already revealed'
          }
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
            disabled || !canRevealMore
              ? 'bg-[#D6D0C4] dark:bg-[#2A2724] text-[#6B655B] dark:text-[#78716C] cursor-not-allowed'
              : 'bg-[#1D4ED8] dark:bg-[#2563EB] text-white border-b-3 border-[#1E3A8A] hover:bg-[#1E40AF] dark:hover:bg-[#1D4ED8] active:translate-y-0.5 cursor-pointer'
          }`}
        >
          <Lightbulb className="w-4 h-4 shrink-0" />
          <span>{canRevealMore ? 'Hint · ∞' : 'All Shown'}</span>
        </button>
      </div>
    </div>
  );
}
