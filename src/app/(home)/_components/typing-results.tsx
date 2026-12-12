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

const formatToHoursMinutesSeconds = (time: number): string => {
  const secsDivisor = 1000; // secs
  const minsDivisor = 1000 * 60; // secs -> mins
  const hrsDivisor = 1000 * 60 * 60; // secs -> mins -> hrs

  const secs = Math.floor(time / secsDivisor);
  const mins = Math.floor(time / minsDivisor);
  const hrs = Math.floor(time / hrsDivisor);

  let formattedTime = "";

  if (secs > 0) {
    formattedTime = `${secs % 60}s`;
  }

  if (mins > 0) {
    formattedTime = `${mins % 60}m ${formattedTime}`;
  }

  if (hrs > 0) {
    formattedTime = `${hrs}h ${formattedTime}`;
  }

  return formattedTime;
};

const calculateXAxisTicks = (endValue: number): number[] => {
  const baseTickIntervals = [1, 2, 3, 5];
  const baseTickIntervalMultiplier = 10;
  const maxTickCount = 30;

  let smallestTickCountDifference = maxTickCount;
  let tickMultiplier = 1;
  let calculatedTickInterval = 0;

  while (calculatedTickInterval === 0) {
    for (const baseTickInterval of baseTickIntervals) {
      const tickInterval = baseTickInterval * tickMultiplier;
      const tickCount = endValue / tickInterval;
      const tickCountDifference = maxTickCount - tickCount;

      if (
        tickCountDifference <= smallestTickCountDifference &&
        tickCountDifference >= 0
      ) {
        smallestTickCountDifference = tickCountDifference;
        calculatedTickInterval = tickInterval;
      }
    }

    tickMultiplier *= baseTickIntervalMultiplier;
  }

  const axisTicks = [0];
  const tickCount = endValue / calculatedTickInterval;

  for (let i = 1; i <= tickCount; i++) {
    const newTick = axisTicks[i - 1] + calculatedTickInterval;

    if (newTick >= endValue) {
      break;
    }

    axisTicks.push(newTick);
  }

  axisTicks.push(endValue);

  return axisTicks;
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
      <div className="flex justify-around text-4xl">
        <div>
          <span>{round(wpm).toFixed(2)}</span>
          <span>wpm</span>
        </div>
        <div>
          <span>{round(acc).toFixed(2)}</span>
          <span>%</span>
        </div>
      </div>
      <div className={"h-80"}>
        <RechartsThemeProvider value={autoTheme}>
          <ComposedChart
            style={{
              width: "100%",
              height: "100%",
            }}
            data={data}
            tabIndex={-1}
          >
            <CartesianGrid />
            <YAxis yAxisId="left" width="auto" niceTicks="auto" unit="wpm" />
            <YAxis
              yAxisId="right"
              width="auto"
              niceTicks="snap125"
              orientation="right"
              allowDecimals={false}
            />
            <XAxis
              dataKey="relativeEndTime"
              name="Elapsed Time"
              unit="s"
              type="number"
              ticks={calculateXAxisTicks(round(testTime / 1000))}
            />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="individualWpm"
              name="Word WPM"
            />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="runningWpm"
              name="Test WPM"
            />
            <Scatter
              yAxisId="right"
              type="monotone"
              dataKey="timesFailed"
              fill="#ED4337"
              name="Times Failed"
            />
            <Tooltip />
            <Legend position="bottom" />
          </ComposedChart>
        </RechartsThemeProvider>
      </div>
      <div className="flex justify-end">
        <div>
          <div>
            <span>Session: {formatToHoursMinutesSeconds(sessionTime)}</span>
          </div>
          <div className="text-right">
            <button
              className="cursor-pointer rounded p-2"
              type="button"
              onClick={onClickNextTest}
            >
              Next Test {">"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
