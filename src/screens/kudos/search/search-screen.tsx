/**
 * Search screen — node 6891:22118 ([iOS] Sun*Kudos_Searching).
 * Layout: kv-bg ImageBackground + floating SearchHeader (back + active input) +
 * results FlatList (avatar + name + department) with infinite scroll + empty state.
 *
 * Realtime, debounced sunner search by name (Supabase). Tapping a result opens
 * the sunner's Profile.
 */
import React, { useCallback } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { useTranslation } from '../../../i18n/i18n-context';
import type { SearchSunnerItem } from '../../../data/use-search-sunners-paged';
import { SearchHeader } from './components/search-header';
import { SearchResultRow } from './components/search-result-row';
import { SearchEmpty } from './components/search-empty';
import { useSearchScreen } from './use-search-screen';

export function SearchScreen(): React.JSX.Element {
  const { t } = useTranslation();
  const {
    query,
    setQuery,
    results,
    isLoading,
    isFetchingNextPage,
    isEmpty,
    isError,
    onEndReached,
    onBack,
    onOpenProfile,
  } = useSearchScreen();

  const renderItem = useCallback(
    ({ item }: { item: SearchSunnerItem }) => (
      <SearchResultRow item={item} onPress={() => onOpenProfile(item.id)} />
    ),
    [onOpenProfile],
  );

  return (
    <ImageBackground
      source={require('../../../assets/kudos/kv-bg.png')}
      style={styles.root}
      resizeMode="cover">
      <SearchHeader
        value={query}
        onChangeText={setQuery}
        onBack={onBack}
        placeholder={t('kudos.search.placeholder')}
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        {isLoading ? (
          <ActivityIndicator
            style={styles.loader}
            color="#FFEA9E"
            accessibilityLabel="Loading results"
          />
        ) : (
          <FlatList
            data={results}
            keyExtractor={item => item.id}
            style={styles.list}
            contentContainerStyle={styles.listContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            onEndReached={onEndReached}
            onEndReachedThreshold={0.4}
            renderItem={renderItem}
            ListEmptyComponent={
              isError ? (
                <SearchEmpty message={t('kudos.search.error')} />
              ) : isEmpty ? (
                <SearchEmpty message={t('kudos.search.empty')} />
              ) : null
            }
            ListFooterComponent={
              isFetchingNextPage ? (
                <ActivityIndicator
                  style={styles.footerLoader}
                  color="#FFEA9E"
                  accessibilityLabel="Loading more results"
                />
              ) : null
            }
          />
        )}
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#00101A',
  },
  flex: {
    flex: 1,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 40,
  },
  loader: {
    marginTop: 32,
  },
  footerLoader: {
    marginVertical: 16,
  },
});
