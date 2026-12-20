import clsx from "clsx";
import type { MouseEvent } from "react";

export default function TypedWords({
  typedWords,
  carryoverWords,
  onHoveredWordIndexChange,
}: {
  typedWords: { text: string; failedAttempts: string[] }[];
  carryoverWords: Map<string, number>;
  onHoveredWordIndexChange: (index: number) => void;
}) {
  const words = typedWords.map((word, index) => ({
    id: index,
    text: word.text,
    failedAttempts: word.failedAttempts,
    carryoverAppearanceCount: carryoverWords.get(word.text) || 0,
  }));

  const onMouseEnter = (event: MouseEvent<HTMLDivElement>) => {
    onHoveredWordIndexChange(Number(event.currentTarget.id));
  };

  const onMouseLeave = () => {
    onHoveredWordIndexChange(-1);
  };

  return (
    <div className="flex flex-wrap">
      {words.map((word) => (
        // biome-ignore lint/a11y/noStaticElementInteractions: for hovering over the word
        <div
          key={word.id}
          id={String(word.id)}
          className={clsx(
            {
              "hover:bg-word-hover":
                word.carryoverAppearanceCount > 0 ||
                word.failedAttempts.length > 0,
            },
            "relative cursor-default rounded-sm px-2",
          )}
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
        >
          <span
            className={clsx(
              {
                "text-error-foreground": word.failedAttempts.length > 0,
                "font-bold": carryoverWords.get(word.text),
              },
              "peer",
            )}
          >
            {word.text}
          </span>
          {(word.carryoverAppearanceCount > 0 ||
            word.failedAttempts.length > 0) && (
            <div className="absolute top-full left-1/2 z-10 mt-2 hidden min-w-75 -translate-x-1/2 flex-col divide-y divide-line rounded-sm border border-line bg-popover px-4 text-popover-foreground shadow-sm peer-hover:flex">
              {word.carryoverAppearanceCount > 0 && (
                <div className="flex justify-between py-2">
                  <span className="text-popover-muted-foreground">
                    Upcoming Appearances
                  </span>
                  <span>{word.carryoverAppearanceCount}</span>
                </div>
              )}
              {word.failedAttempts.length > 0 && (
                <div className="flex flex-col gap-1 py-2">
                  <span className="text-popover-muted-foreground">
                    Failed Attempts
                  </span>
                  {word.failedAttempts.map((failedAttempt, index) => (
                    <div
                      key={crypto.randomUUID()}
                      className="flex justify-between"
                    >
                      <span className="text-popover-muted-foreground">
                        {index + 1}.
                      </span>
                      <span className="text-error-foreground">
                        {failedAttempt}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
