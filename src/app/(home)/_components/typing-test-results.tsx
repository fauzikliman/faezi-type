import { formatToHoursMinutesSeconds, round } from "@/lib/format-number";
import Chart from "./_components/chart";
import TypedWords from "./_components/typed-words";

export default function TypingTestResults({
  testNumber,
  sessionTime,
  testTime,
  words,
  carryoverWords,
  wordPoolType,
  wordPoolSize,
  wordBatchGeneratorType,
  wordLimit,
  onNextTestClick,
}: {
  testNumber: number;
  sessionTime: number;
  testTime: number;
  words: {
    text: string;
    failedAttempts: string[];
    time: number;
    relativeEndTime: number;
  }[];
  carryoverWords: Map<string, number>;
  wordPoolType: string;
  wordPoolSize: number;
  wordBatchGeneratorType: string;
  wordLimit: number;
  onNextTestClick: () => void;
}) {
  const totalCharacters = words.map((word) => word.text).join(" ").length + 1;
  const wpm = totalCharacters / 5 / (testTime / 1000 / 60);
  const acc =
    (words.filter((word) => word.failedAttempts.length === 0).length /
      words.length) *
    100;

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex justify-around text-4xl">
        <div>
          <span>{round(wpm).toFixed(2)}</span>
          <span>wpm</span>
        </div>
        <div>
          <span>{round(acc).toFixed(2)}</span>
          <span>%</span>
        </div>
      </div>
      <div className={"h-80"}>
        <Chart testTime={testTime} words={words} />
      </div>
      <div className="flex flex-col gap-2">
        <div className="flex flex-row-reverse">
          <span className="mr-4">
            Session: {formatToHoursMinutesSeconds(sessionTime)}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="ml-4">Test #{testNumber}</span>
          <button
            className="cursor-pointer rounded px-4 py-2 transition-colors hover:bg-primary hover:text-primary-foreground"
            type="button"
            onClick={onNextTestClick}
          >
            Next Test {">"}
          </button>
        </div>
        <div className="flex flex-col px-2 py-1">
          <div className="flex justify-between">
            <span className="px-2 text-sm text-muted-foreground">
              {wordPoolType} ({wordPoolSize}), {wordBatchGeneratorType},{" "}
              {wordLimit} words
            </span>
            {carryoverWords.size > 0 && (
              <p className="px-2 text-sm text-muted-foreground">
                {carryoverWords.size} Carryover{carryoverWords.size > 1 && "s"}
              </p>
            )}
          </div>
          <TypedWords
            typedWords={words.map((word) => ({
              text: word.text,
              failedAttempts: word.failedAttempts,
            }))}
            carryoverWords={carryoverWords}
            onHoveredWordIndexChange={() => {}}
          />
        </div>
      </div>
    </div>
  );
}
