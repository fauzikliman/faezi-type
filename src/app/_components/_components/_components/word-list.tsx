import {
  type UIEvent,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

const WINDOW_BUFFER_SIZE = 40;
const WINDOW_TRANSITION_BUFFER_SIZE = 5;

export default function WordList({
  words,
  shouldSort,
}: {
  words: string[];
  shouldSort: boolean;
}) {
  const [wordItemBegIndex, setWordItemBegIndex] = useState(0);
  const [windowSize, setWindowSize] = useState(1);
  const [wordElementHeight, setWordElementHeight] = useState(0);

  const wordsOuterContainerRef = useRef<HTMLDivElement>(null);
  const wordsContainerRef = useRef<HTMLDivElement>(null);

  const lineNumberSize = String(words.length).length;
  const wordItems = words.map((word, index) => ({
    id: index,
    lineNumber: "",
    text: word,
  }));

  if (shouldSort) {
    wordItems.sort((a, b) => {
      if (a.text === b.text) {
        return 0;
      }

      return a.text < b.text ? 1 : 0;
    });
  }

  wordItems.forEach((word, index) => {
    word.lineNumber = String(index + 1).padStart(lineNumberSize, " ");
  });

  const getDisplayedWords = () => {
    const begIndex =
      wordItemBegIndex >= wordItems.length ? 0 : wordItemBegIndex;
    const endIndex = begIndex + windowSize + WINDOW_BUFFER_SIZE * 2;

    return wordItems.slice(begIndex, endIndex);
  };

  const configureVirtualWindow = useEffectEvent(() => {
    const wordElement = document.getElementById("0");
    const newWordElementHeight = wordElement
      ? wordElement.getBoundingClientRect().height
      : 0;

    if (newWordElementHeight <= 0) {
      return;
    }

    const wordsOuterContainerElement = wordsOuterContainerRef.current;
    const newWordsOuterContainerElementHeight = wordsOuterContainerElement
      ? wordsOuterContainerElement.getBoundingClientRect().height
      : 0;

    const wordsContainerElement = wordsContainerRef.current;

    if (wordsContainerElement) {
      wordsContainerElement.style.height = `${newWordElementHeight * wordItems.length}px`;
    }

    const newWindowSize = Math.ceil(
      newWordsOuterContainerElementHeight / newWordElementHeight,
    );

    setWindowSize(newWindowSize);
    setWordElementHeight(newWordElementHeight);
  });

  const onScrollHandler = (event: UIEvent<HTMLDivElement>) => {
    const { scrollTop } = event.currentTarget;
    const scrollBottom = scrollTop + windowSize * wordElementHeight;

    const wordItemEndIndex =
      wordItemBegIndex + windowSize + WINDOW_BUFFER_SIZE * 2;

    const scrollTopDifference =
      scrollTop - wordItemBegIndex * wordElementHeight;
    const scrollBottomDifference =
      wordItemEndIndex * wordElementHeight - scrollBottom;

    const windowTransitionBufferHeight =
      WINDOW_TRANSITION_BUFFER_SIZE * wordElementHeight;

    if (
      wordItemBegIndex > 0 &&
      scrollTopDifference <= windowTransitionBufferHeight
    ) {
      const newWordItemBegIndex =
        Math.floor(scrollTop / wordElementHeight) - WINDOW_BUFFER_SIZE;

      setWordItemBegIndex(Math.max(newWordItemBegIndex, 0));
    } else if (
      wordItemEndIndex < wordItems.length - 1 &&
      scrollBottomDifference <= windowTransitionBufferHeight
    ) {
      const newWordItemBegIndex =
        Math.ceil(scrollTop / wordElementHeight) - WINDOW_BUFFER_SIZE;

      setWordItemBegIndex(Math.max(newWordItemBegIndex, 0));
    }
  };

  useLayoutEffect(() => {
    const resizeObserver = new ResizeObserver((_) => {
      configureVirtualWindow();
    });

    const wordsOuterContainerElement = wordsOuterContainerRef.current;

    if (wordsOuterContainerElement) {
      resizeObserver.observe(wordsOuterContainerElement, { box: "border-box" });
    }

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: virtual window should be re-configured when words size changes
  useLayoutEffect(configureVirtualWindow, [words.length]);

  return (
    <div className="flex h-full flex-col gap-2">
      <p className="px-1 text-xs">{words.length} words detected</p>
      <div className="relative flex-1">
        <div
          className="absolute inset-0 overflow-auto rounded-sm border border-line p-2 [overflow-anchor:none]"
          tabIndex={-1}
          ref={wordsOuterContainerRef}
          onScroll={onScrollHandler}
        >
          <div ref={wordsContainerRef} className="relative">
            {getDisplayedWords().map((word, index) => (
              <p
                key={word.id}
                id={String(word.id)}
                className="absolute whitespace-pre"
                style={{
                  top: `${(wordItemBegIndex + index) * wordElementHeight}px`,
                }}
              >
                <span className="text-modal-muted-foreground select-none">
                  {word.lineNumber}:
                </span>
                <span> {word.text}</span>
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
