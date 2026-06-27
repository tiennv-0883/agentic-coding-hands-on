import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const FONT = 'Montserrat';

interface WriteKudoHeaderProps {
  onBack: () => void;
}

/**
 * Top navigation for Write Kudo screen.
 * Node 6885:9276: back chevron (‹) left + centered title "New Kudo".
 * Floats over the dark keyvisual background using safe-area top inset.
 */
export function WriteKudoHeader({ onBack }: WriteKudoHeaderProps): React.JSX.Element {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
      <TouchableOpacity
        onPress={onBack}
        style={styles.backButton}
        accessibilityRole="button"
        accessibilityLabel="Go back"
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
        <Text style={styles.chevron}>‹</Text>
      </TouchableOpacity>

      <Text style={styles.title} numberOfLines={1}>
        New Kudo
      </Text>

      {/* Spacer to keep title centered */}
      <View style={styles.spacer} />
    </View>
  );
}

const styles = StyleSheet.create({
  // Node 6885:9276: row, space-between, floating over bg
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  backButton: {
    width: 32,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  chevron: {
    fontFamily: FONT,
    fontSize: 28,
    lineHeight: 32,
    color: '#FFFFFF',
    fontWeight: '300',
  },
  title: {
    flex: 1,
    fontFamily: FONT,
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 22,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  // Mirror back button width to keep title centered
  spacer: {
    width: 32,
  },
});
