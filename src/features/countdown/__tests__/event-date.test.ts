/**
 * Regression guard: the countdown source of truth (EVENT_DATE) and the date
 * shown in the hero ("Thời gian"/"Date" → home.hero.time_value) must agree.
 * They drifted once (EVENT_DATE=2026-12-26 while the label read 26/12/2025),
 * so the screen counted down to a different day than it displayed.
 */
import { EVENT_DATE } from '../../../config/event';
import { translations } from '../../../i18n/translations';

/** Format a Date as dd/MM/yyyy in ICT (UTC+7), matching the displayed label. */
function formatIctDate(d: Date): string {
  const ict = new Date(d.getTime() + 7 * 60 * 60 * 1000);
  const dd = String(ict.getUTCDate()).padStart(2, '0');
  const mm = String(ict.getUTCMonth() + 1).padStart(2, '0');
  const yyyy = ict.getUTCFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

describe('EVENT_DATE ↔ displayed label sync', () => {
  it('EVENT_DATE is the configured 20/07/2026 (ICT)', () => {
    expect(formatIctDate(EVENT_DATE)).toBe('20/07/2026');
  });

  it.each(['VN', 'EN'] as const)(
    'home.hero.time_value (%s) matches the formatted EVENT_DATE',
    lang => {
      expect(translations[lang]['home.hero.time_value']).toBe(
        formatIctDate(EVENT_DATE),
      );
    },
  );
});
