/**
 * State + handlers for the View-kudo (KudosDetail) screen. Fetches one kudo and
 * maps it to KudosCardProps (variant 'detail' — full body, no "Xem chi tiết").
 * Heart uses useToggleHeart, which patches the kudoDetail cache optimistically
 * (and rolls back on error), so the card reads liked/heartCount straight from
 * the cached kudo — no separate local state to drift.
 */
import { useCallback } from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';
import type {
  AppStackNavigationProp,
  AppStackRouteProp,
} from '../../../navigation/types';
import { useTranslation } from '../../../i18n/i18n-context';
import { copyKudoLink } from '../../../features/kudos/copy-link';
import { useToast } from '../../../features/kudos/toast';
import { useToggleHeart } from '../../../data/use-toggle-heart';
import { useKudoDetail } from '../../../data/use-kudo-detail';
import { mapKudosViewToCard } from '../map-kudos-view-to-card';
import type { KudosCardProps } from '../components/kudos-card';

export interface UseViewKudoScreenResult {
  card: KudosCardProps | null;
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
  onBack: () => void;
}

export function useViewKudoScreen(): UseViewKudoScreenResult {
  const navigation = useNavigation<AppStackNavigationProp<'KudosDetail'>>();
  const route = useRoute<AppStackRouteProp<'KudosDetail'>>();
  const { t } = useTranslation();
  const { showToast } = useToast();
  const { toggle: toggleHeart } = useToggleHeart();

  const kudosId = route.params?.kudosId ?? '';
  const { kudo, isLoading, isError, refetch } = useKudoDetail(kudosId);

  const onBack = useCallback(() => navigation.goBack(), [navigation]);

  let card: KudosCardProps | null = null;
  if (kudo) {
    // No onDetail handler → "Xem chi tiết" is hidden (already on detail).
    const mapped = mapKudosViewToCard(kudo, 'detail', {
      onHeart: (id: string) => toggleHeart(id),
      onCopyLink: async (id: string) => {
        await copyKudoLink(id);
        showToast(t('kudos.toast.link_copied'));
      },
      onHashtagPress: () => undefined,
      onSenderPress: (sunnerId: string) =>
        navigation.navigate('KudosProfile', { sunnerId }),
      onReceiverPress: (sunnerId: string) =>
        navigation.navigate('KudosProfile', { sunnerId }),
      hashtagMap: {},
    });
    card = {
      ...mapped,
      // Don't expose an anonymous sender's profile.
      onSenderPress: kudo.isAnonymous ? undefined : mapped.onSenderPress,
    };
  }

  return { card, isLoading, isError, refetch, onBack };
}
