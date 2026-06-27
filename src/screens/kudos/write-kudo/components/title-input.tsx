import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

const FONT = 'Montserrat';

interface TitleInputProps {
  value: string;
  onChangeText: (text: string) => void;
  maxLength?: number;
}

/**
 * Bordered text input for kudo title (Danh hiệu).
 * Node 6885:9302: same field style as RecipientField — border 0.447 #998C5F,
 * bg #FFF, radius 3.574, pad 7/10.7, height 40, width 210.
 * Helper text below the row: example + hint in 12px #999.
 */
export function TitleInput({
  value,
  onChangeText,
  maxLength = 100,
}: TitleInputProps): React.JSX.Element {
  return (
    <View style={styles.wrapper}>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder="Dành tặng một danh hiệu cho..."
        placeholderTextColor="#999999"
        maxLength={maxLength}
        returnKeyType="next"
        autoCapitalize="sentences"
        autoCorrect={false}
        accessibilityLabel="Danh hiệu kudo"
      />
    </View>
  );
}

/**
 * Helper text rendered below the LabeledFieldRow that contains TitleInput.
 * Node 6885:9303: Montserrat 400 12px #999.
 * Separated so the parent can place it outside the space-between row.
 */
export function TitleInputHelper(): React.JSX.Element {
  return (
    <Text style={styles.helper}>
      {'Ví dụ: Người truyền động lực cho tôi.\nDanh hiệu sẽ hiển thị làm tiêu đề Kudos của bạn.'}
    </Text>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  // Node 6885:9302: matches RecipientField field style exactly (fills the row slot)
  input: {
    width: '100%',
    height: 40,
    borderWidth: 0.447,
    borderColor: '#998C5F',
    backgroundColor: '#FFFFFF',
    borderRadius: 3.574,
    paddingVertical: 7,
    paddingHorizontal: 10.7,
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 13,
    lineHeight: 18,
    color: '#00101A',
  },
  // Node 6885:9303: Montserrat 400 12px #999
  helper: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 17,
    color: '#999999',
    marginTop: 6,
  },
});
