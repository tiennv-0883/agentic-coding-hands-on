import React, { useCallback, useRef } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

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
          style={styles.penIcon}
          resizeMode="contain"
        />
      </TouchableOpacity>

      {/* "/" separator — node I6885:9058;75:2165 (Montserrat 24/400, #00101A) */}
      <Text style={styles.separator}>/</Text>

      <TouchableOpacity
        style={styles.fabButton}
        onPress={() => guardedPress(onKudosPress)}
        accessibilityRole="button"
        accessibilityLabel="Kudos Feed"
        hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}>
        {/* Sun* "S" — node I6885:9058;75:2166: keep original red (no tint) */}
        <Image
          source={require('../../../assets/home/kudos-fab-logo.png')}
          style={styles.kudosIcon}
          resizeMode="contain"
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  // Node 6885:9058: inline-flex, box-shadow '0 4px 4px 0 rgba(0,0,0,0.25), 0 0 6px 0 #FAE287'
  // Node I6885:9058;75:2162 button: width 89, height 48, padding 8, borderRadius 100px, gap 8
  // backgroundColor rgba(255,234,158,1) = cream gold
  // Position: FAB y1790..1838, nav top y1870 → gap = 1870-1838 = 32px above tab bar.
  // right: frameW 375 - endX 355 = 20.
  fab: {
    position: 'absolute',
    bottom: 32,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,234,158,1)',
    borderRadius: 100,
    paddingVertical: 8,
    paddingHorizontal: 8,
    gap: 8,
    // box-shadow: 0 4px 4px 0 rgba(0,0,0,0.25), 0 0 6px 0 #FAE287
    shadowColor: '#FAE287',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.8,
    shadowRadius: 6,
    elevation: 8,
  },
  // Each icon touchable — no extra padding, icons are 24x24
  fabButton: {
    padding: 0,
  },
  // Pencil icon — node I6885:9058;75:2164: 24x24, dark navy (asset already dark; tint guards consistency)
  penIcon: {
    width: 24,
    height: 24,
    tintColor: '#00101A',
  },
  // Sun* "S" icon — node I6885:9058;75:2166: 24x24, keeps its original red (no tint)
  kudosIcon: {
    width: 24,
    height: 24,
  },
  // "/" separator glyph — node I6885:9058;75:2165: Montserrat 24/400, dark #00101A
  separator: {
    fontFamily: 'Montserrat',
    fontWeight: '400',
    fontSize: 24,
    lineHeight: 32,
    color: '#00101A',
    textAlign: 'center',
  },
});
