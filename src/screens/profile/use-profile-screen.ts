/**
 * State + side-effects for the Profile screen: current sunner profile, personal
 * stats, and the user's received/sent kudos list (mode-toggled). Also wires the
 * header + kudos-card navigation/side-effect handlers.
 */
import { useCallback, useMemo, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import type { TabScreenNavigationProp } from '../../navigation/types';
import { useTranslation } from '../../i18n/i18n-context';
import { useCurrentSunner } from '../../data/use-current-sunner';
import { usePersonalStats } from '../../data/use-personal-stats';
import { useMyKudos } from '../../data/use-my-kudos';
import { useToggleHeart } from '../../data/use-toggle-heart';
import type { MyKudosMode } from '../../data/kudos-queries-profile';
import type { PersonalStats } from '../../data/kudos-types';
import { copyKudoLink } from '../../features/kudos/copy-link';
import { useToast } from '../../features/kudos/toast';
import type { KudosCardHandlers } from '../kudos/map-kudos-view-to-card';
import type { KudosView } from '../../data/kudos-types';

const ZERO_STATS: PersonalStats = {
  receivedCount: 0,
  sentCount: 0,
  heartsReceived: 0,
  secretBoxOpened: 0,
  secretBoxUnopened: 0,
};

export interface UseProfileScreenResult {
  profile: ReturnType<typeof useCurrentSunner>['profile'];
  stats: PersonalStats;
  mode: MyKudosMode;
  setMode: (mode: MyKudosMode) => void;
  kudos: KudosView[];
  kudosLoading: boolean;
  cardHandlers: KudosCardHandlers;
  onSearch: () => void;
  onBell: () => void;
  onOpenSecretBox: () => void;
  /** Tapping the profile avatar opens the Account screen (logout). */
  onAccount: () => void;
}

export function useProfileScreen(): UseProfileScreenResult {
  const navigation = useNavigation<TabScreenNavigationProp<'Profile'>>();
  const { t } = useTranslation();
  const { showToast } = useToast();
  const { toggle: toggleHeart } = useToggleHeart();

  const [mode, setMode] = useState<MyKudosMode>('received');

  const { profile } = useCurrentSunner();
  const personalStats = usePersonalStats();
  const { kudos, isLoading: kudosLoading } = useMyKudos(mode);

  const stats = personalStats.stats ?? ZERO_STATS;

  const onSearch = useCallback(() => navigation.navigate('Search'), [navigation]);
  const onBell = useCallback(
    () => navigation.navigate('Notifications'),
    [navigation],
  );
  const onOpenSecretBox = useCallback(
    () => navigation.navigate('SecretBox'),
    [navigation],
  );
  const onAccount = useCallback(
    () => navigation.navigate('Account'),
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
      onSenderPress: (sunnerId: string) =>
        navigation.navigate('KudosProfile', { sunnerId }),
      onReceiverPress: (sunnerId: string) =>
        navigation.navigate('KudosProfile', { sunnerId }),
      hashtagMap: {},
    }),
    [navigation, toggleHeart, showToast, t],
  );

  return {
    profile,
    stats,
    mode,
    setMode,
    kudos,
    kudosLoading,
    cardHandlers,
    onSearch,
    onBell,
    onOpenSecretBox,
    onAccount,
  };
}
