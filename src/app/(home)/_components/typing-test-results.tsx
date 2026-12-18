import {
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  type RechartsTheme,
  RechartsThemeProvider,
  Scatter,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatToHoursMinutesSeconds } from "@/lib/format-number";
import CustomTooltip from "./_components/CustomTooltip";

const round = (number: number) => {
  return Math.round((number + Number.EPSILON) * 100) / 100;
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

const chartTheme: RechartsTheme = {
  typography: {
    color: "var(--foreground)",
  },
  chart: {
    width: "100%",
    height: "100%",
  },
  axis: {
    stroke: "var(--foreground)",
  },
  grid: {
    stroke: "oklch(0.89 0.025 65)",
    strokeDasharray: "4 4",
  },
  graphicalItems: [{ stroke: "var(--foreground)" }],
};

const dataKeyDisplayConfig = new Map<
  string,
  { display: string; sortOrder: number; fontColor: string }
>([
  [
    "runningWpm",
    { display: "Test WPM", sortOrder: 0, fontColor: "oklch(0.45 0.14 250)" },
  ],
  [
    "individualWpm",
    { display: "Word WPM", sortOrder: 1, fontColor: "oklch(0.68 0.12 28)" },
  ],
  [
    "timesFailed",
    { display: "Times Failed", sortOrder: 2, fontColor: "oklch(0.70 0.12 75)" },
  ],
]);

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
        <RechartsThemeProvider value={chartTheme}>
          <ComposedChart data={data} tabIndex={-1}>
            <CartesianGrid yAxisId="left" />
            <YAxis yAxisId="left" niceTicks="auto" unit="wpm" />
            <YAxis
              yAxisId="right"
              niceTicks="snap125"
              orientation="right"
              allowDecimals={false}
            />
            <XAxis
              name="Elapsed Time"
              dataKey="relativeEndTime"
              type="number"
              unit="s"
              ticks={calculateXAxisTicks(round(testTime / 1000))}
            />
            <Scatter
              name={dataKeyDisplayConfig.get("timesFailed")?.display}
              dataKey="timesFailed"
              yAxisId="right"
              type="monotone"
              fill={dataKeyDisplayConfig.get("timesFailed")?.fontColor}
            />
            <Line
              name={dataKeyDisplayConfig.get("individualWpm")?.display}
              dataKey="individualWpm"
              yAxisId="left"
              type="monotone"
              stroke={dataKeyDisplayConfig.get("individualWpm")?.fontColor}
            />
            <Line
              name={dataKeyDisplayConfig.get("runningWpm")?.display}
              dataKey="runningWpm"
              yAxisId="left"
              type="monotone"
              stroke={dataKeyDisplayConfig.get("runningWpm")?.fontColor}
            />
            <Tooltip
              content={(props) => (
                <CustomTooltip
                  {...props}
                  dataKeyDisplayConfig={dataKeyDisplayConfig}
                />
              )}
            />
            <Legend
              position="bottom"
              itemSorter={(item) =>
                Number(
                  dataKeyDisplayConfig.get(String(item.dataKey))?.sortOrder,
                )
              }
            />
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
