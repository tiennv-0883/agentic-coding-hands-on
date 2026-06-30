import React from 'react';
import { Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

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
 * Hashtag field: label "Hashtag *" on left + chips/add-button on right.
 * Node 6885:9324: gap 12, flexDirection row, alignItems center.
 *   - 6885:9325: label "Hashtag" (500, 14px) + red "*"
 *   - 6885:9328: chip group (wraps) + add button
 */
export function HashtagField({
  selected,
  onOpenPicker,
  onRemove,
}: HashtagFieldProps): React.JSX.Element {
  const isMaxReached = selected.length >= MAX_HASHTAGS;

  return (
    <View style={styles.row}>
      {/* Label column — node 6885:9325 */}
      <View style={styles.labelContainer}>
        <Text style={styles.label}>Hashtag</Text>
        <Text style={styles.asterisk}> *</Text>
      </View>

      {/* Tag group + add button — node 6885:9328 */}
      <View style={styles.container}>
        {/* Chips wrap onto multiple rows (design 6885:9940 Tag Group) */}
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
      </View>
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
  // Outer row — node 6885:9324: gap 12, row, alignItems center
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  // Label column — node 6885:9325: 70px wide, row, alignItems center
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    width: 70,
    flexShrink: 0,
  },
  // Label text — node 6885:9326: Montserrat 500 14px #00101A
  label: {
    fontFamily: FONT,
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 20,
    color: '#00101A',
  },
  // Red asterisk — node 6885:9327
  asterisk: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 20,
    color: '#CF1322',
  },
  // Tag group — chips + add button wrap onto multiple rows (left-aligned).
  container: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 4,
  },
  // Chip: white pill, border 0.447 #998C5F, radius 3.574 (design Button 6885:9970)
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 0.447,
    borderColor: '#998C5F',
    backgroundColor: '#FFFFFF',
    borderRadius: 3.574,
    paddingVertical: 4,
    paddingLeft: 8,
    paddingRight: 6,
    gap: 4,
  },
  chipText: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 16,
    color: '#00101A',
    // Display uppercase only — the underlying tag value stays lowercase.
    textTransform: 'uppercase',
  },
  chipRemove: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipRemoveIcon: {
    fontSize: 14,
    lineHeight: 16,
    color: '#00101A',
    fontWeight: '600',
  },
  // Add button: white pill, same border/radius as a chip.
  addButton: {
    borderWidth: 0.447,
    borderColor: '#998C5F',
    borderRadius: 3.574,
    paddingVertical: 4,
    paddingHorizontal: 10,
    backgroundColor: '#FFFFFF',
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
