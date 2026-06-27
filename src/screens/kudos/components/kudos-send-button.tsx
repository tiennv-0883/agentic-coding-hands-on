import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useTranslation } from '../../../i18n/i18n-context';

interface KudosSendButtonProps {
  onPress?: () => void;
}

/**
 * KudosSendButton — always-enabled tappable prompt for composing a kudo.
 * Node 6885:9083 (335×40, row, gap 8, padding 10, x20 y251).
 *
 * Layout (left → right):
 *   Pencil icon (MM_MEDIA_Pen.png) 24×24, tint cream #FFEA9E
 *   Label "Hôm nay, bạn muốn gửi kudos đến ai?", flex 1, center, white
 *
 * The parent (kudos-screen) owns horizontal positioning (paddingHorizontal 20).
 * This component fills available width (alignSelf stretch).
 */
export function KudosSendButton({
  onPress,
}: KudosSendButtonProps): React.JSX.Element {
  const { t } = useTranslation();

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={t('kudos.send_button.label')}>
      {/* Pencil icon — node 28:2013, mm_media_icon, 24×24 */}
      <Image
        source={require('../../../assets/home/MM_MEDIA_Pen.png')}
        style={styles.icon}
        resizeMode="contain"
        accessibilityElementsHidden
      />

      {/* Label — node 28:2014 */}
      <Text style={styles.label}>{t('kudos.send_button.label')}</Text>
    </TouchableOpacity>
  );
}

const FONT_FAMILY = 'Montserrat';

const styles = StyleSheet.create({
  // node 6885:9083: row, height 40, padding 10, gap 8,
  // bg rgba(255,234,158,0.10), border 1px #998C5F, borderRadius 4
  container: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    height: 40,
    padding: 10,
    gap: 8,
    alignItems: 'center',
    backgroundColor: 'rgba(255,234,158,0.10)',
    borderWidth: 1,
    borderColor: '#998C5F',
    borderRadius: 4,
  },
  // node 28:2013: 24×24, tint cream to match design palette
  icon: {
    width: 24,
    height: 24,
    tintColor: '#FFEA9E',
  },
  // node 28:2014: Montserrat 500, 14px, lineHeight 20, white, flex 1, center
  label: {
    fontFamily: FONT_FAMILY,
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 20,
    color: '#FFFFFF',
    flex: 1,
    textAlign: 'center',
  },
});
