"use client";

import { useEffect, useRef, useState } from "react";
import {
  useTypingTestSettings,
  WordBatchGeneratorType,
} from "@/contexts/typing-test-settings";
import { type OnCompleteParams, TypingTest } from "./_components/typing-test";
import { random, repeat, shuffle, simple } from "./_lib/word-batch-generators";

const WORD_REPEAT_COUNT_MAX = 3;
const WORD_REPEAT_COUNT_START = 3;
const WORD_REPEAT_COUNT_INCREMENT = 1;

export default function Home() {
  const { wordPool, wordLimit, wordBatchGeneratorType } =
    useTypingTestSettings();

  const [testCountPrefix, setTestCountPrefix] = useState("");
  const [testCount, setTestCount] = useState(0);
  const [words, setWords] = useState<string[]>([]);
  const wordBatchGeneratorRef =
    useRef<Generator<string[], void, unknown>>(null);
  const wordRepeatCountsRef = useRef<Map<string, number>>(new Map());
  const sessionTime = useRef(0);

  const onTypingTestComplete = ({ time, words }: OnCompleteParams) => {
    const totalCharacters = words.map((word) => word.text).join(" ").length + 1;
    const wpm = (totalCharacters / 5 / (time / 1000)) * 60;
    const wpms = words.map(
      (word) => ((word.text.length + 1) / 5 / (word.time / 1000)) * 60,
    );
    const acc =
      words.filter((word) => word.timesFailed === 0).length / words.length;

    sessionTime.current += time / 1000;
    console.log(`${testCountPrefix}:${testCount}`, sessionTime.current);
    console.log(
      time / 1000,
      words.reduce((sum: number, word) => sum + word.time, 0),
      wpm,
      wpms.reduce((sum, wpm) => sum + wpm) / wpms.length,
      acc,
    );
    console.log(wpms);
    console.log(words);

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

  return (
    <div className="flex flex-1 items-center justify-center">
      <TypingTest
        key={`${testCountPrefix}:${testCount}`}
        initialWords={words}
        onComplete={onTypingTestComplete}
      />
    </div>
  );
}
