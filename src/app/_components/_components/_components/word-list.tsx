export default function WordList({
  words,
  shouldSort,
  className,
}: {
  words: string[];
  shouldSort: boolean;
  className?: string;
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
    <div className={className}>
      <p>Discovered Words</p>
      {displayedWords.map((word) => (
        <p key={word.id} className="whitespace-pre">
          <span className="text-gray-500 select-none">{word.lineNumber}:</span>
          <span className="text-gray-700"> {word.text}</span>
        </p>
      ))}
    </div>
  );
}
