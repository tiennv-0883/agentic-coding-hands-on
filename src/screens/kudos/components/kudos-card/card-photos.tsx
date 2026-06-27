import React from 'react';
import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import { COLORS } from './kudos-card.styles';

interface CardPhotosProps {
  photoUrls: string[];
  onPhotoPress?: (index: number) => void;
}

/**
 * Feed-variant photo strip — renders up to 3 thumbnails side by side.
 * Extra photos beyond 3 are silently omitted (integration phase adds "+N" overlay).
 * Node context: feed card only, sits between body box and action row.
 */
export function CardPhotos({
  photoUrls,
  onPhotoPress,
}: CardPhotosProps): React.JSX.Element | null {
  const visible = photoUrls.slice(0, 3);
  if (visible.length === 0) {
    return null;
  }

  return (
    <View style={photoStyles.strip}>
      {visible.map((uri, idx) => (
        <TouchableOpacity
          key={uri}
          style={photoStyles.thumbWrap}
          onPress={() => onPhotoPress?.(idx)}
          disabled={!onPhotoPress}
          accessibilityRole="imagebutton"
          accessibilityLabel={`Photo ${idx + 1}`}>
          <Image
            source={{ uri }}
            style={photoStyles.thumb}
            resizeMode="cover"
          />
        </TouchableOpacity>
      ))}
    </View>
  );
}

const photoStyles = StyleSheet.create({
  // Row of thumbnails, gap 4, full width
  strip: {
    flexDirection: 'row',
    gap: 4,
    width: '100%',
  },

  // Each thumbnail occupies equal share of the row
  thumbWrap: {
    flex: 1,
    height: 64,
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor: COLORS.cream,
  },

  thumb: {
    width: '100%',
    height: '100%',
  },
});
