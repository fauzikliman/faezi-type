"use client";

import { useEffect, useRef, useState } from "react";
import { useAppState } from "@/contexts/app-state";
import {
  useTypingTestSettings,
  WORD_BATCH_GENERATOR_DISPLAYS,
  WORD_POOL_DISPLAYS,
  WordBatchGeneratorType,
} from "@/contexts/typing-test-settings";
import { type OnCompleteParams, TypingTest } from "./_components/typing-test";
import TypingTestResults from "./_components/typing-test-results";
import { random, repeat, shuffle, simple } from "./_lib/word-batch-generators";

const CARRYOVER_APPEARANCE_COUNT_MAX = 3;
const CARRYOVER_APPEARANCE_COUNT_START = 3;
const CARRYOVER_APPEARANCE_COUNT_INCREMENT = 1;

export default function Home() {
  const { setIsTyping, isTypingTestVisible, setIsTypingTestVisible } =
    useAppState();
  const { wordPoolType, wordPool, wordLimit, wordBatchGeneratorType } =
    useTypingTestSettings();

  const [testCountPrefix, setTestCountPrefix] = useState("");
  const [testCount, setTestCount] = useState(0);
  const [words, setWords] = useState<string[]>([]);
  const wordBatchGeneratorRef =
    useRef<Generator<string[], void, unknown>>(null);
  const carryoverWordsRef = useRef<Map<string, number>>(new Map());

  const sessionTimeRef = useRef(0);
  const [testResults, setTestResults] = useState<{
    testNumber: number;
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
  }>({
    testNumber: 0,
    testTime: 0,
    words: [],
    carryoverWords: new Map(),
    wordPoolType: "",
    wordPoolSize: 0,
    wordBatchGeneratorType: "",
    wordLimit: 0,
  });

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
      case WordBatchGeneratorType.CARRYOVER_RANDOM:
        wordBatchGeneratorRef.current = random(wordPool, wordLimit);
        break;
      case WordBatchGeneratorType.REPEAT:
        wordBatchGeneratorRef.current = repeat(wordPool, wordLimit);
        break;
      case WordBatchGeneratorType.SHUFFLE:
      case WordBatchGeneratorType.CARRYOVER_SHUFFLE:
        wordBatchGeneratorRef.current = shuffle(wordPool, wordLimit);
        break;
      default:
        wordBatchGeneratorRef.current = simple(wordPool, wordLimit);
    }

    carryoverWordsRef.current = new Map();
    const updatedWords = wordBatchGeneratorRef.current.next().value || [];
    setWords(updatedWords);
    setTestCountPrefix(crypto.randomUUID());
    setTestCount(1);
  }, [wordPool, wordLimit, wordBatchGeneratorType]);

  const onTypingTestComplete = ({ time, words }: OnCompleteParams) => {
    setIsTyping(false);
    setIsTypingTestVisible(false);
    sessionTimeRef.current += time;

    let missedWords: string[] = [];

    if (
      wordBatchGeneratorType === WordBatchGeneratorType.CARRYOVER_RANDOM ||
      wordBatchGeneratorType === WordBatchGeneratorType.CARRYOVER_SHUFFLE
    ) {
      words.forEach((word) => {
        const currentCarryoverAppearanceCount = carryoverWordsRef.current.get(
          word.text,
        );

        if (word.failedAttempts.length > 0) {
          let newCarryoverAppearanceCount = CARRYOVER_APPEARANCE_COUNT_START;

          if (currentCarryoverAppearanceCount) {
            newCarryoverAppearanceCount = Math.min(
              currentCarryoverAppearanceCount +
                CARRYOVER_APPEARANCE_COUNT_INCREMENT,
              CARRYOVER_APPEARANCE_COUNT_MAX,
            );
          }

          carryoverWordsRef.current.set(word.text, newCarryoverAppearanceCount);
        } else if (currentCarryoverAppearanceCount) {
          const newCarryoverAppearanceCount =
            currentCarryoverAppearanceCount - 1;

          if (newCarryoverAppearanceCount <= 0) {
            carryoverWordsRef.current.delete(word.text);
          } else {
            carryoverWordsRef.current.set(
              word.text,
              newCarryoverAppearanceCount,
            );
          }
        }
      });

      missedWords = [...carryoverWordsRef.current.keys()];
    }
    console.log("carryoverWordsRef", carryoverWordsRef.current);

    setTestResults({
      testNumber: testCount,
      testTime: time,
      words: words,
      carryoverWords: new Map(carryoverWordsRef.current),
      wordPoolType: WORD_POOL_DISPLAYS.get(wordPoolType) || "UNDEFINED",
      wordPoolSize: wordPool.length,
      wordBatchGeneratorType:
        WORD_BATCH_GENERATOR_DISPLAYS.get(wordBatchGeneratorType) ||
        "UNDEFINED",
      wordLimit: wordLimit,
    });
    let newWords: string[] = [];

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
          testNumber={testResults.testNumber}
          sessionTime={sessionTimeRef.current}
          testTime={testResults.testTime}
          words={testResults.words}
          carryoverWords={testResults.carryoverWords}
          wordPoolType={testResults.wordPoolType}
          wordPoolSize={testResults.wordPoolSize}
          wordBatchGeneratorType={testResults.wordBatchGeneratorType}
          wordLimit={testResults.wordLimit}
          onNextTestClick={() => setIsTypingTestVisible(true)}
        />
      )}
    </div>
  );
}
