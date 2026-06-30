import React from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const FONT = 'Montserrat';
const MAX_IMAGES = 5;

interface ImageFieldProps {
  uris: string[];
  onAdd: () => void;
  onRemove: (index: number) => void;
}

/**
 * Image field: label "Image" (no *) on left + thumbnail row + add button on right.
 * Node 6885:9346: gap 12, flexDirection row, alignItems flex-start.
 *   - 6885:9347: label "Image" (400, 14px, #00101A)
 *   - 6885:9350: column (gap 8): thumbnail list row + add button pill
 * Thumbnail (6885:9352): 32×32, border #998C5F, radius 8.043, bg #FFF.
 * Add button (6885:9357): border 0.447 #998C5F, radius 3.574, bg #FFF, height 32.
 */
export function ImageField({ uris, onAdd, onRemove }: ImageFieldProps): React.JSX.Element {
  const isMaxReached = uris.length >= MAX_IMAGES;

  return (
    <View style={styles.row}>
      {/* Label — node 6885:9348: Montserrat 400 14px #00101A */}
      <Text style={styles.label}>Image</Text>

      {/* Content column — node 6885:9350 */}
      <View style={styles.contentColumn}>
        {/* Thumbnail list row */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.thumbRow}
          keyboardShouldPersistTaps="handled">
          {uris.map((uri, index) => (
            <Thumbnail key={`${uri}-${index}`} uri={uri} onRemove={() => onRemove(index)} />
          ))}
        </ScrollView>

        {!isMaxReached && (
          <TouchableOpacity
            style={styles.addButton}
            onPress={onAdd}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Thêm ảnh">
            <Text style={styles.addButtonLabel}>
              + Image (Tối đa {MAX_IMAGES})
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

// ─── Thumbnail sub-component ──────────────────────────────────────────────────

interface ThumbnailProps {
  uri: string;
  onRemove: () => void;
}

function Thumbnail({ uri, onRemove }: ThumbnailProps): React.JSX.Element {
  return (
    <View style={styles.thumbWrapper}>
      <Image
        source={{ uri }}
        style={styles.thumb}
        resizeMode="cover"
        accessibilityLabel="Selected image"
      />
      <Pressable
        style={styles.removeBtn}
        onPress={onRemove}
        hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
        accessibilityRole="button"
        accessibilityLabel="Remove image">
        <Text style={styles.removeBtnIcon}>×</Text>
      </Pressable>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  // Outer row — node 6885:9346: gap 12, row, alignItems flex-start
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  // Label — node 6885:9348: Montserrat 400 14px #00101A
  label: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 20,
    color: '#00101A',
    width: 46,
    flexShrink: 0,
  },
  // Content column — node 6885:9350: gap 8, column
  contentColumn: {
    flex: 1,
    flexDirection: 'column',
    gap: 8,
  },
  thumbRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexWrap: 'nowrap',
    // Room so the corner remove-badge isn't clipped by the ScrollView.
    paddingTop: 6,
    paddingRight: 6,
  },
  thumbWrapper: {
    position: 'relative',
  },
  // Thumbnail — node 6885:9352 (image 6885:I…5609): 32×32, square-ish radius
  // 1.787, thin gold border (design uses #FFEA9E on the image).
  thumb: {
    width: 32,
    height: 32,
    borderRadius: 2,
    borderWidth: 0.447,
    borderColor: '#FFEA9E',
    backgroundColor: '#2E3940',
  },
  // Remove badge — design Button (6885:I…5610): small red #D4271D circle + white ×.
  removeBtn: {
    position: 'absolute',
    top: -3,
    right: -3,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#D4271D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeBtnIcon: {
    fontSize: 7,
    lineHeight: 9,
    color: '#FFFFFF',
    fontWeight: '700',
    textAlign: 'center',
  },
  // Add button — node 6885:9357: border 0.447 #998C5F, radius 3.574, bg #FFF, height 32
  addButton: {
    borderWidth: 0.447,
    borderColor: '#998C5F',
    borderRadius: 3.574,
    paddingVertical: 1.787,
    paddingHorizontal: 3.574,
    backgroundColor: '#FFFFFF',
    height: 32,
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  addButtonLabel: {
    fontFamily: FONT,
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 16,
    color: '#998C5F',
  },
});
