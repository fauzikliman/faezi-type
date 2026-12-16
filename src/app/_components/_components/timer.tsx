import { type Dispatch, type SetStateAction, useEffect } from "react";
import { formatToHoursMinutesSeconds } from "@/lib/format-number";

const TIMER_INTERVAL = 250;

export default function Timer({
  time,
  setTime,
  isRunning,
  className,
}: {
  time: number;
  setTime: Dispatch<SetStateAction<number>>;
  isRunning: boolean;
  className?: string;
}) {
  useEffect(() => {
    if (!isRunning) return;

    let previousTime = Date.now();

    const updateTime = () => {
      const now = Date.now();
      const timeDiff = now - previousTime;

      setTime((t) => t + timeDiff);
      previousTime = now;
    };

    const intervalId = setInterval(updateTime, TIMER_INTERVAL);

    return () => {
      clearInterval(intervalId);
      updateTime();
    };
  }, [setTime, isRunning]);

  return <span className={className}>{formatToHoursMinutesSeconds(time)}</span>;
}
