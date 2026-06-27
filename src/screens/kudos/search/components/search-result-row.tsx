import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { SearchSunnerItem } from '../../../../data/use-search-sunners-paged';

const FONT = 'Montserrat';

interface SearchResultRowProps {
  item: SearchSunnerItem;
  onPress: () => void;
}

/**
 * Single sunner row in the search results list.
 * Design (component 490:5562): avatar (40, circle) + name (white) + department (grey).
 * Avatar falls back to the first initial when the sunner has no avatar_url.
 */
export function SearchResultRow({
  item,
  onPress,
}: SearchResultRowProps): React.JSX.Element {
  return (
    <Pressable
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${item.fullName}${
        item.departmentName ? `, ${item.departmentName}` : ''
      }`}>
      {item.avatarUrl ? (
        <Image source={{ uri: item.avatarUrl }} style={styles.avatar} />
      ) : (
        <View style={styles.avatarFallback}>
          <Text style={styles.avatarInitial}>
            {item.fullName.charAt(0).toUpperCase()}
          </Text>
        </View>
      )}
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {item.fullName}
        </Text>
        {item.departmentName ? (
          <Text style={styles.department} numberOfLines={1}>
            {item.departmentName}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 12,
  },
  rowPressed: {
    backgroundColor: 'rgba(255,234,158,0.06)',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2E3940',
  },
  avatarFallback: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2E3940',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    fontFamily: FONT,
    fontWeight: '600',
    fontSize: 16,
    color: '#FFEA9E',
  },
  info: {
    flex: 1,
  },
  name: {
    fontFamily: FONT,
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 22,
    color: '#FFFFFF',
  },
  department: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 20,
    color: '#8A949B',
    marginTop: 2,
  },
});
