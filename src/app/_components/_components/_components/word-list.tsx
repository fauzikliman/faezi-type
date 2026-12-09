export default function WordList({
  words,
  shouldSort,
}: {
  words: string[];
  shouldSort: boolean;
}) {
  const lineNumberSize = String(words.length).length;
  const displayedWords = (shouldSort ? words.toSorted() : words).map(
    (word, index) => ({
      id: crypto.randomUUID(),
      lineNumber: String(index + 1).padStart(lineNumberSize, " "),
      text: word,
    }),
  );

  return (
    <div className="flex h-full flex-col">
      <p>{words.length} Discovered Words</p>
      <div className="relative flex-1">
        <div className="absolute inset-0 overflow-auto">
          {displayedWords.map((word) => (
            <p key={word.id} className="whitespace-pre">
              <span className="text-gray-500 select-none">
                {word.lineNumber}:
              </span>
              <span className="text-gray-700"> {word.text}</span>
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
