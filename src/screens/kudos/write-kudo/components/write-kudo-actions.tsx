import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const FONT = 'Montserrat';

interface WriteKudoActionsProps {
  onCancel: () => void;
  onSubmit: () => void;
  submitting?: boolean;
}

/**
 * Action row at the bottom of the Write Kudo screen.
 * Node 6891:16832: row gap 16.
 * - Huỷ (6891:16833): flex 1, border #998C5F, bg rgba(255,234,158,0.10), radius 4, white label + × icon.
 * - Gửi đi (6891:16834): width 160, bg #FFEA9E, radius 4, #00101A label + send icon.
 *   Shows ActivityIndicator and disables both buttons while submitting.
 */
export function WriteKudoActions({
  onCancel,
  onSubmit,
  submitting = false,
}: WriteKudoActionsProps): React.JSX.Element {
  return (
    <View style={styles.row}>
      {/* Huỷ button */}
      <TouchableOpacity
        style={[styles.cancelBtn, submitting && styles.btnDisabled]}
        onPress={onCancel}
        disabled={submitting}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel="Huỷ">
        <Text style={styles.cancelLabel}>Huỷ</Text>
        <Text style={styles.cancelIcon}>✕</Text>
      </TouchableOpacity>

      {/* Gửi đi button */}
      <TouchableOpacity
        style={[styles.submitBtn, submitting && styles.btnDisabled]}
        onPress={onSubmit}
        disabled={submitting}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel={submitting ? 'Đang gửi...' : 'Gửi đi'}>
        {submitting ? (
          <ActivityIndicator color="#00101A" size="small" />
        ) : (
          <>
            <Text style={styles.submitLabel}>Gửi đi</Text>
            {/* Send icon — paper-plane unicode approximation */}
            <Text style={styles.submitIcon}>➤</Text>
          </>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  // Node 6891:16832: row, gap 16, alignItems center
  row: {
    flexDirection: 'row',
    gap: 16,
    alignItems: 'center',
  },
  // Node 6891:16833: flex 1, height 40, border #998C5F, bg rgba(255,234,158,0.10), radius 4
  cancelBtn: {
    flex: 1,
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: '#998C5F',
    backgroundColor: 'rgba(255,234,158,0.10)',
    borderRadius: 4,
  },
  cancelLabel: {
    fontFamily: FONT,
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 20,
    color: '#FFFFFF',
  },
  cancelIcon: {
    fontSize: 12,
    color: '#FFFFFF',
    lineHeight: 20,
  },
  // Node 6891:16834: width 160, height 40, bg #FFEA9E, radius 4
  submitBtn: {
    width: 160,
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#FFEA9E',
    borderRadius: 4,
  },
  // Node I6891:16834;28:1998: fontWeight 500
  submitLabel: {
    fontFamily: FONT,
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 20,
    color: '#00101A',
  },
  submitIcon: {
    fontSize: 13,
    color: '#00101A',
    lineHeight: 20,
  },
  btnDisabled: {
    opacity: 0.5,
  },
});
