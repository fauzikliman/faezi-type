"use client";

import { useEffect, useRef, useState } from "react";
import {
  useTypingTestSettings,
  WordBatchGeneratorType,
} from "@/contexts/typing-test-settings";
import { type OnCompleteParams, TypingTest } from "./_components/typing-test";
import { random, repeat, shuffle, simple } from "./_lib/word-batch-generators";

export default function Home() {
  const { wordPool, wordLimit, wordBatchGeneratorType } =
    useTypingTestSettings();

  const [testCount, setTestCount] = useState(0);
  const [words, setWords] = useState<string[]>([]);
  const wordBatchGeneratorRef =
    useRef<Generator<string[], void, unknown>>(null);
  const sessionTime = useRef(0);

  const onTypingTestComplete = ({ time, words }: OnCompleteParams) => {
    const totalCharacters = words.map((word) => word.text).join(" ").length + 1;
    const wpm = (totalCharacters / 5 / (time / 1000)) * 60;
    const wpms = words.map(
      (word) => ((word.text.length + 1) / 5 / (word.time / 1000)) * 60,
    );
    const acc =
      words.filter((word) => word.timesFailed === 0).length / words.length;

    setTestCount(testCount + 1);

    let newWords: string[] = [];

    if (wordBatchGeneratorRef.current) {
      newWords = wordBatchGeneratorRef.current.next().value || [];
    }

    setWords(newWords);
    sessionTime.current += time / 1000;

    console.log(testCount, sessionTime.current);
    console.log(
      time / 1000,
      words.reduce((sum: number, word) => sum + word.time, 0),
      wpm,
      wpms.reduce((sum, wpm) => sum + wpm) / wpms.length,
      acc,
    );
    console.log(wpms);
    console.log(words);
  };

  useEffect(() => {
    switch (wordBatchGeneratorType) {
      case WordBatchGeneratorType.RANDOM:
        wordBatchGeneratorRef.current = random(wordPool, wordLimit);
        break;
      case WordBatchGeneratorType.REPEAT:
        wordBatchGeneratorRef.current = repeat(wordPool, wordLimit);
        break;
      case WordBatchGeneratorType.SHUFFLE:
        wordBatchGeneratorRef.current = shuffle(wordPool, wordLimit);
        break;
      default:
        wordBatchGeneratorRef.current = simple(wordPool, wordLimit);
    }

    const updatedWords = wordBatchGeneratorRef.current.next().value || [];
    setWords(updatedWords);
    setTestCount((tc) => tc + 1);
  }, [wordPool, wordLimit, wordBatchGeneratorType]);

  return (
    <div className="flex flex-1 items-center justify-center">
      <TypingTest
        key={testCount}
        initialWords={words}
        onComplete={onTypingTestComplete}
      />
    </div>
  );
}
