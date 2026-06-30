/**
 * State + handlers for the full-screen "All Kudos" feed (KudosFeed route).
 * Infinite-scroll list of KudosCard (feed variant); reuses mapKudosViewToCard +
 * the shared heart/copy/navigation handlers.
 */
import { useCallback, useMemo } from 'react';
import { useNavigation } from '@react-navigation/native';
import type { AppStackNavigationProp } from '../../../navigation/types';
import { useTranslation } from '../../../i18n/i18n-context';
import { copyKudoLink } from '../../../features/kudos/copy-link';
import { useToast } from '../../../features/kudos/toast';
import { useToggleHeart } from '../../../data/use-toggle-heart';
import { useAllKudosInfinite } from '../../../data/use-all-kudos-infinite';
import { mapKudosViewToCard } from '../map-kudos-view-to-card';
import type { KudosCardProps } from '../components/kudos-card';

export interface UseKudosFeedScreenResult {
  cards: KudosCardProps[];
  isLoading: boolean;
  isError: boolean;
  isEmpty: boolean;
  isFetchingNextPage: boolean;
  onEndReached: () => void;
  onBack: () => void;
  refetch: () => void;
}

export function useKudosFeedScreen(): UseKudosFeedScreenResult {
  const navigation = useNavigation<AppStackNavigationProp<'KudosFeed'>>();
  const { t } = useTranslation();
  const { showToast } = useToast();
  const { toggle: toggleHeart } = useToggleHeart();

  const {
    kudos,
    isLoading,
    isError,
    isEmpty,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useAllKudosInfinite();

  const cards = useMemo(
    () =>
      kudos.map(view =>
        mapKudosViewToCard(view, 'feed', {
          onHeart: (id: string) => toggleHeart(id),
          onCopyLink: async (id: string) => {
            await copyKudoLink(id);
            showToast(t('kudos.toast.link_copied'));
          },
          onDetail: (id: string) =>
            navigation.navigate('KudosDetail', { kudosId: id }),
          onHashtagPress: () => undefined,
          onSenderPress: (sunnerId: string) =>
            navigation.navigate('KudosProfile', { sunnerId }),
          onReceiverPress: (sunnerId: string) =>
            navigation.navigate('KudosProfile', { sunnerId }),
          hashtagMap: {},
        }),
      ),
    [kudos, navigation, toggleHeart, showToast, t],
  );

  const onEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const onBack = useCallback(() => navigation.goBack(), [navigation]);

  return {
    cards,
    isLoading,
    isError,
    isEmpty,
    isFetchingNextPage,
    onEndReached,
    onBack,
    refetch,
  };
}
