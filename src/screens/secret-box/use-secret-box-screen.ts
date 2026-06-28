/**
 * State for the Secret Box screen: the unopened count (from personal stats),
 * the open mutation, and a local idle→opened view phase carrying the revealed
 * reward.
 */
import { useCallback, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import type { AppStackNavigationProp } from '../../navigation/types';
import { useTranslation } from '../../i18n/i18n-context';
import { usePersonalStats } from '../../data/use-personal-stats';
import { useOpenSecretBox } from '../../data/use-open-secret-box';
import { useToast } from '../../features/kudos/toast';

export interface UseSecretBoxScreenResult {
  unopened: number;
  isOpening: boolean;
  opened: boolean;
  reward: string | null;
  /** Unopened boxes remaining after the last open (authoritative from the RPC). */
  remaining: number;
  onOpen: () => void;
  onOpenAnother: () => void;
  onBack: () => void;
}

export function useSecretBoxScreen(): UseSecretBoxScreenResult {
  const navigation = useNavigation<AppStackNavigationProp<'SecretBox'>>();
  const { t } = useTranslation();
  const { showToast } = useToast();
  const { stats } = usePersonalStats();
  const { openAsync, isOpening } = useOpenSecretBox();

  const [opened, setOpened] = useState(false);
  const [reward, setReward] = useState<string | null>(null);
  const [remaining, setRemaining] = useState(0);

  const unopened = stats?.secretBoxUnopened ?? 0;

  const onOpen = useCallback(async () => {
    if (isOpening || unopened === 0) return;
    try {
      const result = await openAsync();
      if (result.reward) {
        setReward(result.reward);
        // Authoritative post-open count from the RPC (avoids a stale flash
        // before the personal-stats query refetches).
        setRemaining(result.remaining);
        setOpened(true);
      }
    } catch {
      showToast(t('secret_box.error'));
    }
  }, [isOpening, unopened, openAsync, showToast, t]);

  const onOpenAnother = useCallback(() => {
    setOpened(false);
    setReward(null);
    setRemaining(0);
  }, []);

  const onBack = useCallback(() => navigation.goBack(), [navigation]);

  return {
    unopened,
    isOpening,
    opened,
    reward,
    remaining,
    onOpen,
    onOpenAnother,
    onBack,
  };
}
