import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const FONT = 'Montserrat';
const MAX_HASHTAGS = 5;

export interface HashtagItem {
  id: string;
  tag: string;
}

interface HashtagFieldProps {
  selected: HashtagItem[];
  onOpenPicker: () => void;
  onRemove: (id: string) => void;
}

/**
 * Hashtag field: chips for selected tags + add button.
 * Node 6885:9324: row with chips inline, "+ Hashtag (Tối đa 5)" button.
 * Add button disabled when 5 tags already selected.
 */
export function HashtagField({
  selected,
  onOpenPicker,
  onRemove,
}: HashtagFieldProps): React.JSX.Element {
  const isMaxReached = selected.length >= MAX_HASHTAGS;

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
        keyboardShouldPersistTaps="handled">
        {selected.map(item => (
          <HashtagChip key={item.id} tag={item.tag} onRemove={() => onRemove(item.id)} />
        ))}

        <TouchableOpacity
          style={[styles.addButton, isMaxReached && styles.addButtonDisabled]}
          onPress={onOpenPicker}
          disabled={isMaxReached}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Thêm hashtag"
          accessibilityState={{ disabled: isMaxReached }}>
          <Text style={[styles.addButtonLabel, isMaxReached && styles.addButtonLabelDisabled]}>
            + Hashtag (Tối đa {MAX_HASHTAGS})
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

// ─── Chip sub-component ───────────────────────────────────────────────────────

interface HashtagChipProps {
  tag: string;
  onRemove: () => void;
}

function HashtagChip({ tag, onRemove }: HashtagChipProps): React.JSX.Element {
  return (
    <View style={styles.chip}>
      <Text style={styles.chipText} numberOfLines={1}>
        #{tag}
      </Text>
      <Pressable
        onPress={onRemove}
        style={styles.chipRemove}
        hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
        accessibilityRole="button"
        accessibilityLabel={`Remove #${tag}`}>
        <Text style={styles.chipRemoveIcon}>×</Text>
      </Pressable>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'flex-end',
  },
  chipsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'nowrap',
  },
  // Chip: cream-tinted pill with border
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 0.447,
    borderColor: '#998C5F',
    backgroundColor: 'rgba(255,234,158,0.15)',
    borderRadius: 12,
    paddingVertical: 4,
    paddingLeft: 8,
    paddingRight: 6,
    gap: 4,
  },
  chipText: {
    fontFamily: FONT,
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 16,
    color: '#00101A',
    maxWidth: 80,
  },
  chipRemove: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipRemoveIcon: {
    fontSize: 14,
    lineHeight: 16,
    color: '#998C5F',
    fontWeight: '600',
  },
  // Add button: outlined, cream tint
  addButton: {
    borderWidth: 0.447,
    borderColor: '#998C5F',
    borderRadius: 12,
    paddingVertical: 4,
    paddingHorizontal: 10,
    backgroundColor: 'rgba(255,234,158,0.08)',
  },
  addButtonDisabled: {
    opacity: 0.4,
  },
  addButtonLabel: {
    fontFamily: FONT,
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 16,
    color: '#998C5F',
  },
  addButtonLabelDisabled: {
    color: '#666666',
  },
});
