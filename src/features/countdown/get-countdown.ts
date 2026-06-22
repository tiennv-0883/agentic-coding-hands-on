/**
 * Pure countdown calculator. Inject `now` for deterministic unit tests.
 * All values are floored (no fractional days/hours/minutes) and clamped to zero
 * when the target is in the past.
 */

export interface CountdownResult {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  /** True when the target date has passed. All values will be 0. */
  ended: boolean;
}

/**
 * @param now    Current timestamp (Date.now() in production, injectable in tests).
 * @param target The event target date.
 */
export function getCountdown(now: number, target: Date): CountdownResult {
  const diffMs = target.getTime() - now;

  if (diffMs <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, ended: true };
  }

  const totalSeconds = Math.floor(diffMs / 1_000);
  const seconds = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const minutes = totalMinutes % 60;
  const totalHours = Math.floor(totalMinutes / 60);
  const hours = totalHours % 24;
  const days = Math.floor(totalHours / 24);

  return { days, hours, minutes, seconds, ended: false };
}
