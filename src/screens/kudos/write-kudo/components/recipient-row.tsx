import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { RecipientOption } from './recipient-search-modal';

const FONT = 'Montserrat';

interface RecipientRowProps {
  item: RecipientOption;
  onSelect: () => void;
}

/**
 * Single row in the recipient search list.
 * Shows avatar (or initial fallback) + name + roleCode.
 */
export function RecipientRow({ item, onSelect }: RecipientRowProps): React.JSX.Element {
  return (
    <Pressable
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
      onPress={onSelect}
      accessibilityRole="button"
      accessibilityLabel={`${item.name}, ${item.roleCode}`}>
      {item.avatarUrl ? (
        <Image source={{ uri: item.avatarUrl }} style={styles.avatar} />
      ) : (
        <View style={styles.avatarFallback}>
          <Text style={styles.avatarInitial}>
            {item.name.charAt(0).toUpperCase()}
          </Text>
        </View>
      )}
      <View style={styles.rowInfo}>
        <Text style={styles.rowName} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.rowRole} numberOfLines={1}>
          {item.roleCode}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#2E3940',
    gap: 12,
  },
  rowPressed: {
    backgroundColor: 'rgba(255,234,158,0.06)',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#2E3940',
  },
  avatarFallback: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#2E3940',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    fontFamily: FONT,
    fontWeight: '600',
    fontSize: 14,
    color: '#FFEA9E',
  },
  rowInfo: {
    flex: 1,
  },
  rowName: {
    fontFamily: FONT,
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 20,
    color: '#FFFFFF',
  },
  rowRole: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 16,
    color: '#999999',
    marginTop: 2,
  },
});
