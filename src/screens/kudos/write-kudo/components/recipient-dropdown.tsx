import React from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { RecipientOption } from './recipient-search-modal';

const FONT = 'Montserrat';

interface RecipientDropdownProps {
  visible: boolean;
  results: RecipientOption[];
  onSelect: (id: string) => void;
  loading?: boolean;
}

/**
 * Inline dark dropdown anchored below the recipient field.
 * Node 6891:17450: position absolute, top '100%', bg #00070C, border 1 #998C5F,
 * borderRadius 8, padding 6, zIndex 20, maxHeight 220.
 * First row is highlighted with rgba(255,234,158,0.20) bg.
 */
export function RecipientDropdown({
  visible,
  results,
  onSelect,
  loading = false,
}: RecipientDropdownProps): React.JSX.Element | null {
  if (!visible) return null;

  return (
    <View style={styles.dropdown}>
      {loading ? (
        <ActivityIndicator
          style={styles.loader}
          color="#FFEA9E"
          accessibilityLabel="Đang tải danh sách"
        />
      ) : (
        <ScrollView
          style={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}>
          {results.length === 0 ? (
            <Text style={styles.emptyText}>Không tìm thấy kết quả.</Text>
          ) : (
            results.map((item, index) => (
              <DropdownRow
                key={item.id}
                item={item}
                highlighted={index === 0}
                onSelect={() => onSelect(item.id)}
              />
            ))
          )}
        </ScrollView>
      )}
    </View>
  );
}

// ─── Internal row ─────────────────────────────────────────────────────────────

interface DropdownRowProps {
  item: RecipientOption;
  highlighted: boolean;
  onSelect: () => void;
}

function DropdownRow({ item, highlighted, onSelect }: DropdownRowProps): React.JSX.Element {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.row,
        highlighted && styles.rowHighlighted,
        pressed && styles.rowPressed,
      ]}
      onPress={onSelect}
      accessibilityRole="button"
      accessibilityLabel={`${item.name}, ${item.roleCode}`}>
      {/* Avatar */}
      <View style={styles.avatarCell}>
        {item.avatarUrl ? (
          <Image source={{ uri: item.avatarUrl }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarFallback}>
            <Text style={styles.avatarInitial}>
              {item.name.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
      </View>

      {/* Name + role */}
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.role} numberOfLines={1}>
          {item.roleCode}
        </Text>
      </View>
    </Pressable>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  // Node 6891:17450: dark anchored panel
  dropdown: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    marginTop: 4,
    backgroundColor: '#00070C',
    borderWidth: 1,
    borderColor: '#998C5F',
    borderRadius: 8,
    padding: 6,
    zIndex: 20,
    elevation: 20,
  },
  scroll: {
    maxHeight: 220,
  },
  loader: {
    marginVertical: 16,
  },
  emptyText: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 12,
    color: '#999999',
    textAlign: 'center',
    paddingVertical: 12,
  },
  // Row: height 60, row align center, paddingHorizontal 6
  row: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    borderRadius: 2,
  },
  // First row highlight: rgba(255,234,158,0.20)
  rowHighlighted: {
    backgroundColor: 'rgba(255,234,158,0.20)',
  },
  rowPressed: {
    backgroundColor: 'rgba(255,234,158,0.10)',
  },
  // Avatar cell: ~60-wide padded cell
  avatarCell: {
    width: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Avatar: 40×40 circle, border 1.869 #FFF, bg #EEE
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.869,
    borderColor: '#FFFFFF',
    backgroundColor: '#EEEEEE',
  },
  avatarFallback: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.869,
    borderColor: '#FFFFFF',
    backgroundColor: '#EEEEEE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    fontFamily: FONT,
    fontWeight: '600',
    fontSize: 14,
    color: '#00070C',
  },
  // Text column
  info: {
    flex: 1,
    paddingLeft: 4,
  },
  // Name: Montserrat 600/700, 14, white
  name: {
    fontFamily: FONT,
    fontWeight: '700',
    fontSize: 14,
    lineHeight: 20,
    color: '#FFFFFF',
  },
  // Unit/role: Montserrat 400, 12, grey
  role: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 16,
    color: '#999999',
    marginTop: 1,
  },
});
