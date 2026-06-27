import React from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const FONT = 'Montserrat';
const MAX_QUERY_LENGTH = 100;

interface SearchHeaderProps {
  value: string;
  onChangeText: (text: string) => void;
  onBack: () => void;
  placeholder: string;
}

/**
 * Top navigation for the Search screen — node 6891:22123.
 * Back chevron (left) + active search input. The input autofocuses so the
 * keyboard shows immediately on screen entry (TC_SEARCH_FUN_014).
 * Floats over the dark keyvisual background using the safe-area top inset.
 */
export function SearchHeader({
  value,
  onChangeText,
  onBack,
  placeholder,
}: SearchHeaderProps): React.JSX.Element {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
      <TouchableOpacity
        onPress={onBack}
        style={styles.backButton}
        accessibilityRole="button"
        accessibilityLabel="Go back"
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
        <Text style={styles.chevron}>‹</Text>
      </TouchableOpacity>

      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#8A949B"
        autoFocus
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        maxLength={MAX_QUERY_LENGTH}
        accessibilityLabel="Search sunner"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  // Node 6891:22123 — row: back chevron + search bar
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 12,
    gap: 8,
  },
  backButton: {
    width: 28,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  chevron: {
    fontFamily: FONT,
    fontSize: 28,
    lineHeight: 32,
    color: '#FFFFFF',
    fontWeight: '300',
  },
  // Search bar — active state, dark fill + gold border
  input: {
    flex: 1,
    height: 44,
    borderWidth: 1,
    borderColor: '#998C5F',
    borderRadius: 8,
    paddingHorizontal: 14,
    fontFamily: FONT,
    fontSize: 16,
    lineHeight: 22,
    color: '#FFFFFF',
    backgroundColor: 'rgba(0,7,12,0.6)',
  },
});
