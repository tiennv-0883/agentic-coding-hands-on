import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

const FONT = 'Montserrat';

/**
 * The 6 exclusive SAA reward icons (brand names, identical across languages),
 * shown in the order they appear in the Thể lệ design (node 6885:10933).
 */
export const REWARD_ICONS = [
  'Revival',
  'Touch of Light',
  'Stay Gold',
  'Flow to Horizon',
  'Beyond the Boundary',
  'Root Further',
] as const;

/**
 * Grid of the 6 collectible reward icons: a gold-ring placeholder circle + the
 * icon name. Real icon artwork is hand-exported later (placeholder for now).
 */
export function RewardIcons(): React.JSX.Element {
  return (
    <View style={styles.grid} testID="reward-icons">
      {REWARD_ICONS.map(name => (
        <View key={name} style={styles.item}>
          <View style={styles.ring} />
          <Text style={styles.name} numberOfLines={2}>
            {name}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 16,
  },
  item: {
    width: '15%',
    alignItems: 'center',
    gap: 6,
  },
  ring: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#998C5F',
    backgroundColor: 'rgba(255,234,158,0.06)',
  },
  name: {
    fontFamily: FONT,
    fontWeight: '500',
    fontSize: 9,
    lineHeight: 12,
    color: 'rgba(255,255,255,0.75)',
    textAlign: 'center',
  },
});
