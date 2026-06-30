/**
 * Community Standards ("Tiêu chuẩn cộng đồng") screen — node 6885:10806.
 * Static content: a ROOT FURTHER wordmark, the Community Standards section
 * (intro + spam warning + 10 numbered violation criteria) and the Security
 * Standards section. Reached from the Notifications content_hidden inline link.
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
import { styles } from './community-standards-screen.styles';

const CRITERIA: TranslationKey[] = [
  'community_standards.criteria_1',
  'community_standards.criteria_2',
  'community_standards.criteria_3',
  'community_standards.criteria_4',
  'community_standards.criteria_5',
  'community_standards.criteria_6',
  'community_standards.criteria_7',
  'community_standards.criteria_8',
  'community_standards.criteria_9',
  'community_standards.criteria_10',
];

export function CommunityStandardsScreen(): React.JSX.Element {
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
        <Text style={styles.headerTitle}>
          {t('community_standards.header')}
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}>
        {/* ROOT FURTHER wordmark (styled-text placeholder for the logo asset) */}
        <Text style={styles.wordmark}>ROOT{'\n'}FURTHER</Text>

        {/* Community Standards */}
        <Text style={styles.sectionTitle}>
          {t('community_standards.community_title')}
        </Text>
        <Text style={styles.lead}>{t('community_standards.community_intro')}</Text>
        <Text style={styles.body}>
          {t('community_standards.community_warning')}
        </Text>

        {CRITERIA.map((key, i) => (
          <View key={key} style={styles.criterionRow}>
            <Text style={styles.criterionNum}>{i + 1}.</Text>
            <Text style={styles.criterionText}>{t(key)}</Text>
          </View>
        ))}

        <View style={styles.divider} />

        {/* Security Standards */}
        <Text style={styles.sectionTitle}>
          {t('community_standards.security_title')}
        </Text>
        <Text style={styles.lead}>{t('community_standards.security_intro')}</Text>
        <Text style={styles.bullet}>
          {'•'}  {t('community_standards.security_info')}
        </Text>
        <Text style={styles.bullet}>
          {'•'}  {t('community_standards.security_sharing')}
        </Text>
        <Text style={styles.support}>
          {t('community_standards.security_support')}
        </Text>
      </ScrollView>
    </View>
  );
}
