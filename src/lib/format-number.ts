export function formatToHoursMinutesSeconds(time: number): string {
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
}

export function round(number: number) {
  return Math.round((number + Number.EPSILON) * 100) / 100;
}
