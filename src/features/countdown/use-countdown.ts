import { useEffect, useState } from 'react';
import { getCountdown, type CountdownResult } from './get-countdown';

/**
 * Live countdown hook that ticks every second.
 * - Cleans up the interval on unmount (no leak).
 * - Stops the interval once the event has ended (minor optimization).
 * - Recomputes from Date.now() on each tick to avoid drift accumulation.
 *
 * @param target  The event target date (stable reference recommended — use a module const).
 */
export function useCountdown(target: Date): CountdownResult {
  const [result, setResult] = useState<CountdownResult>(() =>
    getCountdown(Date.now(), target),
  );

  useEffect(() => {
    // If already ended on mount, no interval needed.
    if (result.ended) {
      return;
    }

    const id = setInterval(() => {
      const next = getCountdown(Date.now(), target);
      setResult(next);

      if (next.ended) {
        clearInterval(id);
      }
    }, 1_000);

    return () => clearInterval(id);
    // target is expected to be a stable module-level const — exclude from deps
    // to avoid resetting the interval on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return result;
}
