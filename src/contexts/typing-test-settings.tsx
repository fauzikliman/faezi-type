"use client";

import {
  createContext,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
  use,
  useState,
} from "react";
import english5k from "@/data/word-pools/english-5k.json";

export enum WordPoolType {
  CUSTOM,
  ENGLISH_5K,
  CASE_SENSITIVE_PANGRAM,
}

export enum WordBatchGeneratorType {
  SIMPLE,
  REPEAT,
  SHUFFLE,
  RANDOM,
  CARRYOVER_SHUFFLE,
  CARRYOVER_RANDOM,
}

export const WORD_POOL_DISPLAYS: Map<WordPoolType, string> = new Map([
  [WordPoolType.CUSTOM, "Custom"],
  [WordPoolType.ENGLISH_5K, "English 5k"],
  [WordPoolType.CASE_SENSITIVE_PANGRAM, "Case Sensitive Pangram"],
]);

export const WORD_BATCH_GENERATOR_DISPLAYS: Map<
  WordBatchGeneratorType,
  string
> = new Map([
  [WordBatchGeneratorType.CARRYOVER_RANDOM, "Carryover Random"],
  [WordBatchGeneratorType.CARRYOVER_SHUFFLE, "Carryover Shuffle"],
  [WordBatchGeneratorType.RANDOM, "Random"],
  [WordBatchGeneratorType.REPEAT, "Repeat"],
  [WordBatchGeneratorType.SHUFFLE, "Shuffle"],
  [WordBatchGeneratorType.SIMPLE, "Simple"],
]);

interface TypingTestSettings {
  wordPoolType: WordPoolType;
  setWordPoolType: Dispatch<SetStateAction<WordPoolType>>;
  wordPool: string[];
  setWordPool: Dispatch<SetStateAction<string[]>>;
  wordLimit: number;
  setWordLimit: Dispatch<SetStateAction<number>>;
  wordBatchGeneratorType: WordBatchGeneratorType;
  setWordBatchGeneratorType: Dispatch<SetStateAction<WordBatchGeneratorType>>;
}

const TypingTestSettingsContext = createContext<TypingTestSettings | null>(
  null,
);

export function TypingTestSettingsProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [wordPoolType, setWordPoolType] = useState<WordPoolType>(
    WordPoolType.ENGLISH_5K,
  );
  const [wordPool, setWordPool] = useState<string[]>(english5k.words);
  const [wordLimit, setWordLimit] = useState<number>(50);
  const [wordBatchGeneratorType, setWordBatchGeneratorType] =
    useState<WordBatchGeneratorType>(WordBatchGeneratorType.SHUFFLE);

  return (
    <TypingTestSettingsContext
      value={{
        wordPoolType,
        setWordPoolType,
        wordPool,
        setWordPool,
        wordLimit,
        setWordLimit,
        wordBatchGeneratorType,
        setWordBatchGeneratorType,
      }}
    >
      {children}
    </TypingTestSettingsContext>
  );
}

export function useTypingTestSettings() {
  const typingTestSettings = use(TypingTestSettingsContext);

  if (typingTestSettings === null) {
    throw new Error("Invalid TypingTestSettings");
  }

  return typingTestSettings;
}
