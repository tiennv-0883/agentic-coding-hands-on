/**
 * State + side-effects for the Other Profile screen (viewing another sunner).
 * Reads the sunnerId route param, loads that sunner's profile + received kudos,
 * and wires the kudos-card handlers + the "send kudo to X" CTA (prefills WriteKudo).
 */
import { useCallback, useMemo } from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';
import type {
  AppStackNavigationProp,
  AppStackRouteProp,
} from '../../navigation/types';
import { useTranslation } from '../../i18n/i18n-context';
import { useSunnerProfile, type SunnerProfile } from '../../data/use-sunner-profile';
import { useSunnerKudos, useSunnerKudosCount } from '../../data/use-my-kudos';
import { useToggleHeart } from '../../data/use-toggle-heart';
import { copyKudoLink } from '../../features/kudos/copy-link';
import { useToast } from '../../features/kudos/toast';
import type { KudosCardHandlers } from '../kudos/map-kudos-view-to-card';
import type { KudosView } from '../../data/kudos-types';

export interface UseOtherProfileResult {
  sunnerId: string;
  profile: SunnerProfile | null;
  kudos: KudosView[];
  /** Exact received-kudos count (matches the list, not the denormalized score). */
  receivedCount: number;
  kudosLoading: boolean;
  cardHandlers: KudosCardHandlers;
  onSendKudo: () => void;
  onSearch: () => void;
  onBell: () => void;
}

export function useOtherProfile(): UseOtherProfileResult {
  const navigation = useNavigation<AppStackNavigationProp>();
  const route = useRoute<AppStackRouteProp<'KudosProfile'>>();
  const { t } = useTranslation();
  const { showToast } = useToast();
  const { toggle: toggleHeart } = useToggleHeart();

  const sunnerId = route.params?.sunnerId ?? '';

  const { profile } = useSunnerProfile(sunnerId);
  const { kudos, isLoading: kudosLoading } = useSunnerKudos(sunnerId, 'received');
  const receivedCount = useSunnerKudosCount(sunnerId, 'received');

  const onSendKudo = useCallback(() => {
    navigation.navigate('WriteKudo', {
      recipientId: sunnerId,
      recipientName: profile?.fullName,
    });
  }, [navigation, sunnerId, profile?.fullName]);

  const onSearch = useCallback(() => navigation.navigate('Search'), [navigation]);
  const onBell = useCallback(
    () => navigation.navigate('Notifications'),
    [navigation],
  );

  const cardHandlers: KudosCardHandlers = useMemo(
    () => ({
      onHeart: (kudoId: string) => toggleHeart(kudoId),
      onCopyLink: async (kudoId: string) => {
        await copyKudoLink(kudoId);
        showToast(t('kudos.toast.link_copied'));
      },
      onDetail: (kudoId: string) =>
        navigation.navigate('KudosDetail', { kudosId: kudoId }),
      onHashtagPress: () => {},
      onSenderPress: (id: string) =>
        navigation.navigate('KudosProfile', { sunnerId: id }),
      onReceiverPress: (id: string) =>
        navigation.navigate('KudosProfile', { sunnerId: id }),
      hashtagMap: {},
    }),
    [navigation, toggleHeart, showToast, t],
  );

  return {
    sunnerId,
    profile,
    kudos,
    receivedCount,
    kudosLoading,
    cardHandlers,
    onSendKudo,
    onSearch,
    onBell,
  };
}
