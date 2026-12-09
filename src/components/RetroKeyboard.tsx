import { CornerDownLeft, Delete } from 'lucide-react';
import { KEYBOARD_ROWS, LetterStatus } from '../game/engine';

interface RetroKeyboardProps {
  keyStates: Record<string, LetterStatus>;
  onKey: (key: string) => void;
  disabled: boolean;
}

export function RetroKeyboard({
  keyStates,
  onKey,
  disabled,
}: RetroKeyboardProps) {
  const remainingCount = 26 - Object.values(keyStates).filter((s) => s === 'absent').length;

  return (
    <div
      className="w-full max-w-lg mx-auto flex flex-col gap-1.5 sm:gap-2 select-none"
      role="group"
      aria-label={`Retro keyboard, ${remainingCount} active letters remaining`}
      data-testid="retro-keyboard"
    >
      {KEYBOARD_ROWS.map((row, rowIdx) => (
        <div
          key={rowIdx}
          className="flex items-center justify-center gap-1 sm:gap-1.5"
        >
          {row.map((key) => {
            const isAction = key === 'ENTER' || key === 'BACKSPACE';
            const status = !isAction ? keyStates[key] : undefined;

            // Delete used incorrect (grey / absent) letters from the keyboard,
            // leaving an inert recessed mechanical socket so QWERTY spacing stays steady.
            if (!isAction && status === 'absent') {
              return (
                <div
                  key={key}
                  data-testid={`key-deleted-${key}`}
                  aria-hidden="true"
                  className="flex-1 max-w-[44px] h-12 sm:h-13 rounded-lg border border-dashed border-[#D6D0C4]/75 dark:border-[#3A3632]/75 bg-[#EAE4D7]/45 dark:bg-[#191715]/70"
                />
              );
            }

            let keyClasses =
              'bg-[#FDFBF7] dark:bg-[#2A2724] text-[#1C1917] dark:text-[#F2EFE9] border border-[#D6D0C4] dark:border-[#3A3632] border-b-3 border-b-[#B8B0A0] dark:border-b-[#11100F] hover:bg-[#EAE4D7] dark:hover:bg-[#35312D]';

            if (status === 'correct') {
              keyClasses =
                'bg-[#2E7D32] text-white border border-[#1E5622] border-b-3 border-b-[#164019] hover:bg-[#276B2B]';
            } else if (status === 'present') {
              keyClasses =
                'bg-[#E5A91A] text-[#1A1714] border border-[#B8830A] border-b-3 border-b-[#946804] hover:bg-[#D49B12]';
            } else if (key === 'ENTER') {
              keyClasses =
                'bg-[#1C1917] dark:bg-[#F2EFE9] text-[#FDFBF7] dark:text-[#141312] border border-[#1C1917] dark:border-[#F2EFE9] border-b-3 border-b-black dark:border-b-[#B8B0A0] hover:opacity-90';
            }

            const widthClass = isAction
              ? 'px-2.5 sm:px-3.5 min-w-[54px] sm:min-w-[68px]'
              : 'flex-1 max-w-[44px]';

            return (
              <button
                key={key}
                type="button"
                disabled={disabled}
                onClick={() => onKey(key)}
                data-testid={`key-${key}`}
                aria-label={
                  key === 'ENTER'
                    ? 'Submit guess'
                    : key === 'BACKSPACE'
                      ? 'Delete letter'
                      : status
                        ? `${key}, ${status === 'correct' ? 'correct spot' : 'wrong spot'}`
                        : key
                }
                className={`h-12 sm:h-13 rounded-lg font-mono-tile text-sm sm:text-base font-bold flex items-center justify-center transition-all active:translate-y-0.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1C1917] dark:focus-visible:outline-[#F2EFE9] ${widthClass} ${keyClasses}`}
              >
                {key === 'BACKSPACE' ? (
                  <Delete className="w-5 h-5" />
                ) : key === 'ENTER' ? (
                  <span className="inline-flex items-center gap-1 text-xs font-sans font-bold tracking-wide">
                    <CornerDownLeft className="w-3.5 h-3.5 hidden sm:inline" />
                    ENTER
                  </span>
                ) : (
                  key
                )}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
