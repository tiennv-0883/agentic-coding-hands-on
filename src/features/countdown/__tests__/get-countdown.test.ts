import { getCountdown } from '../get-countdown';

describe('getCountdown', () => {
  describe('future target (TC_FUN_001/002)', () => {
    it('computes remaining days/hours/minutes/seconds correctly', () => {
      // 2 days, 3 hours, 4 minutes, 5 seconds from now
      const target = new Date(2_000 + 2 * 24 * 60 * 60 * 1_000 + 3 * 60 * 60 * 1_000 + 4 * 60 * 1_000 + 5 * 1_000);
      const now = 2_000;

      const result = getCountdown(now, target);

      expect(result.days).toBe(2);
      expect(result.hours).toBe(3);
      expect(result.minutes).toBe(4);
      expect(result.seconds).toBe(5);
      expect(result.ended).toBe(false);
    });

    it('floors values to integers (no fractional parts)', () => {
      // 1 day, 0.5 hours (30 minutes), 0.5 minutes (30 seconds)
      const target = new Date(1_000 + 1 * 24 * 60 * 60 * 1_000 + 30 * 60 * 1_000 + 30 * 1_000);
      const now = 1_000;

      const result = getCountdown(now, target);

      expect(result.days).toBe(1);
      expect(result.hours).toBe(0);
      expect(result.minutes).toBe(30);
      expect(result.seconds).toBe(30);
    });

    it('wraps hours within 24 (0-23 range)', () => {
      // 25 hours = 1 day + 1 hour
      const target = new Date(1_000 + 25 * 60 * 60 * 1_000);
      const now = 1_000;

      const result = getCountdown(now, target);

      expect(result.days).toBe(1);
      expect(result.hours).toBe(1);
      expect(result.minutes).toBe(0);
      expect(result.seconds).toBe(0);
    });

    it('wraps minutes within 60 (0-59 range)', () => {
      // 1 hour + 75 minutes = 1 hour + 1 hour + 15 minutes = 2 hours 15 minutes
      const target = new Date(1_000 + 75 * 60 * 1_000);
      const now = 1_000;

      const result = getCountdown(now, target);

      expect(result.days).toBe(0);
      expect(result.hours).toBe(1);
      expect(result.minutes).toBe(15);
      expect(result.seconds).toBe(0);
    });

    it('wraps seconds within 60 (0-59 range)', () => {
      // 125 seconds = 2 minutes + 5 seconds
      const target = new Date(1_000 + 125 * 1_000);
      const now = 1_000;

      const result = getCountdown(now, target);

      expect(result.days).toBe(0);
      expect(result.hours).toBe(0);
      expect(result.minutes).toBe(2);
      expect(result.seconds).toBe(5);
    });
  });

  describe('boundary: exact now (TC_FUN_002)', () => {
    it('returns ended=true and all zeros when target equals now', () => {
      const now = 1_000;
      const target = new Date(now);

      const result = getCountdown(now, target);

      expect(result.days).toBe(0);
      expect(result.hours).toBe(0);
      expect(result.minutes).toBe(0);
      expect(result.seconds).toBe(0);
      expect(result.ended).toBe(true);
    });
  });

  describe('past target (TC_FUN_002)', () => {
    it('returns all zeros and ended=true when target is in the past', () => {
      const now = 10_000;
      const target = new Date(5_000); // 5 seconds in the past

      const result = getCountdown(now, target);

      expect(result.days).toBe(0);
      expect(result.hours).toBe(0);
      expect(result.minutes).toBe(0);
      expect(result.seconds).toBe(0);
      expect(result.ended).toBe(true);
    });

    it('returns all zeros and ended=true for very old targets', () => {
      const now = Date.now();
      const target = new Date('2000-01-01T00:00:00Z');

      const result = getCountdown(now, target);

      expect(result.days).toBe(0);
      expect(result.hours).toBe(0);
      expect(result.minutes).toBe(0);
      expect(result.seconds).toBe(0);
      expect(result.ended).toBe(true);
    });
  });

  describe('edge case: 1 second remaining', () => {
    it('returns 1 second remaining (TC_FUN_001)', () => {
      const now = 1_000;
      const target = new Date(2_000); // 1 second away

      const result = getCountdown(now, target);

      expect(result.days).toBe(0);
      expect(result.hours).toBe(0);
      expect(result.minutes).toBe(0);
      expect(result.seconds).toBe(1);
      expect(result.ended).toBe(false);
    });
  });
});
