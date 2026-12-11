"use client";

import { useEffect, useRef, useState } from "react";
import { useAppState } from "@/contexts/app-state";
import {
  useTypingTestSettings,
  WordBatchGeneratorType,
} from "@/contexts/typing-test-settings";
import TypingTestResults from "./_components/typing-results";
import { type OnCompleteParams, TypingTest } from "./_components/typing-test";
import { random, repeat, shuffle, simple } from "./_lib/word-batch-generators";

const WORD_REPEAT_COUNT_MAX = 3;
const WORD_REPEAT_COUNT_START = 3;
const WORD_REPEAT_COUNT_INCREMENT = 1;

export default function Home() {
  const { setIsTyping, isTypingTestVisible, setIsTypingTestVisible } =
    useAppState();
  const { wordPool, wordLimit, wordBatchGeneratorType } =
    useTypingTestSettings();

  const [testCountPrefix, setTestCountPrefix] = useState("");
  const [testCount, setTestCount] = useState(0);
  const [words, setWords] = useState<string[]>([]);
  const wordBatchGeneratorRef =
    useRef<Generator<string[], void, unknown>>(null);
  const wordRepeatCountsRef = useRef<Map<string, number>>(new Map());

  const sessionTime = useRef(0);
  const [testResults, setTestResults] = useState<{
    testTime: number;
    words: {
      text: string;
      timesFailed: number;
      time: number;
      relativeEndTime: number;
    }[];
  }>({ testTime: 0, words: [] });

  useEffect(() => {
    const handleMouseMove = () => {
      setIsTyping(false);
    };

    window.addEventListener("mousemove", handleMouseMove);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, [setIsTyping]);

  useEffect(() => {
    switch (wordBatchGeneratorType) {
      case WordBatchGeneratorType.RANDOM:
      case WordBatchGeneratorType.ADAPTIVE_RANDOM:
        wordBatchGeneratorRef.current = random(wordPool, wordLimit);
        break;
      case WordBatchGeneratorType.REPEAT:
        wordBatchGeneratorRef.current = repeat(wordPool, wordLimit);
        break;
      case WordBatchGeneratorType.SHUFFLE:
      case WordBatchGeneratorType.ADAPTIVE_SHUFFLE:
        wordBatchGeneratorRef.current = shuffle(wordPool, wordLimit);
        break;
      default:
        wordBatchGeneratorRef.current = simple(wordPool, wordLimit);
    }

    wordRepeatCountsRef.current = new Map();
    const updatedWords = wordBatchGeneratorRef.current.next().value || [];
    setWords(updatedWords);
    setTestCountPrefix(crypto.randomUUID());
    setTestCount(1);
  }, [wordPool, wordLimit, wordBatchGeneratorType]);

  const onTypingTestComplete = ({ time, words }: OnCompleteParams) => {
    setTestResults({
      testTime: time,
      words: words,
    });
    setIsTyping(false);
    setIsTypingTestVisible(false);
    sessionTime.current += time / 1000;

    let newWords: string[] = [];
    let missedWords: string[] = [];

    if (
      wordBatchGeneratorType === WordBatchGeneratorType.ADAPTIVE_RANDOM ||
      wordBatchGeneratorType === WordBatchGeneratorType.ADAPTIVE_SHUFFLE
    ) {
      words.forEach((word) => {
        const currentWordRepeatCount = wordRepeatCountsRef.current.get(
          word.text,
        );

        if (word.timesFailed > 0) {
          let newWordRepeatCount = WORD_REPEAT_COUNT_START;

          if (currentWordRepeatCount) {
            newWordRepeatCount = Math.min(
              currentWordRepeatCount + WORD_REPEAT_COUNT_INCREMENT,
              WORD_REPEAT_COUNT_MAX,
            );
          }

          wordRepeatCountsRef.current.set(word.text, newWordRepeatCount);
        } else if (currentWordRepeatCount) {
          const newWordRepeatCount = currentWordRepeatCount - 1;

          if (newWordRepeatCount <= 0) {
            wordRepeatCountsRef.current.delete(word.text);
          } else {
            wordRepeatCountsRef.current.set(word.text, newWordRepeatCount);
          }
        }
      });

      missedWords = [...wordRepeatCountsRef.current.keys()];
    }
    console.log(wordRepeatCountsRef.current);
    console.log(missedWords);

    if (wordBatchGeneratorRef.current) {
      newWords = wordBatchGeneratorRef.current.next(missedWords).value || [];
    }

    setWords(newWords);
    setTestCount((v) => v + 1);
  };

  return (
    <div className="flex flex-1 items-center justify-center">
      {isTypingTestVisible ? (
        <TypingTest
          key={`${testCountPrefix}:${testCount}`}
          initialWords={words}
          onBlur={() => setIsTyping(false)}
          onComplete={onTypingTestComplete}
          onType={() => setIsTyping(true)}
        />
      ) : (
        <TypingTestResults
          testTime={testResults.testTime}
          sessionTime={sessionTime.current}
          words={testResults.words}
          onClickNextTest={() => setIsTypingTestVisible(true)}
        />
      )}
    </div>
  );
}
