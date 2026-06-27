import React from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { HashtagPickerRow } from './hashtag-picker-row';

const MAX_HASHTAGS = 5;

export interface HashtagOption {
  id: string;
  tag: string;
}

interface HashtagPickerModalProps {
  visible: boolean;
  options: HashtagOption[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  onClose: () => void;
}

/**
 * Dark dropdown modal for multi-select hashtag picking.
 * Design node 6891:17706: bg #00070C, border 1px #998C5F, radius 8, pad 6, width ~311.
 * Unselected options disabled when MAX_HASHTAGS (5) reached.
 */
export function HashtagPickerModal({
  visible,
  options,
  selectedIds,
  onToggle,
  onClose,
}: HashtagPickerModalProps): React.JSX.Element {
  const isMaxReached = selectedIds.length >= MAX_HASHTAGS;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={onClose} />

      <View style={styles.dropdownWrapper}>
        <View style={styles.dropdown}>
          <FlatList
            data={options}
            keyExtractor={item => item.id}
            style={styles.list}
            showsVerticalScrollIndicator={false}
            bounces={false}
            renderItem={({ item }) => (
              <HashtagPickerRow
                tag={item.tag}
                isSelected={selectedIds.includes(item.id)}
                isDisabled={isMaxReached && !selectedIds.includes(item.id)}
                onToggle={() => onToggle(item.id)}
              />
            )}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  dropdownWrapper: {
    position: 'absolute',
    bottom: 120,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  // Design node 6891:17706: bg #00070C, border 1px #998C5F, radius 8, pad 6
  dropdown: {
    backgroundColor: '#00070C',
    borderWidth: 1,
    borderColor: '#998C5F',
    borderRadius: 8,
    padding: 6,
    width: 311,
    maxWidth: '90%',
    maxHeight: 280,
  },
  list: {
    flexGrow: 0,
  },
});
