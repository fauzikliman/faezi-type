import { type Dispatch, type SetStateAction, useEffect, useRef } from "react";
import { formatToHoursMinutesSeconds } from "@/lib/format-number";

const TIMER_INTERVAL = 100;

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
  const intervalIdRef = useRef(0);
  const timeStartRef = useRef(0);

  useEffect(() => {
    const updateTime = () => {
      const now = Date.now();
      const timeDiff = now - timeStartRef.current;

      setTime((t) => t + timeDiff);
      timeStartRef.current = now;
    };

    if (!isRunning) {
      updateTime();
    }

    intervalIdRef.current = window.setInterval(updateTime, TIMER_INTERVAL);

    return () => window.clearInterval(intervalIdRef.current);
  }, [setTime, isRunning]);

  return <span className={className}>{formatToHoursMinutesSeconds(time)}</span>;
}
