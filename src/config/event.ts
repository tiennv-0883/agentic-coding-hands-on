/**
 * SAA 2025 event date.
 * Edit this const to reschedule the event — the countdown hero updates automatically.
 * ICT (UTC+7) offset is explicit so the display matches Vietnam local time.
 *
 * Event scheduled for 20/07/2026 (ICT). The live countdown hero computes the
 * remaining time from Date.now() to this target, so it always counts down from
 * now. Keep the displayed label `home.hero.time_value` (i18n) in sync with this.
 */
export const EVENT_DATE = new Date('2026-07-20T00:00:00+07:00');
