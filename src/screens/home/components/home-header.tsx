import React from 'react';
import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LanguageSelector } from '../../login/components/language-selector';
import type { Language } from '../../../i18n/types';

interface HomeHeaderProps {
  hasUnread: boolean;
  selectedLanguage: Language;
  onLanguageChange: (lang: Language) => void;
  onSearchPress: () => void;
  onBellPress: () => void;
}

/**
 * Sticky header: SAA logo (left) | language switcher | search | bell+badge (right).
 * TC_GUI_006: badge dot shown when hasUnread is true, hidden otherwise.
 * TC_FUN_006: bell → Notifications
 * TC_FUN_007: search → Search screen
 * TC_FUN_019: language switcher modal
 */
export function HomeHeader({
  hasUnread,
  selectedLanguage,
  onLanguageChange,
  onSearchPress,
  onBellPress,
}: HomeHeaderProps): React.JSX.Element {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
      {/* Header gradient bg — node 6885:9057: 180deg #00101A → transparent, opacity 0.9 */}
      <Svg
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
        accessibilityElementsHidden>
        <Defs>
          <LinearGradient id="headerGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#00101A" stopOpacity={1} />
            <Stop offset="0.7644" stopColor="#00101A" stopOpacity={0.3} />
            <Stop offset="0.8462" stopColor="#00101A" stopOpacity={0.2} />
            <Stop offset="0.887" stopColor="#00101A" stopOpacity={0.15} />
            <Stop offset="0.9279" stopColor="#00101A" stopOpacity={0.1} />
            <Stop offset="0.9639" stopColor="#00101A" stopOpacity={0.05} />
            <Stop offset="1" stopColor="#00101A" stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect
          x="0"
          y="0"
          width="100%"
          height="100%"
          fill="url(#headerGrad)"
          opacity={0.9}
        />
      </Svg>

      {/* SAA logo */}
      <Image
        source={require('../../../assets/login/logo-saa.png')}
        style={styles.logo}
        resizeMode="contain"
        accessibilityLabel="Sun* Annual Awards logo"
      />

      <View style={styles.actions}>
        <LanguageSelector
          selectedLanguage={selectedLanguage}
          onLanguageChange={onLanguageChange}
        />

        <TouchableOpacity
          onPress={onSearchPress}
          style={styles.iconButton}
          accessibilityRole="button"
          accessibilityLabel="Search"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Image
            source={require('../../../assets/home/mm_media_search.png')}
            style={styles.icon}
            resizeMode="contain"
          />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onBellPress}
          style={styles.iconButton}
          accessibilityRole="button"
          accessibilityLabel={hasUnread ? 'Notifications (unread)' : 'Notifications'}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Image
            source={require('../../../assets/home/mm_media_notification.png')}
            style={styles.icon}
            resizeMode="contain"
          />
          {hasUnread && <View style={styles.badge} />}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Node 6885:9057: width 375, height 104, gradient bg, opacity 0.9
  // Logo @ x20 y52 → paddingTop = 52 (handled via insets + paddingBottom to reach 96px bottom of actions)
  // Actions row @ x233 y64, ends at x355 y96 → gap 10px from design
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  logo: {
    // Node I6885:9057;88:1827: 48x44 @ x20 y52
    width: 48,
    height: 44,
  },
  actions: {
    // Node I6885:9057;88:1828: 122x32, gap 10, row, alignItems center
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconButton: {
    position: 'relative',
    padding: 0,
  },
  icon: {
    // Nodes mm_media_search + mm_media_notification: 24x24
    width: 24,
    height: 24,
  },
  badge: {
    // Node mm_media_Badge/Dot: 8x8, borderRadius 100px
    position: 'absolute',
    top: -2,
    right: -2,
    width: 8,
    height: 8,
    borderRadius: 100,
    backgroundColor: '#FF4444',
    borderWidth: 1,
    borderColor: '#00101A',
  },
});
