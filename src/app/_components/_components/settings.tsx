import { type ChangeEvent, useEffect, useRef, useState } from "react";
import {
  useTypingTestSettings,
  WordBatchGeneratorType,
  WordPoolType,
} from "@/contexts/typing-test-settings";
import caseSensitivePangram from "@/data/word-pools/case-sensitive-pangram.json";
import english5k from "@/data/word-pools/english-5k.json";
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
  const [wordLimitInputValue, setWordLimitInputValue] =
    useState<number>(wordLimit);
  const [
    wordBatchGeneratorTypeInputValue,
    setWordBatchGeneratorTypeInputValue,
  ] = useState<WordBatchGeneratorType>(wordBatchGeneratorType);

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

  const onSaveClickHandler = () => {
    setWordPoolType(wordPoolTypeInputValue);
    setWordPool(normalize(wordPoolInputValue));
    setWordLimit(wordLimitInputValue);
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
            className="cursor-pointer rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
          >
            Save Changes
          </button>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100"
          >
            Cancel
          </button>
        </>
      }
      width="container"
      height="h-full"
    >
      <div className="flex flex-1">
        <div className="">
          <div className="">
            <div className="">
              <div className="flex justify-between">
                <span>Word Pool:</span>
                <select
                  value={wordPoolTypeInputValue}
                  onChange={onWordPoolTypeChangeHandler}
                  className="text-right focus:outline-none"
                >
                  {WORD_POOL_OPTIONS.map((option) => (
                    <option key={option.display} value={option.value}>
                      {option.display}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-between">
                <span>Word Batch Generator:</span>
                <select
                  value={wordBatchGeneratorTypeInputValue}
                  onChange={(e) =>
                    setWordBatchGeneratorTypeInputValue(
                      Number(e.currentTarget.value) as WordBatchGeneratorType,
                    )
                  }
                  className="text-right focus:outline-none"
                >
                  {WORD_BATCH_GENERATOR_OPTIONS.map((option) => (
                    <option key={option.display} value={option.value}>
                      {option.display}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex justify-between gap-2">
              <span>Number of words:</span>
              <input
                type="number"
                value={wordLimitInputValue}
                onChange={(e) =>
                  setWordLimitInputValue(Number(e.currentTarget.value))
                }
              />
            </div>
          </div>
        </div>
        <div className="flex flex-1 gap-4">
          <div className="relative flex-1">
            <textarea
              value={wordPoolInputValue}
              onChange={(e) => setWordPoolInputValue(e.currentTarget.value)}
              disabled={wordPoolTypeInputValue !== WordPoolType.CUSTOM}
              className="absolute inset-0 w-full resize-none p-2"
            />
          </div>
          <div className="relative w-60">
            <WordList
              className="absolute inset-0 overflow-auto"
              words={normalizedWordPoolInputValue}
              shouldSort={false}
            />
          </div>
        </div>
      </div>
    </Modal>
  );
}
