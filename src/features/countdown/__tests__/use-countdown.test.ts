import { renderHook, waitFor } from '@testing-library/react-native';
import { useCountdown } from '../use-countdown';

describe('useCountdown (TC_FUN_001)', () => {
  it('initializes with countdown calculated from Date.now()', async () => {
    const fiveSecondsFromNow = new Date(Date.now() + 5_000);

    const { result } = await renderHook(() => useCountdown(fiveSecondsFromNow));

    // Should be close to 5 seconds (within 1 second tolerance due to execution time)
    expect(result.current.seconds).toBeLessThanOrEqual(5);
    expect(result.current.seconds).toBeGreaterThanOrEqual(4);
    expect(result.current.ended).toBe(false);
  });

  it('returns ended=true when target is in the past', async () => {
    const pastTarget = new Date(Date.now() - 5_000);

    const { result } = await renderHook(() => useCountdown(pastTarget));

    expect(result.current.days).toBe(0);
    expect(result.current.hours).toBe(0);
    expect(result.current.minutes).toBe(0);
    expect(result.current.seconds).toBe(0);
    expect(result.current.ended).toBe(true);
  });

  it('hook does not throw on unmount', async () => {
    const futureTarget = new Date(Date.now() + 60_000);
    const { unmount } = await renderHook(() => useCountdown(futureTarget));

    // Should not throw on unmount
    expect(() => {
      unmount();
    }).not.toThrow();
  });

  it('updates countdown value over time with real timers', async () => {
    const tenSecondsFromNow = new Date(Date.now() + 10_000);

    const { result } = await renderHook(() => useCountdown(tenSecondsFromNow));

    const initialSeconds = result.current.seconds;

    // Wait 1.1 seconds and check it has decreased
    await new Promise<void>(resolve => setTimeout(() => resolve(), 1_100));

    await waitFor(() => {
      // Value should have decreased by approximately 1
      expect(result.current.seconds).toBeLessThan(initialSeconds);
    });
  });

  it('countdown eventually reaches ended=true for near-future targets', async () => {
    const oneSecondFromNow = new Date(Date.now() + 1_000);

    const { result } = await renderHook(() => useCountdown(oneSecondFromNow));

    // Wait for countdown to end
    await waitFor(
      () => {
        expect(result.current.ended).toBe(true);
      },
      { timeout: 3_000 }
    );

    expect(result.current.seconds).toBe(0);
  });
});
