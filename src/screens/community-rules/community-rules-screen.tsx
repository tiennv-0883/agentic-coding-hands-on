/**
 * Community Rules ("Thể lệ") screen — node 6885:10860 ([iOS] Thể lệ).
 * Static rules content: Hero-badge tiers (by unique senders), the 6-icon Secret
 * Box reward mechanic, and the National Kudos prize. Two actions at the bottom:
 * "Đóng" (go back) and "Viết Kudos" (open the Write Kudo screen).
 * Layout: kv-bg ImageBackground + back header + scrollable content.
 */
import React from 'react';
import {
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const HERO_BG = require('../../assets/home/hero-bg.png');
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from '../../i18n/i18n-context';
import type { TranslationKey } from '../../i18n/types';
import type { AppStackNavigationProp } from '../../navigation/types';
import { HeroTierRow } from './components/hero-tier-row';
import { RewardIcons } from './components/reward-icons';
import { styles } from './community-rules-screen.styles';

const TIERS: ReadonlyArray<{
  label: string;
  threshold: TranslationKey;
  desc: TranslationKey;
}> = [
  {
    label: 'New Hero',
    threshold: 'community_rules.tier_new_threshold',
    desc: 'community_rules.tier_new_desc',
  },
  {
    label: 'Rising Hero',
    threshold: 'community_rules.tier_rising_threshold',
    desc: 'community_rules.tier_rising_desc',
  },
  {
    label: 'Super Hero',
    threshold: 'community_rules.tier_super_threshold',
    desc: 'community_rules.tier_super_desc',
  },
  {
    label: 'Legend Hero',
    threshold: 'community_rules.tier_legend_threshold',
    desc: 'community_rules.tier_legend_desc',
  },
];

export function CommunityRulesScreen(): React.JSX.Element {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<AppStackNavigationProp>();

  return (
    <View style={styles.root}>
      <Image source={HERO_BG} style={styles.heroBg} resizeMode="stretch" accessibilityElementsHidden />
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Text style={styles.chevron}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('community_rules.header')}</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {/* Intro */}
        <Text style={styles.pageTitle}>{t('community_rules.header')}</Text>
        <Text style={styles.sectionHeading}>
          {t('community_rules.intro_subtitle')}
        </Text>
        <Text style={styles.body}>{t('community_rules.intro_desc')}</Text>

        <View style={styles.divider} />

        {/* Hero tiers */}
        {TIERS.map(tier => (
          <HeroTierRow
            key={tier.label}
            label={tier.label}
            threshold={t(tier.threshold)}
            description={t(tier.desc)}
          />
        ))}

        {/* Reward — collect 6 icons */}
        <Text style={[styles.sectionHeading, styles.gold]}>
          {t('community_rules.reward_title')}
        </Text>
        <Text style={styles.body}>{t('community_rules.reward_desc')}</Text>
        <View style={styles.iconsWrap}>
          <RewardIcons />
        </View>
        <Text style={styles.body}>{t('community_rules.reward_footer')}</Text>

        {/* National Kudos */}
        <Text style={[styles.sectionHeading, styles.nationalTitle]}>
          {t('community_rules.national_title')}
        </Text>
        <Text style={styles.body}>{t('community_rules.national_desc')}</Text>
      </ScrollView>

      {/* Actions */}
      <View style={[styles.actions, { paddingBottom: insets.bottom + 12 }]}>
        <TouchableOpacity
          style={[styles.actionButton, styles.closeButton]}
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel={t('community_rules.close')}>
          <Text style={styles.closeLabel}>{t('community_rules.close')}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.writeButton]}
          onPress={() => navigation.navigate('WriteKudo')}
          accessibilityRole="button"
          accessibilityLabel={t('community_rules.write_kudo')}>
          <Text style={styles.writeLabel}>
            {t('community_rules.write_kudo')}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
