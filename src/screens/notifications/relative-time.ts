/**
 * Format an ISO timestamp as relative time, escalating units to match the
 * design: just now → "{n} phút trước" → "giờ trước" → "ngày trước" → "tháng trước".
 */
import type { TranslationKey } from '../../i18n/types';

type Translate = (key: TranslationKey) => string;

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const MONTH = 30 * DAY;

export function formatRelativeTime(
  isoString: string,
  t: Translate,
  nowMs: number = Date.now(),
): string {
  const diff = Math.max(0, nowMs - new Date(isoString).getTime());

  if (diff < MINUTE) return t('notifications.time.just_now');

  const fill = (key: TranslationKey, count: number): string =>
    t(key).replace('{count}', String(count));

  if (diff < HOUR) return fill('notifications.time.minutes_ago', Math.floor(diff / MINUTE));
  if (diff < DAY) return fill('notifications.time.hours_ago', Math.floor(diff / HOUR));
  if (diff < MONTH) return fill('notifications.time.days_ago', Math.floor(diff / DAY));
  return fill('notifications.time.months_ago', Math.floor(diff / MONTH));
}
