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
 * Image field: thumbnail row + add button (hidden when 5 images selected).
 * Node 6885:9346: label "Image" + thumbnails + "+ Image (Tối đa 5)".
 * onAdd triggers image picker (caller wires react-native-image-picker).
 */
export function ImageField({ uris, onAdd, onRemove }: ImageFieldProps): React.JSX.Element {
  const isMaxReached = uris.length >= MAX_IMAGES;

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.thumbRow}
        keyboardShouldPersistTaps="handled">
        {uris.map((uri, index) => (
          <Thumbnail key={`${uri}-${index}`} uri={uri} onRemove={() => onRemove(index)} />
        ))}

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
      </ScrollView>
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
  container: {
    flex: 1,
    alignItems: 'flex-end',
  },
  thumbRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'nowrap',
  },
  thumbWrapper: {
    position: 'relative',
  },
  thumb: {
    width: 56,
    height: 56,
    borderRadius: 4,
    borderWidth: 0.447,
    borderColor: '#998C5F',
    backgroundColor: '#2E3940',
  },
  removeBtn: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#00101A',
    borderWidth: 1,
    borderColor: '#998C5F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeBtnIcon: {
    fontSize: 13,
    lineHeight: 15,
    color: '#FFEA9E',
    fontWeight: '700',
  },
  addButton: {
    borderWidth: 0.447,
    borderColor: '#998C5F',
    borderRadius: 4,
    paddingVertical: 6,
    paddingHorizontal: 10,
    backgroundColor: 'rgba(255,234,158,0.08)',
    height: 56,
    justifyContent: 'center',
  },
  addButtonLabel: {
    fontFamily: FONT,
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 16,
    color: '#998C5F',
  },
});
