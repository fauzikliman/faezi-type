import clsx from "clsx";
import {
  type ChangeEvent,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";
import {
  useTypingTestSettings,
  WordBatchGeneratorType,
  WordPoolType,
} from "@/contexts/typing-test-settings";
import caseSensitivePangram from "@/data/word-pools/case-sensitive-pangram.json";
import english5k from "@/data/word-pools/english-5k.json";
import ChevronDownIcon from "@/icons/chevron-down-icon";
import Modal from "./_components/modal";
import WordList from "./_components/word-list";

const WORD_POOL_OPTIONS: { display: string; value: WordPoolType }[] = [
  { display: "Custom", value: WordPoolType.CUSTOM },
  { display: "English 5k", value: WordPoolType.ENGLISH_5K },
  {
    display: "Case Sensitive Pangram",
    value: WordPoolType.CASE_SENSITIVE_PANGRAM,
  },
];

const WORD_BATCH_GENERATOR_OPTIONS: {
  display: string;
  value: WordBatchGeneratorType;
}[] = [
  {
    display: "Adaptive Random",
    value: WordBatchGeneratorType.ADAPTIVE_RANDOM,
  },
  {
    display: "Adaptive Shuffle",
    value: WordBatchGeneratorType.ADAPTIVE_SHUFFLE,
  },
  { display: "Random", value: WordBatchGeneratorType.RANDOM },
  { display: "Repeat", value: WordBatchGeneratorType.REPEAT },
  { display: "Shuffle", value: WordBatchGeneratorType.SHUFFLE },
  { display: "Simple", value: WordBatchGeneratorType.SIMPLE },
];

function normalize(word: string): string[] {
  const trimmedWord = word.trim();

  if (trimmedWord === "") {
    return [];
  }

  return trimmedWord.split(/\s+/);
}

export function Settings({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const {
    wordPoolType,
    setWordPoolType,
    wordPool,
    setWordPool,
    wordLimit,
    setWordLimit,
    wordBatchGeneratorType,
    setWordBatchGeneratorType,
  } = useTypingTestSettings();

  const [wordPoolTypeInputValue, setWordPoolTypeInputValue] =
    useState<WordPoolType>(wordPoolType);
  const [wordPoolInputValue, setWordPoolInputValue] = useState<string>(
    wordPool.join(" "),
  );
  const [wordLimitInputValue, setWordLimitInputValue] = useState<string>(
    String(wordLimit),
  );
  const [
    wordBatchGeneratorTypeInputValue,
    setWordBatchGeneratorTypeInputValue,
  ] = useState<WordBatchGeneratorType>(wordBatchGeneratorType);

  const [isWordLimitValid, setIsWordLimitValid] = useState(true);

  const [normalizedWordPoolInputValue, setNormalizedWordPoolValue] = useState<
    string[]
  >(normalize(wordPoolInputValue));
  const timeoutId = useRef<NodeJS.Timeout>(null);

  useEffect(() => {
    if (timeoutId.current !== null) {
      clearTimeout(timeoutId.current);
    }

    timeoutId.current = setTimeout(
      () => setNormalizedWordPoolValue(normalize(wordPoolInputValue)),
      2000,
    );
  }, [wordPoolInputValue]);

  const initInputs = useEffectEvent(() => {
    setWordPoolTypeInputValue(wordPoolType);
    setWordPoolInputValue(wordPool.join(" "));
    setWordLimitInputValue(String(wordLimit));
    setWordBatchGeneratorTypeInputValue(wordBatchGeneratorType);
    setIsWordLimitValid(true);
  });

  useEffect(() => {
    if (isOpen) {
      initInputs();
    }
  }, [isOpen]);

  const onSaveClickHandler = () => {
    setWordPoolType(wordPoolTypeInputValue);
    setWordPool(normalize(wordPoolInputValue));
    setWordLimit(Number(wordLimitInputValue));
    setWordBatchGeneratorType(wordBatchGeneratorTypeInputValue);

    onClose();
  };

  const onWordPoolTypeChangeHandler = (
    event: ChangeEvent<HTMLSelectElement>,
  ) => {
    const newWordPoolTypeInputValue = Number(
      event.currentTarget.value,
    ) as WordPoolType;
    setWordPoolTypeInputValue(newWordPoolTypeInputValue);

    switch (newWordPoolTypeInputValue) {
      case WordPoolType.ENGLISH_5K:
        setWordPoolInputValue(english5k.words.join(" "));
        break;
      case WordPoolType.CASE_SENSITIVE_PANGRAM:
        setWordPoolInputValue(caseSensitivePangram.words.join(" "));
        break;
    }
  };

  const onWordLimitInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const newInputValue = event.currentTarget.value;

    setIsWordLimitValid(Number(newInputValue) > 0);
    setWordLimitInputValue(newInputValue);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Settings"
      footer={
        <>
          <button
            type="button"
            onClick={onSaveClickHandler}
            disabled={!isWordLimitValid}
            className={clsx(
              {
                "cursor-pointer hover:bg-primary-hover": isWordLimitValid,
                "opacity-50": !isWordLimitValid,
              },
              "rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors",
            )}
          >
            Save Changes
          </button>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-md bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground transition-colors hover:bg-secondary-hover"
          >
            Cancel
          </button>
        </>
      }
      width="container"
      height="h-full"
    >
      <div className="flex flex-1 gap-4">
        <div className="w-55">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <p className="px-1 text-xs">Word Pool:</p>
              <div className="relative flex items-center">
                <select
                  className="peer w-full rounded-sm border px-2 py-1"
                  value={wordPoolTypeInputValue}
                  onChange={onWordPoolTypeChangeHandler}
                >
                  {WORD_POOL_OPTIONS.map((option) => (
                    <option
                      className="px-2 py-1"
                      key={option.display}
                      value={option.value}
                    >
                      {option.display}
                    </option>
                  ))}
                </select>
                <ChevronDownIcon
                  className="pointer-events-none absolute right-1 h-5 w-5 stroke-icon peer-open:rotate-180"
                  strokeWidth={1}
                />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <p className="px-1 text-xs">Word Generator:</p>
              <div className="relative flex items-center">
                <select
                  className="peer w-full rounded-sm border px-2 py-1"
                  value={wordBatchGeneratorTypeInputValue}
                  onChange={(e) =>
                    setWordBatchGeneratorTypeInputValue(
                      Number(e.currentTarget.value) as WordBatchGeneratorType,
                    )
                  }
                >
                  {WORD_BATCH_GENERATOR_OPTIONS.map((option) => (
                    <option
                      className="px-2 py-1"
                      key={option.display}
                      value={option.value}
                    >
                      {option.display}
                    </option>
                  ))}
                </select>
                <ChevronDownIcon
                  className="pointer-events-none absolute right-1 h-5 w-5 stroke-icon peer-open:rotate-180"
                  strokeWidth={1}
                />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <p className="px-1 text-xs">Word Limit:</p>
              <input
                className="rounded-sm bg-input px-2 py-1"
                type="number"
                value={wordLimitInputValue}
                onChange={onWordLimitInputChange}
              />
              {!isWordLimitValid && (
                <span className="text-sm text-error-foreground">
                  Must be greater than 0!
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="relative flex-1">
          <textarea
            className="absolute inset-0 w-full resize-none rounded-sm border bg-input p-4"
            value={wordPoolInputValue}
            onChange={(e) => setWordPoolInputValue(e.currentTarget.value)}
            disabled={wordPoolTypeInputValue !== WordPoolType.CUSTOM}
          />
        </div>
        <div className="w-55">
          <WordList words={normalizedWordPoolInputValue} shouldSort={false} />
        </div>
      </div>
    </Modal>
  );
}
