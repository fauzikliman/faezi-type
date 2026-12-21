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
    <div className="flex h-full flex-col gap-2">
      <p className="text-xs">{words.length} words detected</p>
      <div className="relative flex-1">
        <div
          className="absolute inset-0 overflow-auto rounded-sm border border-line p-2"
          tabIndex={-1}
        >
          {displayedWords.map((word) => (
            <p key={word.id} className="whitespace-pre">
              <span className="text-modal-muted-foreground select-none">
                {word.lineNumber}:
              </span>
              <span> {word.text}</span>
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
