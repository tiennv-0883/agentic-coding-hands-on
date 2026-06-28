/**
 * Tests for formatRelativeTime helper.
 * Covers: <1min → just_now; minutes/hours/days/months thresholds;
 * pass a fixed nowMs and a t that returns the key so you can assert the chosen unit + the substituted count.
 */
import { formatRelativeTime } from '../relative-time';
import type { TranslationKey } from '../../../i18n/types';

describe('formatRelativeTime', () => {
  const createMockT = (templates?: Partial<Record<string, string>>) => {
    const defaultTemplates: Record<string, string> = {
      'notifications.time.just_now': 'just now',
      'notifications.time.minutes_ago': '{count} minutes ago',
      'notifications.time.hours_ago': '{count} hours ago',
      'notifications.time.days_ago': '{count} days ago',
      'notifications.time.months_ago': '{count} months ago',
    };

    const allTemplates = { ...defaultTemplates, ...templates };

    return (key: TranslationKey): string => {
      return allTemplates[key] ?? `[MISSING: ${key}]`;
    };
  };

  describe('just now (< 1 minute)', () => {
    it('returns "just now" for 0 seconds ago', () => {
      const now = 1000000;
      const t = createMockT();
      const iso = new Date(now).toISOString();

      const result = formatRelativeTime(iso, t, now);

      expect(result).toBe('just now');
    });

    it('returns "just now" for 30 seconds ago', () => {
      const now = 1000000;
      const t = createMockT();
      const iso = new Date(now - 30 * 1000).toISOString();

      const result = formatRelativeTime(iso, t, now);

      expect(result).toBe('just now');
    });

    it('returns "just now" for 59 seconds ago', () => {
      const now = 1000000;
      const t = createMockT();
      const iso = new Date(now - 59 * 1000).toISOString();

      const result = formatRelativeTime(iso, t, now);

      expect(result).toBe('just now');
    });
  });

  describe('minutes (1 min to < 1 hour)', () => {
    it('returns "1 minutes ago" for 1 minute', () => {
      const now = 1000000;
      const t = createMockT();
      const iso = new Date(now - 60 * 1000).toISOString();

      const result = formatRelativeTime(iso, t, now);

      expect(result).toBe('1 minutes ago');
    });

    it('returns "15 minutes ago" for 15 minutes', () => {
      const now = 1000000;
      const t = createMockT();
      const iso = new Date(now - 15 * 60 * 1000).toISOString();

      const result = formatRelativeTime(iso, t, now);

      expect(result).toBe('15 minutes ago');
    });

    it('returns "59 minutes ago" for 59 minutes', () => {
      const now = 1000000;
      const t = createMockT();
      const iso = new Date(now - 59 * 60 * 1000).toISOString();

      const result = formatRelativeTime(iso, t, now);

      expect(result).toBe('59 minutes ago');
    });

    it('floors the minute count', () => {
      const now = 1000000;
      const t = createMockT();
      // 2.7 minutes = 162 seconds
      const iso = new Date(now - 162 * 1000).toISOString();

      const result = formatRelativeTime(iso, t, now);

      expect(result).toBe('2 minutes ago');
    });
  });

  describe('hours (1 hour to < 1 day)', () => {
    it('returns "1 hours ago" for 1 hour', () => {
      const now = 1000000;
      const t = createMockT();
      const iso = new Date(now - 60 * 60 * 1000).toISOString();

      const result = formatRelativeTime(iso, t, now);

      expect(result).toBe('1 hours ago');
    });

    it('returns "6 hours ago" for 6 hours', () => {
      const now = 1000000;
      const t = createMockT();
      const iso = new Date(now - 6 * 60 * 60 * 1000).toISOString();

      const result = formatRelativeTime(iso, t, now);

      expect(result).toBe('6 hours ago');
    });

    it('returns "23 hours ago" for 23 hours', () => {
      const now = 1000000;
      const t = createMockT();
      const iso = new Date(now - 23 * 60 * 60 * 1000).toISOString();

      const result = formatRelativeTime(iso, t, now);

      expect(result).toBe('23 hours ago');
    });

    it('floors the hour count', () => {
      const now = 1000000;
      const t = createMockT();
      // 3.8 hours = 13680 seconds
      const iso = new Date(now - 13680 * 1000).toISOString();

      const result = formatRelativeTime(iso, t, now);

      expect(result).toBe('3 hours ago');
    });
  });

  describe('days (1 day to < 30 days)', () => {
    it('returns "1 days ago" for 1 day', () => {
      const now = 1000000;
      const t = createMockT();
      const iso = new Date(now - 24 * 60 * 60 * 1000).toISOString();

      const result = formatRelativeTime(iso, t, now);

      expect(result).toBe('1 days ago');
    });

    it('returns "7 days ago" for 1 week', () => {
      const now = 1000000;
      const t = createMockT();
      const iso = new Date(now - 7 * 24 * 60 * 60 * 1000).toISOString();

      const result = formatRelativeTime(iso, t, now);

      expect(result).toBe('7 days ago');
    });

    it('returns "29 days ago" for 29 days', () => {
      const now = 1000000;
      const t = createMockT();
      const iso = new Date(now - 29 * 24 * 60 * 60 * 1000).toISOString();

      const result = formatRelativeTime(iso, t, now);

      expect(result).toBe('29 days ago');
    });

    it('floors the day count', () => {
      const now = 1000000;
      const t = createMockT();
      // 3.5 days
      const iso = new Date(now - 3.5 * 24 * 60 * 60 * 1000).toISOString();

      const result = formatRelativeTime(iso, t, now);

      expect(result).toBe('3 days ago');
    });
  });

  describe('months (>= 30 days)', () => {
    it('returns "1 months ago" for 30 days', () => {
      const now = 1000000;
      const t = createMockT();
      const iso = new Date(now - 30 * 24 * 60 * 60 * 1000).toISOString();

      const result = formatRelativeTime(iso, t, now);

      expect(result).toBe('1 months ago');
    });

    it('returns "2 months ago" for 60 days', () => {
      const now = 1000000;
      const t = createMockT();
      const iso = new Date(now - 60 * 24 * 60 * 60 * 1000).toISOString();

      const result = formatRelativeTime(iso, t, now);

      expect(result).toBe('2 months ago');
    });

    it('returns "12 months ago" for 1 year', () => {
      const now = 1000000;
      const t = createMockT();
      const iso = new Date(now - 365 * 24 * 60 * 60 * 1000).toISOString();

      const result = formatRelativeTime(iso, t, now);

      expect(result).toBe('12 months ago');
    });

    it('floors the month count', () => {
      const now = 1000000;
      const t = createMockT();
      // 2.7 months ≈ 80.1 days
      const iso = new Date(now - 80.1 * 24 * 60 * 60 * 1000).toISOString();

      const result = formatRelativeTime(iso, t, now);

      expect(result).toBe('2 months ago');
    });
  });

  describe('placeholder substitution', () => {
    it('substitutes {count} placeholder in template string', () => {
      const now = 1000000;
      const t = createMockT({
        'notifications.time.minutes_ago': 'il y a {count} minutes',
      });
      const iso = new Date(now - 10 * 60 * 1000).toISOString();

      const result = formatRelativeTime(iso, t, now);

      expect(result).toBe('il y a 10 minutes');
    });

    it('works with custom template format', () => {
      const now = 1000000;
      const t = createMockT({
        'notifications.time.hours_ago': '{count}h trước',
      });
      const iso = new Date(now - 3 * 60 * 60 * 1000).toISOString();

      const result = formatRelativeTime(iso, t, now);

      expect(result).toBe('3h trước');
    });
  });

  describe('edge cases and boundary conditions', () => {
    it('returns "just now" when iso matches now exactly', () => {
      const now = 1000000;
      const t = createMockT();
      const iso = new Date(now).toISOString();

      const result = formatRelativeTime(iso, t, now);

      expect(result).toBe('just now');
    });

    it('handles future timestamps (iso > now) by clamping diff to 0', () => {
      const now = 1000000;
      const t = createMockT();
      const iso = new Date(now + 1000).toISOString();

      const result = formatRelativeTime(iso, t, now);

      expect(result).toBe('just now');
    });

    it('handles very old timestamps', () => {
      const now = 1000000;
      const t = createMockT();
      // 365 days ago
      const iso = new Date(now - 365 * 24 * 60 * 60 * 1000).toISOString();

      const result = formatRelativeTime(iso, t, now);

      expect(result).toBe('12 months ago');
    });

    it('uses default nowMs (Date.now()) when not provided', () => {
      const t = createMockT();
      const now = Date.now();
      const iso = new Date(now - 5 * 60 * 1000).toISOString();

      const result = formatRelativeTime(iso, t);

      // Should return "5 minutes ago" approximately (allowing for test execution time)
      expect(result).toMatch(/\d+ minutes ago/);
    });
  });

  describe('threshold boundaries', () => {
    it('transitions from "just now" to "1 minutes ago" at 60 seconds', () => {
      const now = 1000000;
      const t = createMockT();

      const iso59s = new Date(now - 59 * 1000).toISOString();
      const result59s = formatRelativeTime(iso59s, t, now);
      expect(result59s).toBe('just now');

      const iso60s = new Date(now - 60 * 1000).toISOString();
      const result60s = formatRelativeTime(iso60s, t, now);
      expect(result60s).toBe('1 minutes ago');
    });

    it('transitions from minutes to hours at 1 hour', () => {
      const now = 1000000;
      const t = createMockT();

      const iso59m = new Date(now - 59 * 60 * 1000).toISOString();
      const result59m = formatRelativeTime(iso59m, t, now);
      expect(result59m).toBe('59 minutes ago');

      const iso60m = new Date(now - 60 * 60 * 1000).toISOString();
      const result60m = formatRelativeTime(iso60m, t, now);
      expect(result60m).toBe('1 hours ago');
    });

    it('transitions from hours to days at 24 hours', () => {
      const now = 1000000;
      const t = createMockT();

      const iso23h = new Date(now - 23 * 60 * 60 * 1000).toISOString();
      const result23h = formatRelativeTime(iso23h, t, now);
      expect(result23h).toBe('23 hours ago');

      const iso24h = new Date(now - 24 * 60 * 60 * 1000).toISOString();
      const result24h = formatRelativeTime(iso24h, t, now);
      expect(result24h).toBe('1 days ago');
    });

    it('transitions from days to months at 30 days', () => {
      const now = 1000000;
      const t = createMockT();

      const iso29d = new Date(now - 29 * 24 * 60 * 60 * 1000).toISOString();
      const result29d = formatRelativeTime(iso29d, t, now);
      expect(result29d).toBe('29 days ago');

      const iso30d = new Date(now - 30 * 24 * 60 * 60 * 1000).toISOString();
      const result30d = formatRelativeTime(iso30d, t, now);
      expect(result30d).toBe('1 months ago');
    });
  });
});
