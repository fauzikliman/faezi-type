import {
  autoTheme,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  RechartsThemeProvider,
  Scatter,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const round = (number: number) => {
  return Math.round((number + Number.EPSILON) * 100) / 100;
};

const formatNumberToHundredths = (number: number): string => {
  return (Math.round((number + Number.EPSILON) * 100) / 100).toFixed(2);
};

export default function TypingTestResults({
  testTime,
  sessionTime,
  words,
  onClickNextTest,
}: {
  testTime: number;
  sessionTime: number;
  words: {
    text: string;
    timesFailed: number;
    time: number;
    relativeEndTime: number;
  }[];
  onClickNextTest: () => void;
}) {
  const totalCharacters = words.map((word) => word.text).join(" ").length + 1;
  const wpm = totalCharacters / 5 / (testTime / 1000 / 60);
  const acc =
    (words.filter((word) => word.timesFailed === 0).length / words.length) *
    100;

  let runningCharacterCount = 0;
  const data = words.map((word) => {
    runningCharacterCount += word.text.length + 1;

    return {
      text: word.text,
      timesFailed: word.timesFailed > 0 ? word.timesFailed : null,
      relativeEndTime: round(word.relativeEndTime / 1000),
      individualWpm: round(
        (word.text.length + 1) / 5 / (word.time / 1000 / 60),
      ),
      runningWpm: round(
        runningCharacterCount / 5 / (word.relativeEndTime / 1000 / 60),
      ),
    };
  });

  data.unshift({
    text: "",
    timesFailed: null,
    relativeEndTime: 0,
    individualWpm: 0,
    runningWpm: 0,
  });

  console.log(data);
  return (
    <div className="flex w-full flex-col gap-4">
      <div className={"h-80"}>
        <RechartsThemeProvider value={autoTheme}>
          <ComposedChart
            style={{
              width: "100%",
              height: "100%",
            }}
            data={data}
          >
            <CartesianGrid />
            <YAxis yAxisId="left" width="auto" niceTicks="auto" />
            <YAxis
              yAxisId="right"
              width="auto"
              niceTicks="snap125"
              orientation="right"
            />
            <XAxis dataKey="relativeEndTime" />
            <Line yAxisId="left" type="monotone" dataKey="individualWpm" />
            <Line yAxisId="left" type="monotone" dataKey="runningWpm" />
            <Scatter
              yAxisId="right"
              type="monotone"
              dataKey="timesFailed"
              fill="#ED4337"
            />
            <Tooltip />
            <Legend position="top" offset={20} />
          </ComposedChart>
        </RechartsThemeProvider>
      </div>
      <div className="flex justify-between">
        <div className="flex flex-col gap-2">
          <div>
            <span>{formatNumberToHundredths(wpm)}</span>
            <span>wpm</span>
          </div>
          <div>
            <span>{formatNumberToHundredths(acc)}</span>
            <span>%</span>
          </div>
        </div>
        <div>
          <div>
            <span>Session: {formatNumberToHundredths(sessionTime)}</span>
            <span>s</span>
          </div>
          <div>
            <button type="button" onClick={onClickNextTest}>
              Next Test {">"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
