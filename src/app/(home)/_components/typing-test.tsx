"use client";

import clsx from "clsx";
import {
  type ChangeEvent,
  type FocusEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { useAppState } from "@/contexts/app-state";

interface Word {
  id: string;
  text: string;
  failedAttempts: string[];
}

export interface OnCompleteParams {
  time: number;
  words: {
    text: string;
    failedAttempts: string[];
    time: number;
    relativeEndTime: number;
  }[];
}

export function TypingTest({
  initialWords,
  onBlur,
  onComplete,
  onType,
}: {
  initialWords: string[];
  onBlur: () => void;
  onComplete: (parms: OnCompleteParams) => void;
  onType: () => void;
}) {
  const { isTyping } = useAppState();

  const inputRef = useRef<HTMLInputElement>(null);
  const currentWordRef = useRef<HTMLSpanElement>(null);
  const nextWordRef = useRef<HTMLSpanElement>(null);
  const [words, setWords] = useState<Word[]>(
    initialWords.map<Word>((word: string) => ({
      id: crypto.randomUUID(),
      text: word,
      failedAttempts: [],
    })),
  );
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [isCurrentWordFailed, setIsCurrentWordFailed] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [wordsContainerMarginTop, setWordsContainerMarginTop] = useState(0);
  const testTimeRef = useRef({
    start: 0,
    afkSumStart: 0,
    afkSum: 0,
    typingSumStart: 0,
    typingSum: 0,
  });
  const wordTimesRef = useRef(
    initialWords.map(() => ({
      typingSumStart: 0,
      typingSum: 0,
      relativeEndTime: 0,
    })),
  );
  const currentWordLineNumberRef = useRef(0);
  const maxCurrentWordLineNumber = 1;

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const onInputContainerBlurHandler = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      onBlur();
      setIsInputFocused(false);
      const now = Date.now();

      if (
        testTimeRef.current.start !== 0 &&
        testTimeRef.current.afkSumStart === 0
      ) {
        testTimeRef.current.afkSumStart = now;
      }

      if (testTimeRef.current.typingSumStart > 0) {
        testTimeRef.current.typingSum +=
          now - testTimeRef.current.typingSumStart;
        testTimeRef.current.typingSumStart = 0;
      }

      if (wordTimesRef.current[currentWordIndex].typingSumStart > 0) {
        wordTimesRef.current[currentWordIndex].typingSum +=
          now - wordTimesRef.current[currentWordIndex].typingSumStart;
        wordTimesRef.current[currentWordIndex].typingSumStart = 0;
      }
    }
  };

  const onInputContainerFocusHandler = () => {
    if (inputRef.current) {
      inputRef.current.focus();

      if (!isInputFocused) {
        setIsInputFocused(true);
      }
    }
  };

  const onInputChangeHandler = (e: ChangeEvent<HTMLInputElement>) => {
    onType();
    let newInputValue = e.currentTarget.value;

    if (newInputValue === "") {
      if (isCurrentWordFailed) {
        setIsCurrentWordFailed(false);
      }
    } else {
      const now = Date.now();

      if (testTimeRef.current.start === 0) {
        testTimeRef.current.start = now;
      }

      if (testTimeRef.current.afkSumStart !== 0) {
        testTimeRef.current.afkSum += now - testTimeRef.current.afkSumStart;
        testTimeRef.current.afkSumStart = 0;
      }

      if (testTimeRef.current.typingSumStart === 0) {
        testTimeRef.current.typingSumStart = now;
      }

      if (wordTimesRef.current[currentWordIndex].typingSumStart === 0) {
        wordTimesRef.current[currentWordIndex].typingSumStart = now;
      }

      if (newInputValue.at(-1) === " ") {
        // biome-ignore lint/style/useTemplate: compare input text to correct word + space
        if (newInputValue === words[currentWordIndex].text + " ") {
          newInputValue = "";
          wordTimesRef.current[currentWordIndex].typingSum +=
            now - wordTimesRef.current[currentWordIndex].typingSumStart;
          wordTimesRef.current[currentWordIndex].relativeEndTime =
            now - (testTimeRef.current.start + testTimeRef.current.afkSum);

          if (currentWordIndex === words.length - 1) {
            testTimeRef.current.typingSum +=
              now - testTimeRef.current.typingSumStart;

            onComplete({
              time: testTimeRef.current.typingSum,
              words: words.map((word, index) => ({
                text: word.text,
                failedAttempts: word.failedAttempts,
                time: wordTimesRef.current[index].typingSum,
                relativeEndTime: wordTimesRef.current[index].relativeEndTime,
              })),
            });
          } else {
            setCurrentWordIndex((i) => i + 1);
            setIsCurrentWordFailed(false);

            const currentWordTop = currentWordRef.current?.offsetTop || 0;
            const nextWordTop =
              nextWordRef.current?.offsetTop || currentWordTop;
            const wordTopDifference = nextWordTop - currentWordTop;

            if (wordTopDifference > 0) {
              if (
                currentWordLineNumberRef.current >= maxCurrentWordLineNumber
              ) {
                setWordsContainerMarginTop(
                  wordsContainerMarginTop - wordTopDifference,
                );
              } else {
                currentWordLineNumberRef.current += 1;
              }
            }
          }
        } else if (!isCurrentWordFailed) {
          console.log(
            `|${words[currentWordIndex].text}|`,
            `|${newInputValue}|`,
          );

          const newfailedAttempts = [
            ...words[currentWordIndex].failedAttempts,
            newInputValue,
          ];

          setIsCurrentWordFailed(true);
          setWords((prevWords: Word[]) =>
            prevWords.map((word, index) =>
              index === currentWordIndex
                ? { ...word, failedAttempts: newfailedAttempts }
                : word,
            ),
          );
        }
      }
    }

    setInputValue(newInputValue);
  };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: container for input
    <div
      className={clsx(
        { "blur-xs": !isInputFocused },
        "flex flex-col transition-[filter] select-none",
      )}
      onBlur={onInputContainerBlurHandler}
      onFocus={onInputContainerFocusHandler}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: container for input
      tabIndex={0}
    >
      <input
        type="text"
        ref={inputRef}
        value={inputValue}
        onChange={onInputChangeHandler}
        className="sr-only"
        autoCapitalize="none"
        autoComplete="off"
        autoCorrect="off"
        spellCheck="false"
      />
      <div className="h-36 overflow-hidden">
        <div
          className="flex flex-wrap gap-3 p-3"
          style={{ marginTop: `${wordsContainerMarginTop}px` }}
        >
          {words.map((word, index) => (
            <span
              key={word.id}
              className={clsx(
                {
                  "line-through":
                    word.failedAttempts.length > 0 && index < currentWordIndex,
                  "text-muted-foreground": index < currentWordIndex,
                  "text-error-foreground":
                    isCurrentWordFailed && index === currentWordIndex,
                  "underline": index === currentWordIndex,
                  "animate-opaque-underline":
                    !isTyping && isInputFocused && index === currentWordIndex,
                },
                "text-2xl",
              )}
              ref={(node) => {
                if (index === currentWordIndex) {
                  currentWordRef.current = node;
                } else if (index === currentWordIndex + 1) {
                  nextWordRef.current = node;
                } else if (currentWordIndex === words.length - 1) {
                  nextWordRef.current = null;
                }
              }}
            >
              {word.text}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
