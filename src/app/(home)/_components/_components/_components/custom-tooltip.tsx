import type { TooltipContentProps } from "recharts";

export default function CustomTooltip({
  active,
  payload,
  dataKeyDisplayConfig,
}: TooltipContentProps & {
  dataKeyDisplayConfig: Map<
    string,
    { display: string; sortOrder: number; fontColor: string }
  >;
}) {
  if (!active || !payload) return;

  const word = payload[0].payload.text;
  const elapsedTime = payload[0].payload.relativeEndTime;
  const dataKeys: {
    display: string;
    sortOrder: number;
    fontColor: string;
    value: string;
  }[] = [];

  payload.forEach((data) => {
    const dataKey = dataKeyDisplayConfig.get(String(data.dataKey));

    if (dataKey) {
      dataKeys.push({ ...dataKey, value: String(data.value) });
    }
  });

  dataKeys.sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div className="flex flex-col items-center gap-2 rounded-md border border-line bg-popover px-6 py-2 text-popover-foreground shadow-sm">
      <div className="w-full border-b border-line pt-2 pb-4 text-center">
        <p className="font-bold">{word}</p>
      </div>
      <div className="flex flex-col gap-2">
        {dataKeys.map((dataKey) => (
          <div
            className="flex items-center justify-between gap-16"
            key={dataKey.display}
          >
            <div className="flex items-center gap-2">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: dataKey.fontColor }}
              />
              <span className="text-popover-muted-foreground">
                {dataKey.display}
              </span>
            </div>
            <span>{dataKey.value}</span>
          </div>
        ))}
        <div className="flex items-center justify-between gap-16 border-t border-line pt-2 text-popover-muted-foreground">
          <span className="ml-4">Time</span>
          <span>{elapsedTime}s</span>
        </div>
      </div>
    </div>
  );
}
