import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from '../../../i18n/i18n-context';
import type { Award } from '../../../data/types';
import { AwardBadge } from './award-badge';

const FONT = 'Montserrat';

interface AwardInfoBlockProps {
  award: Award;
}

/**
 * Award info block — node mms_2.3_award (6885:10292).
 * Badge image + title row + description + quantity + prize sections (dividers between).
 * Quantity/prize fall back to a placeholder when null (TC_FUN_020 — no crash).
 * Section icons use gold glyphs (no icon assets exported from the design).
 */
export function AwardInfoBlock({ award }: AwardInfoBlockProps): React.JSX.Element {
  const { t } = useTranslation();
  const tbd = t('award.detail.value_tbd');

  // Prize rows: prefer multi-tier `prizes`; else the single `prize_value` with
  // the default note; else empty (placeholder shown).
  const prizeRows =
    award.prizes && award.prizes.length > 0
      ? award.prizes
      : award.prize_value
        ? [{ value: award.prize_value, note: t('award.detail.prize_note') }]
        : [];

  return (
    <View style={styles.container} testID="award-info-block">
      {/* Badge graphic — 240 gold-glow */}
      <AwardBadge imageKey={award.image_key} name={award.name} size={240} />

      {/* Title row — glyph + award name (gold) */}
      <View style={styles.titleRow}>
        <Text style={styles.titleGlyph}>◎</Text>
        <Text style={styles.title}>{award.name}</Text>
      </View>

      {/* Description */}
      {award.description ? (
        <Text style={styles.description}>{award.description}</Text>
      ) : null}

      <View style={styles.divider} />

      {/* Quantity */}
      <View style={styles.section}>
        <View style={styles.labelRow}>
          <Text style={styles.labelGlyph}>◆</Text>
          <Text style={styles.label}>{t('award.detail.quantity_label')}</Text>
        </View>
        <Text style={styles.valueRow}>
          {award.quantity != null ? (
            <>
              <Text style={styles.valueBig}>
                {String(award.quantity).padStart(2, '0')}
              </Text>
              {award.quantity_unit ? (
                <Text style={styles.valueNote}> {award.quantity_unit}</Text>
              ) : null}
            </>
          ) : (
            <Text style={styles.valueNote}>{tbd}</Text>
          )}
        </Text>
      </View>

      {/* Prize value(s) — one section per tier (individual / team / …) */}
      {prizeRows.length > 0 ? (
        prizeRows.map((prize, index) => (
          <React.Fragment key={`${prize.value}-${index}`}>
            <View style={styles.divider} />
            <View style={styles.section}>
              <View style={styles.labelRow}>
                <Text style={styles.labelGlyph}>⚑</Text>
                <Text style={styles.label}>{t('award.detail.prize_label')}</Text>
              </View>
              <Text style={styles.valueRow}>
                <Text style={styles.valueBigGold}>{prize.value}</Text>
                {prize.note ? (
                  <Text style={styles.valueNote}>{'  '}{prize.note}</Text>
                ) : null}
              </Text>
            </View>
          </React.Fragment>
        ))
      ) : (
        <>
          <View style={styles.divider} />
          <View style={styles.section}>
            <View style={styles.labelRow}>
              <Text style={styles.labelGlyph}>⚑</Text>
              <Text style={styles.label}>{t('award.detail.prize_label')}</Text>
            </View>
            <Text style={styles.valueRow}>
              <Text style={styles.valueNote}>{tbd}</Text>
            </Text>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  titleGlyph: {
    fontSize: 18,
    color: '#FFEA9E',
  },
  title: {
    fontFamily: FONT,
    fontWeight: '700',
    fontSize: 18,
    lineHeight: 24,
    color: '#FFEA9E',
  },
  description: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 21,
    color: '#FFFFFF',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  section: {
    gap: 6,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  labelGlyph: {
    fontSize: 16,
    color: '#FFEA9E',
  },
  label: {
    fontFamily: FONT,
    fontWeight: '600',
    fontSize: 14,
    lineHeight: 20,
    color: '#FFFFFF',
  },
  valueRow: {
    marginLeft: 24,
  },
  valueBig: {
    fontFamily: FONT,
    fontWeight: '700',
    fontSize: 22,
    lineHeight: 28,
    color: '#FFFFFF',
  },
  valueBigGold: {
    fontFamily: FONT,
    fontWeight: '700',
    fontSize: 22,
    lineHeight: 28,
    color: '#FFEA9E',
  },
  valueNote: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 13,
    lineHeight: 18,
    color: '#8A949B',
  },
});
