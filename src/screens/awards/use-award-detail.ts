/**
 * State + side-effects for the Award Detail screen.
 * Works both as the Awards bottom-tab (no route param → first award) and as the
 * pushed AwardDetail route (route param awardId → preselected). Owns the
 * selected-award id and exposes navigation handlers.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useAwards } from '../../data/use-awards';
import type { Award } from '../../data/types';
import type { AppStackNavigationProp } from '../../navigation/types';

export interface UseAwardDetailResult {
  awards: Award[];
  selected: Award | undefined;
  selectedId: string | undefined;
  isLoading: boolean;
  isError: boolean;
  onSelect: (awardId: string) => void;
  onRetry: () => void;
  onSearch: () => void;
  onBell: () => void;
  onKudosDetail: () => void;
}

export function useAwardDetail(): UseAwardDetailResult {
  const navigation = useNavigation<AppStackNavigationProp>();
  const route = useRoute();
  const initialAwardId = (route.params as { awardId?: string } | undefined)
    ?.awardId;

  const { awards, isLoading, isError, refetch } = useAwards();
  const [selectedId, setSelectedId] = useState<string | undefined>(
    initialAwardId,
  );

  // Once awards load, ensure a valid selection (route award or first award).
  useEffect(() => {
    if (awards.length === 0) return;
    setSelectedId(prev => {
      if (prev && awards.some(a => a.id === prev)) return prev;
      return awards[0].id;
    });
  }, [awards]);

  const selected = useMemo(
    () => awards.find(a => a.id === selectedId),
    [awards, selectedId],
  );

  const onSelect = useCallback((awardId: string) => {
    setSelectedId(awardId);
  }, []);

  const onSearch = useCallback(() => {
    navigation.navigate('Search');
  }, [navigation]);

  const onBell = useCallback(() => {
    navigation.navigate('Notifications');
  }, [navigation]);

  const onKudosDetail = useCallback(() => {
    navigation.navigate('MainTabs', { screen: 'Kudos' });
  }, [navigation]);

  return {
    awards,
    selected,
    selectedId,
    isLoading,
    isError,
    onSelect,
    onRetry: refetch,
    onSearch,
    onBell,
    onKudosDetail,
  };
}
