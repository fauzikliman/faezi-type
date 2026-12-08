export type WordBatchGenerator = Generator<string[], void, unknown>;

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

export function* shuffle(
  wordPool: readonly string[],
  batchSize: number,
): WordBatchGenerator {
  const shuffleInPlace = (words: string[]) => {
    for (let i = words.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [words[i], words[j]] = [words[j], words[i]];
    }
  };

  const shuffledWordPool = [...wordPool];
  shuffleInPlace(shuffledWordPool);

  let shuffledWordPoolIndex = 0;

  while (true) {
    const words: string[] = [];

    while (words.length < batchSize) {
      words.push(shuffledWordPool[shuffledWordPoolIndex]);
      shuffledWordPoolIndex++;

      if (shuffledWordPoolIndex >= shuffledWordPool.length) {
        shuffledWordPoolIndex = 0;
        shuffleInPlace(shuffledWordPool);
      }
    }

    yield words;
  }
}

export function* random(
  wordPool: string[],
  batchSize: number,
): WordBatchGenerator {
  while (true) {
    const words: string[] = [];

    while (words.length < batchSize) {
      words.push(wordPool[Math.floor(Math.random() * wordPool.length)]);
    }

    yield words;
  }
}
