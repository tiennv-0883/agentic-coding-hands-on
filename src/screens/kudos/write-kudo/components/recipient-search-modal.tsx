import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { RecipientRow } from './recipient-row';

const FONT = 'Montserrat';

export interface RecipientOption {
  id: string;
  name: string;
  roleCode: string;
  avatarUrl?: string;
}

interface RecipientSearchModalProps {
  visible: boolean;
  query: string;
  onQueryChange: (text: string) => void;
  results: RecipientOption[];
  onSelect: (id: string) => void;
  onClose: () => void;
  loading?: boolean;
}

/**
 * Slide-up modal for recipient search.
 * Dark sheet: search TextInput + FlatList of RecipientRow items.
 * Mirrors FilterBottomSheet pattern (transparent Modal, backdrop dismiss, dark sheet).
 */
export function RecipientSearchModal({
  visible,
  query,
  onQueryChange,
  results,
  onSelect,
  onClose,
  loading = false,
}: RecipientSearchModalProps): React.JSX.Element {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={onClose} />

      <View style={styles.sheet}>
        <View style={styles.handle} />
        <Text style={styles.title}>Tìm người nhận</Text>
        <View style={styles.divider} />

        <TextInput
          style={styles.searchInput}
          value={query}
          onChangeText={onQueryChange}
          placeholder="Tìm kiếm"
          placeholderTextColor="#666"
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          accessibilityLabel="Search recipient"
        />

        {loading ? (
          <ActivityIndicator
            style={styles.loader}
            color="#FFEA9E"
            accessibilityLabel="Loading recipients"
          />
        ) : (
          <FlatList
            data={results}
            keyExtractor={item => item.id}
            style={styles.list}
            showsVerticalScrollIndicator={false}
            bounces={false}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => (
              <RecipientRow
                item={item}
                onSelect={() => onSelect(item.id)}
              />
            )}
            ListEmptyComponent={
              query.length > 0 ? (
                <Text style={styles.emptyText}>Không tìm thấy kết quả.</Text>
              ) : null
            }
          />
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  sheet: {
    backgroundColor: '#00101A',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingHorizontal: 20,
    paddingBottom: 32,
    paddingTop: 12,
    maxHeight: '70%',
    borderTopWidth: 1,
    borderColor: '#2E3940',
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#2E3940',
    marginBottom: 16,
  },
  title: {
    fontFamily: FONT,
    fontWeight: '500',
    fontSize: 16,
    lineHeight: 22,
    color: '#FFEA9E',
    marginBottom: 12,
  },
  divider: {
    height: 1,
    backgroundColor: '#2E3940',
    marginBottom: 12,
  },
  searchInput: {
    height: 40,
    borderWidth: 0.447,
    borderColor: '#998C5F',
    borderRadius: 4,
    paddingHorizontal: 12,
    marginBottom: 12,
    fontFamily: FONT,
    fontSize: 14,
    color: '#FFFFFF',
    backgroundColor: '#001825',
  },
  loader: {
    marginVertical: 24,
  },
  list: {
    maxHeight: 320,
  },
  emptyText: {
    fontFamily: FONT,
    fontWeight: '400',
    fontSize: 13,
    color: '#999999',
    textAlign: 'center',
    paddingVertical: 16,
  },
});
