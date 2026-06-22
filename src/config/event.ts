/**
 * SAA 2025 event date.
 * Edit this const to reschedule the event — the countdown hero updates automatically.
 * ICT (UTC+7) offset is explicit so the display matches Vietnam local time.
 *
 * Decision (clarification #3, 2026-06-22): use a future date (2026-12-26) so a live
 * countdown is visible during development. The original design date 2025-12-26 has
 * already passed and would show "Event Ended" immediately.
 */
export const EVENT_DATE = new Date('2026-12-26T00:00:00+07:00');
