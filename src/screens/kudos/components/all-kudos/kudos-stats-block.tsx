import React, { useRef } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTranslation } from '../../../../i18n/i18n-context';
import type { PersonalStats } from '../../../../data/kudos-types';

// x2 fire badge image (node mms_S_Group 435, ~24×29)
const FIRE_BADGE = require('../../../../assets/kudos/badge-x2-fire.png');
// Gift icon for "Mở Secret Box" CTA button (dark, 24×24)
const GIFT_ICON = require('../../../../assets/kudos/ic-gift.png');

// ─── Types ────────────────────────────────────────────────────────────────────

export type { PersonalStats };

export interface KudosStatsBlockProps {
  stats: PersonalStats;
  /** When true, show x2 fire badge next to hearts count */
  specialDayActive: boolean;
  onOpenSecretBox: () => void;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const FONT = 'Montserrat';
/** Double-tap guard interval in ms (clarification: 600ms) */
const DOUBLE_TAP_GUARD_MS = 600;

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * KudosStatsBlock — personal stats panel for the All-Kudos section.
 * Node 6885:9223 (column, gap 8, padding 12, border 0.794px #998C5F,
 * bg #00070C, radius 8, alignSelf stretch).
 *
 * Rows: received / sent / hearts (+x2 fire badge when specialDayActive) /
 * divider / opened / unopened / "Mở Secret Box" CTA.
 * CTA disabled (opacity 0.4, not pressable) when unopenedCount === 0.
 * Double-tap guard: ignores taps within 600ms of the last accepted tap.
 */
export function KudosStatsBlock({
  stats,
  specialDayActive,
  onOpenSecretBox,
}: KudosStatsBlockProps): React.JSX.Element {
  const { t } = useTranslation();
  const lastTapRef = useRef<number>(0);

  const isDisabled = stats.secretBoxUnopened === 0;

  function handleOpenSecretBox() {
    const now = Date.now();
    if (now - lastTapRef.current < DOUBLE_TAP_GUARD_MS) {
      return;
    }
    lastTapRef.current = now;
    onOpenSecretBox();
  }

  return (
    <View style={styles.container}>
      {/* Row 1 — received */}
      <StatRow
        label={t('kudos.stats.received')}
        value={String(stats.receivedCount)}
      />

      {/* Row 2 — sent */}
      <StatRow
        label={t('kudos.stats.sent')}
        value={String(stats.sentCount)}
      />

      {/* Row 3 — hearts (+ x2 fire badge when special day) */}
      <View style={styles.row}>
        <Text style={styles.label}>{t('kudos.stats.hearts')}</Text>
        <View style={styles.valueRow}>
          {specialDayActive ? (
            <Image
              source={FIRE_BADGE}
              style={styles.fireBadge}
              resizeMode="contain"
              accessibilityLabel="x2"
            />
          ) : null}
          <Text style={styles.value}>{String(stats.heartsReceived)}</Text>
        </View>
      </View>

      {/* Divider — node 6885:9243 */}
      <View style={styles.divider} />

      {/* Row 4 — secret box opened */}
      <StatRow
        label={t('kudos.stats.secret_box_opened')}
        value={String(stats.secretBoxOpened)}
      />

      {/* Row 5 — secret box unopened */}
      <StatRow
        label={t('kudos.stats.secret_box_unopened')}
        value={String(stats.secretBoxUnopened)}
      />

      {/* CTA — node 6885:9254 */}
      <TouchableOpacity
        style={[styles.ctaButton, isDisabled && styles.ctaDisabled]}
        onPress={handleOpenSecretBox}
        disabled={isDisabled}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel={t('kudos.stats.open_secret_box')}
        accessibilityState={{ disabled: isDisabled }}>
        {/* Label LEFT, gift icon RIGHT — node 6885:9254 (Label 28:1998 → icon 28:1997) */}
        <Text style={styles.ctaLabel}>{t('kudos.stats.open_secret_box')}</Text>
        <Image
          source={GIFT_ICON}
          style={styles.ctaIcon}
          resizeMode="contain"
          tintColor="#00101A"
          accessibilityElementsHidden
        />
      </TouchableOpacity>
    </View>
  );
}

// ─── Sub-component: generic stat row ─────────────────────────────────────────

interface StatRowProps {
  label: string;
  value: string;
}

function StatRow({ label, value }: StatRowProps): React.JSX.Element {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  // node 6885:9223: column, gap 8, padding 12, border 0.794px #998C5F,
  // bg #00070C, borderRadius 8, alignSelf stretch
  container: {
    alignSelf: 'stretch',
    gap: 8,
    padding: 12,
    borderWidth: 0.794,
    borderColor: '#998C5F',
    backgroundColor: '#00070C',
    borderRadius: 8,
  },
  // stat row: space-between, align center
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  // label: Montserrat 400, 14px, white
  label: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 14,
    color: '#FFFFFF',
    flexShrink: 1,
    marginRight: 8,
  },
  // value: Montserrat 700, 14px, ls 0.25, cream
  value: {
    fontFamily: FONT,
    fontWeight: '700',
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.25,
    color: '#FFEA9E',
  },
  // value row for hearts (badge + number side by side)
  valueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  // x2 fire badge image (node mms_S_Group 435, ~24×29) — only when specialDayActive
  fireBadge: {
    height: 24,
    width: 24,
  },
  // divider — node 6885:9243, 1px #2E3940
  divider: {
    height: 1,
    backgroundColor: '#2E3940',
  },
  // CTA button — node 6885:9254: stretch×40, padding 12, gap 8,
  // bg #FFEA9E, radius 4, row center
  ctaButton: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    height: 40,
    paddingHorizontal: 12,
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFEA9E',
    borderRadius: 4,
    // Bright gold glow so the CTA "lights up"
    shadowColor: '#FFEA9E',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 8,
    elevation: 6,
  },
  ctaDisabled: {
    opacity: 0.4,
  },
  // gift icon image: 24×24 (node 6885:9254)
  ctaIcon: {
    width: 24,
    height: 24,
  },
  // CTA label: Montserrat 500, 14px, #00101A
  ctaLabel: {
    fontFamily: FONT,
    fontWeight: '500',
    fontSize: 14,
    color: '#00101A',
  },
});
