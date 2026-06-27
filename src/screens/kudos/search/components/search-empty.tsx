import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

const FONT = 'Montserrat';

interface SearchEmptyProps {
  message: string;
}

/**
 * Empty state shown when the search query produced no matching sunners.
 * Spec: "Không tìm thấy kết quả nào phù hợp" (TC_SEARCH_FUN_004/010).
 */
export function SearchEmpty({ message }: SearchEmptyProps): React.JSX.Element {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 48,
    alignItems: 'center',
  },
  text: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 20,
    color: '#8A949B',
    textAlign: 'center',
  },
});
