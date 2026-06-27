/**
 * Encapsulates all navigation + side-effect callbacks for the SunKudosScreen.
 * Keeps the screen component under 200 lines by extracting handler wiring.
 */
import { useCallback } from 'react';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from '../../i18n/i18n-context';
import type { TabScreenNavigationProp } from '../../navigation/types';
import { copyKudoLink } from '../../features/kudos/copy-link';
import { useToast } from '../../features/kudos/toast';
import { useToggleHeart } from '../../data/use-toggle-heart';
import type { KudosCardHandlers } from './map-kudos-view-to-card';
import type { KudosFiltersState } from '../../features/kudos/use-kudos-filters';

// Per clarifications.md: Secret Box tap → placeholder toast. Reward/open animation
// is out of scope (undefined in design). This string is intentionally hardcoded
// until a dedicated i18n key is added with the reward flow.
const SECRET_BOX_PLACEHOLDER_MSG = 'Tính năng đang phát triển';

export interface SunKudosHandlers {
  cardHandlers: KudosCardHandlers;
  handleSendKudo: () => void;
  handleViewAll: () => void;
  handleOpenSecretBox: () => void;
  handleSearch: () => void;
  handleBell: () => void;
}

export function useSunKudosHandlers(
  filters: KudosFiltersState,
  hashtagMap: Record<string, string>,
): SunKudosHandlers {
  const navigation = useNavigation<TabScreenNavigationProp<'Kudos'>>();
  const { t } = useTranslation();
  const { showToast } = useToast();
  const { toggle: toggleHeart } = useToggleHeart();

  const handleSendKudo = useCallback(() => {
    navigation.navigate('WriteKudo');
  }, [navigation]);

  const handleViewAll = useCallback(() => {
    navigation.navigate('KudosFeed');
  }, [navigation]);

  const handleOpenSecretBox = useCallback(() => {
    showToast(SECRET_BOX_PLACEHOLDER_MSG);
  }, [showToast]);

  const handleSearch = useCallback(() => {
    navigation.navigate('Search');
  }, [navigation]);

  const handleBell = useCallback(() => {
    navigation.navigate('Notifications');
  }, [navigation]);

  const onHeart = useCallback(
    (kudoId: string) => {
      toggleHeart(kudoId);
    },
    [toggleHeart],
  );

  const onCopyLink = useCallback(
    async (kudoId: string) => {
      await copyKudoLink(kudoId);
      showToast(t('kudos.toast.link_copied'));
    },
    [showToast, t],
  );

  const onDetail = useCallback(
    (kudoId: string) => {
      navigation.navigate('KudosDetail', { kudosId: kudoId });
    },
    [navigation],
  );

  const onHashtagPress = useCallback(
    (tag: string, hMap: Record<string, string>) => {
      filters.setHashtagByTag(tag, hMap);
    },
    [filters],
  );

  const onSenderPress = useCallback(
    (sunnerId: string) => {
      navigation.navigate('KudosProfile', { sunnerId });
    },
    [navigation],
  );

  const onReceiverPress = useCallback(
    (sunnerId: string) => {
      navigation.navigate('KudosProfile', { sunnerId });
    },
    [navigation],
  );

  const cardHandlers: KudosCardHandlers = {
    onHeart,
    onCopyLink,
    onDetail,
    onHashtagPress,
    onSenderPress,
    onReceiverPress,
    hashtagMap,
  };

  return {
    cardHandlers,
    handleSendKudo,
    handleViewAll,
    handleOpenSecretBox,
    handleSearch,
    handleBell,
  };
}
