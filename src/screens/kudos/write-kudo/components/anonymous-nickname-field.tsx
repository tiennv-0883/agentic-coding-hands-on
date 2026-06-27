import React from 'react';
import { StyleSheet, TextInput } from 'react-native';
import { LabeledFieldRow } from './labeled-field-row';

const FONT = 'Montserrat';

interface AnonymousNicknameFieldProps {
  value: string;
  onChangeText: (text: string) => void;
}

/**
 * Conditional field shown when anonymous mode is enabled.
 * Design node 6891:17580: LabeledFieldRow "Nickname ẩn danh *" + bordered input.
 * Input style matches title-input.tsx: border 0.447 #998C5F, bg #FFF, radius 3.574,
 * pad 7/10.7, height 40, width 100%.
 */
export function AnonymousNicknameField({
  value,
  onChangeText,
}: AnonymousNicknameFieldProps): React.JSX.Element {
  return (
    <LabeledFieldRow label="Nickname ẩn danh" required>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder="Nickname ẩn danh"
        placeholderTextColor="#999999"
        returnKeyType="next"
        autoCapitalize="none"
        autoCorrect={false}
        accessibilityLabel="Nickname ẩn danh"
      />
    </LabeledFieldRow>
  );
}

const styles = StyleSheet.create({
  // Matches title-input.tsx input style exactly (node 6885:9302)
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
});
