export type CountdownParts = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  finished: boolean;
  preview: boolean;
};

export function countdownParts(
  startAt?: string,
  nowMs: number = Date.now(),
): CountdownParts {
  const target = startAt ? Date.parse(startAt) : Number.NaN;
  if (!Number.isFinite(target)) {
    return {
      days: 42,
      hours: 14,
      minutes: 30,
      seconds: 0,
      finished: false,
      preview: true,
    };
  }
  const diff = target - nowMs;
  if (diff <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      finished: true,
      preview: false,
    };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, finished: false, preview: false };
}

export function padCountdown(value: number) {
  return String(Math.max(0, Math.floor(value))).padStart(2, "0");
}
