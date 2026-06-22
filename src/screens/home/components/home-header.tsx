import React from 'react';
import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';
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
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 10,
    backgroundColor: 'rgba(0,16,26,0.95)',
  },
  logo: {
    width: 48,
    height: 44,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  iconButton: {
    position: 'relative',
    padding: 4,
  },
  icon: {
    width: 24,
    height: 24,
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF4444',
    borderWidth: 1,
    borderColor: '#00101A',
  },
});
