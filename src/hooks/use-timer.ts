import { useState } from "react";

export default function useTimer() {
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  const start = () => {
    setTime(0);
    setIsRunning(true);
  };

  const end = () => {
    setIsRunning(false);
  };

  return {
    time,
    setTime,
    isRunning,
    start,
    end,
  };
}
