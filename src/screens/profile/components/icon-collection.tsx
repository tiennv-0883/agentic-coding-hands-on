import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from '../../../i18n/i18n-context';

const FONT = 'Montserrat';

// Fixed achievement-badge set (SAA 2025). `name` matches the Secret-Box reward
// pool (migration 0017/0021) — a sunner "owns" a badge when its name is in their
// collected_icons. Order/labels per design: other-profile node 6885:10411.
const ACHIEVEMENTS: { name: string; icon: ReturnType<typeof require> }[] = [
  { name: 'Revival', icon: require('../../../assets/profile/ic-REVIVAL.png') },
  {
    name: 'Touch of Light',
    icon: require('../../../assets/profile/ic-TOUCH-OF-LIGHT.png'),
  },
  { name: 'Stay Gold', icon: require('../../../assets/profile/ic-STAY-GOLD.png') },
  {
    name: 'Flow to Horizon',
    icon: require('../../../assets/profile/ic-FLOW-TO-HORIZON.png'),
  },
  {
    name: 'Beyond the Boundary',
    icon: require('../../../assets/profile/ic-BEYOND-THE-BOUNDARY.png'),
  },
  {
    name: 'Root Further',
    icon: require('../../../assets/profile/ic-ROOT-FURTHER.png'),
  },
];

interface IconCollectionProps {
  /** Badge names the profile has earned via Secret Boxes (case-insensitive). */
  collected?: string[];
  /** Collection title. Defaults to the "…của tôi" (own-profile) label. */
  title?: string;
}

/**
 * Icon collection — node mms_2_icon collection (6885:10349, own profile) /
 * mms_3_list (6885:10411, other profile). Renders all 6 achievement slots in a
 * fixed order: an EARNED badge shows its icon + label; an unearned one shows an
 * empty dark slot (matches the own-profile empty design). Below: the
 * "Bộ sưu tập icon của tôi" collection title.
 */
export function IconCollection({
  collected = [],
  title,
}: IconCollectionProps): React.JSX.Element {
  const { t } = useTranslation();
  const owned = new Set(collected.map(name => name.toLowerCase()));

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        {ACHIEVEMENTS.map(item => {
          const isOwned = owned.has(item.name.toLowerCase());
          const label = item.name.toUpperCase();
          return (
            <View key={item.name} style={styles.slot} testID="icon-slot">
              <View
                style={[styles.iconWrap, !isOwned && styles.iconWrapEmpty]}>
                {isOwned ? (
                  <Image
                    source={item.icon}
                    style={styles.icon}
                    resizeMode="cover"
                    accessibilityLabel={label}
                  />
                ) : null}
              </View>
              {isOwned ? (
                <Text style={styles.slotLabel} numberOfLines={2}>
                  {label}
                </Text>
              ) : null}
            </View>
          );
        })}
      </View>
      <Text style={styles.label}>{title ?? t('profile.icon_collection')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 8,
  },
  // Row of 6 badges — design gap 4, each item equal-width centered (node 6885:10411).
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: 4,
  },
  // Per-badge column: icon + label, gap 4 (design 6885:10412…10417)
  slot: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  // Earned: circular icon container 32×32, 1px white border, full radius
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FFFFFF',
    overflow: 'hidden',
  },
  // Unearned: empty slot — solid dark fill, same white border as a filled slot
  // (design 6885:10351 "Ảnh Huy hiệu": background #323231, border 0.956px #FFF).
  iconWrapEmpty: {
    backgroundColor: '#323231',
  },
  icon: {
    width: '100%',
    height: '100%',
  },
  // Per-badge label — Montserrat 400 10px white centered (design text fill #FFF)
  slotLabel: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 10,
    lineHeight: 13,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  // Collection title — Montserrat 400 12px white centered (node mms_A.3_Title)
  label: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 16,
    color: '#FFFFFF',
    textAlign: 'center',
  },
});
