import React, { useCallback, useRef } from 'react';
import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';

interface HomeFabProps {
  onPenPress: () => void;
  onKudosPress: () => void;
}

/** Debounce window in ms to prevent double-tap navigation. */
const DOUBLE_TAP_GUARD_MS = 600;

/**
 * Floating Action Button — pill with Pencil (→ WriteKudo) + S/Kudos (→ KudosFeed).
 * Absolute positioned bottom-right above the tab bar.
 * TC_FUN_012: FAB pen → WriteKudo (double-tap guard)
 * TC_FUN_013: FAB Kudos → KudosFeed
 * TC_FUN_020: double-tap guard — ignore taps while navigation already fired
 */
export function HomeFab({
  onPenPress,
  onKudosPress,
}: HomeFabProps): React.JSX.Element {
  const lastNavAt = useRef<number>(0);

  const guardedPress = useCallback(
    (handler: () => void) => {
      const now = Date.now();
      if (now - lastNavAt.current < DOUBLE_TAP_GUARD_MS) {
        return;
      }
      lastNavAt.current = now;
      handler();
    },
    [],
  );

  return (
    <View style={styles.fab}>
      <TouchableOpacity
        style={styles.fabButton}
        onPress={() => guardedPress(onPenPress)}
        accessibilityRole="button"
        accessibilityLabel="Write Kudo"
        hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}>
        <Image
          source={require('../../../assets/home/MM_MEDIA_Pen.png')}
          style={styles.fabIcon}
          resizeMode="contain"
        />
      </TouchableOpacity>

      <View style={styles.divider} />

      <TouchableOpacity
        style={styles.fabButton}
        onPress={() => guardedPress(onKudosPress)}
        accessibilityRole="button"
        accessibilityLabel="Kudos Feed"
        hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}>
        <Image
          source={require('../../../assets/home/kudos-fab-logo.png')}
          style={styles.fabIcon}
          resizeMode="contain"
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFEA9E',
    borderRadius: 28,
    paddingVertical: 10,
    paddingHorizontal: 14,
    gap: 4,
    // Shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  fabButton: {
    padding: 4,
  },
  fabIcon: {
    width: 24,
    height: 24,
    tintColor: '#00101A',
  },
  divider: {
    width: 1,
    height: 22,
    backgroundColor: 'rgba(0,16,26,0.25)',
    marginHorizontal: 4,
  },
});
