export type WordBatchGenerator = Generator<
  string[],
  void,
  string[] | undefined
>;

export function* simple(
  wordPool: readonly string[],
  batchSize: number,
): WordBatchGenerator {
  for (let i = 0; i < wordPool.length; i += batchSize) {
    yield wordPool.slice(i, i + batchSize);
  }
}

export function* repeat(
  wordPool: readonly string[],
  batchSize: number,
): WordBatchGenerator {
  let wordPoolIndex = 0;

  while (true) {
    const words: string[] = [];

    while (words.length < batchSize) {
      words.push(wordPool[wordPoolIndex]);
      wordPoolIndex = (wordPoolIndex + 1) % wordPool.length;
    }

    yield words;
  }
}

function shuffleInPlace(words: string[]): void {
  for (let i = words.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [words[i], words[j]] = [words[j], words[i]];
  }
}

export function* shuffle(
  wordPool: readonly string[],
  batchSize: number,
): WordBatchGenerator {
  const shuffledWordPool = [...wordPool];
  shuffleInPlace(shuffledWordPool);

  let shuffledWordPoolIndex = 0;
  let includedWordPool: string[] = [];

  while (true) {
    const words: string[] = [];
    shuffleInPlace(includedWordPool);

    for (let i = 0; i < includedWordPool.length && i < batchSize; i++) {
      words.push(includedWordPool[i]);
    }

    while (words.length < batchSize) {
      words.push(shuffledWordPool[shuffledWordPoolIndex]);
      shuffledWordPoolIndex++;

      if (shuffledWordPoolIndex >= shuffledWordPool.length) {
        shuffledWordPoolIndex = 0;
        shuffleInPlace(shuffledWordPool);
      }
    }

    shuffleInPlace(words);
    includedWordPool = [...((yield words) ?? [])];
  }
}

export function* random(
  wordPool: string[],
  batchSize: number,
): WordBatchGenerator {
  let includedWordPool: string[] = [];

  while (true) {
    const words: string[] = [];
    shuffleInPlace(includedWordPool);

    for (let i = 0; i < includedWordPool.length && i < batchSize; i++) {
      words.push(includedWordPool[i]);
    }

    while (words.length < batchSize) {
      words.push(wordPool[Math.floor(Math.random() * wordPool.length)]);
    }

    shuffleInPlace(words);
    includedWordPool = [...((yield words) ?? [])];
  }
}
