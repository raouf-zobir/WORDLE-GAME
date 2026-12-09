import { MAX_ATTEMPTS, WordLength, evaluateGuess } from '../game/engine';

interface GameBoardProps {
  wordLength: WordLength;
  guesses: string[];
  currentGuess: string;
  target: string;
  hintIndices: number[];
  invalidShake: boolean;
  lastSubmittedRow: number | null;
  isGameOver: boolean;
}

export function GameBoard({
  wordLength,
  guesses,
  currentGuess,
  target,
  hintIndices,
  invalidShake,
  lastSubmittedRow,
  isGameOver,
}: GameBoardProps) {
  const hintSet = new Set(hintIndices);
  const gridColsClass = wordLength === 4 ? 'grid-cols-4 max-w-[272px] sm:max-w-[300px]' : 'grid-cols-5 max-w-[336px] sm:max-w-[372px]';

  return (
    <div
      className="w-full flex flex-col items-center justify-center gap-2 select-none"
      role="region"
      aria-label={`${wordLength}-letter word grid`}
      data-testid="word-grid"
    >
      {Array.from({ length: MAX_ATTEMPTS }).map((_, rowIndex) => {
        const isSubmitted = rowIndex < guesses.length;
        const isCurrent = !isGameOver && rowIndex === guesses.length;
        const rowGuess = isSubmitted
          ? guesses[rowIndex]
          : isCurrent
            ? currentGuess
            : '';
        const evaluation = isSubmitted ? evaluateGuess(rowGuess, target) : null;
        const shouldFlip = isSubmitted && lastSubmittedRow === rowIndex;
        const shouldShake = isCurrent && invalidShake;

        return (
          <div
            key={rowIndex}
            data-testid={`grid-row-${rowIndex}`}
            className={`w-full grid ${gridColsClass} gap-2 ${
              shouldShake ? 'animate-row-shake' : ''
            }`}
          >
            {Array.from({ length: wordLength }).map((__, colIndex) => {
              const char = rowGuess[colIndex] ?? '';
              const status = evaluation ? evaluation[colIndex] : null;
              const isHintGhost =
                isCurrent && !char && hintSet.has(colIndex);
              const displayChar = char || (isHintGhost ? target[colIndex] : '');
              const isActiveCursor =
                isCurrent && colIndex === currentGuess.length;

              let tileClasses =
                'bg-[#FDFBF7] dark:bg-[#1E1C1A] text-[#1C1917] dark:text-[#F2EFE9] border-2 border-[#D6D0C4] dark:border-[#3A3632]';

              if (status === 'correct') {
                tileClasses =
                  'bg-[#2E7D32] text-white border-2 border-[#1E5622] border-b-4';
              } else if (status === 'present') {
                tileClasses =
                  'bg-[#E5A91A] text-[#1A1714] border-2 border-[#B8830A] border-b-4';
              } else if (status === 'absent') {
                tileClasses =
                  'bg-[#78716C] dark:bg-[#4A4641] text-white border-2 border-[#57534E] dark:border-[#35322E] border-b-4';
              } else if (char) {
                tileClasses =
                  'bg-[#FDFBF7] dark:bg-[#262320] text-[#1C1917] dark:text-[#F2EFE9] border-2 border-[#1C1917] dark:border-[#8A8377] border-b-4 animate-tile-pop';
              } else if (isActiveCursor) {
                tileClasses =
                  'bg-[#FDFBF7] dark:bg-[#1E1C1A] text-[#1C1917] dark:text-[#F2EFE9] border-2 border-[#1D4ED8] dark:border-[#60A5FA]';
              }

              const ariaLabel = status
                ? `Row ${rowIndex + 1} column ${colIndex + 1}: ${char}, ${
                    status === 'correct'
                      ? 'correct spot'
                      : status === 'present'
                        ? 'wrong spot'
                        : 'not in word'
                  }`
                : char
                  ? `Row ${rowIndex + 1} column ${colIndex + 1}: ${char}`
                  : isHintGhost
                    ? `Row ${rowIndex + 1} column ${colIndex + 1}: hint ${displayChar}`
                    : `Row ${rowIndex + 1} column ${colIndex + 1}: empty`;

              const statusGlyph =
                status === 'correct'
                  ? '✓'
                  : status === 'present'
                    ? '⇄'
                    : null;

              return (
                <div
                  key={colIndex}
                  data-testid={`tile-${rowIndex}-${colIndex}`}
                  data-status={status ?? (char ? 'filled' : 'empty')}
                  aria-label={ariaLabel}
                  style={
                    shouldFlip
                      ? { animationDelay: `${colIndex * 65}ms` }
                      : undefined
                  }
                  className={`relative aspect-square rounded-lg flex items-center justify-center font-mono-tile text-2xl sm:text-3xl font-bold transition-colors ${tileClasses} ${
                    shouldFlip ? 'animate-tile-flip' : ''
                  }`}
                >
                  <span className={isHintGhost ? 'opacity-30' : ''}>
                    {displayChar}
                  </span>
                  {statusGlyph && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-1 right-1.5 text-[10px] leading-none font-sans font-bold opacity-80"
                    >
                      {statusGlyph}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
