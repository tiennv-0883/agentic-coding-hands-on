import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

const FONT = 'Montserrat';

interface LabeledFieldRowProps {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}

/**
 * Reusable row: label (with optional red *) on left + field slot (children) on right.
 * Node pattern: space-between row used by recipient, title/danh-hiệu, and hashtag rows.
 * Label: Montserrat 400 14px #00101A. Field area takes remaining flex.
 */
export function LabeledFieldRow({
  label,
  required = false,
  children,
}: LabeledFieldRowProps): React.JSX.Element {
  return (
    <View style={styles.row}>
      <View style={styles.labelContainer}>
        <Text style={styles.label}>{label}</Text>
        {required && <Text style={styles.asterisk}> *</Text>}
      </View>
      <View style={styles.fieldSlot}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Row: space-between, align center, used for all field rows in the form card
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  // Fixed label-column width (≈ design "Người nhận *" 93px) so every row's field
  // slot is the same width → recipient & title inputs are equal length.
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    width: 96,
    marginRight: 8,
  },
  // Label: Montserrat 500 14px dark — nodes 6885:9295/9300/9326 all fontWeight 500
  label: {
    fontFamily: FONT,
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 20,
    color: '#00101A',
  },
  // Red asterisk for required fields
  asterisk: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 20,
    color: '#FF3B30',
  },
  // Field slot: fills the remaining width so the input is wide + adjacent to the label
  fieldSlot: {
    flex: 1,
  },
});
