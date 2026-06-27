/**
 * State + side-effects for the Search screen.
 * Owns the raw query, debounces it (300ms — matches Write Kudo recipient search),
 * feeds the debounced value into the paginated sunner search, and exposes
 * navigation handlers (back, open profile).
 */
import { useCallback, useEffect, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import type { AppStackNavigationProp } from '../../../navigation/types';
import {
  useSearchSunnersPaged,
  type SearchSunnerItem,
} from '../../../data/use-search-sunners-paged';

const DEBOUNCE_MS = 300;

export interface UseSearchScreenResult {
  query: string;
  setQuery: (text: string) => void;
  results: SearchSunnerItem[];
  isLoading: boolean;
  isFetchingNextPage: boolean;
  isEmpty: boolean;
  isError: boolean;
  onEndReached: () => void;
  onBack: () => void;
  onOpenProfile: (sunnerId: string) => void;
}

export function useSearchScreen(): UseSearchScreenResult {
  const navigation = useNavigation<AppStackNavigationProp<'Search'>>();

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  useEffect(() => {
    const id = setTimeout(() => setDebouncedQuery(query), DEBOUNCE_MS);
    return () => clearTimeout(id);
  }, [query]);

  const {
    results,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    isEmpty,
    isError,
  } = useSearchSunnersPaged(debouncedQuery);

  const onEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const onBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const onOpenProfile = useCallback(
    (sunnerId: string) => {
      navigation.navigate('KudosProfile', { sunnerId });
    },
    [navigation],
  );

  return {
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
  };
}
