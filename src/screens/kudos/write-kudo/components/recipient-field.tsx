import React from 'react';
import { Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const IC_ARROW_DOWN = require('../../../../assets/new/ic-arow-donw.png');

const FONT = 'Montserrat';

interface RecipientFieldProps {
  value: string;
  onChangeText: (t: string) => void;
  onFocus: () => void;
  onClear: () => void;
}

/**
 * Inline combobox field for recipient selection.
 * Node 6891:17231: border 0.447 #998C5F, bg #FFF, radius 3.574, pad 7/10.7, height 40, width 100%.
 * Contains an editable TextInput (value = recipientQuery) + search/clear icon on the right.
 */
export function RecipientField({
  value,
  onChangeText,
  onFocus,
  onClear,
}: RecipientFieldProps): React.JSX.Element {
  return (
    <View style={styles.field}>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        onFocus={onFocus}
        placeholder="Tìm kiếm"
        placeholderTextColor="#999999"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        accessibilityLabel="Tìm người nhận"
      />
      {value.length > 0 ? (
        <TouchableOpacity
          onPress={onClear}
          accessibilityRole="button"
          accessibilityLabel="Xóa tìm kiếm"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={styles.icon}>✕</Text>
        </TouchableOpacity>
      ) : (
        // Dropdown chevron — ic-arow-donw.png (node I6885:9297;122:5222)
        <Image
          source={IC_ARROW_DOWN}
          style={styles.chevron}
          accessibilityElementsHidden
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    width: '100%',
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 0.447,
    borderColor: '#998C5F',
    backgroundColor: '#FFFFFF',
    borderRadius: 3.574,
    paddingVertical: 7,
    paddingHorizontal: 10.7,
  },
  input: {
    flex: 1,
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 16,
    color: '#00101A',
    padding: 0,
    margin: 0,
  },
  icon: {
    fontSize: 13,
    color: '#998C5F',
    marginLeft: 4,
  },
  chevron: {
    width: 16,
    height: 16,
    marginLeft: 4,
    resizeMode: 'contain',
  },
});
