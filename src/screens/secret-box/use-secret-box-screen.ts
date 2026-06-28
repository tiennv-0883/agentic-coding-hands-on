/**
 * State for the Secret Box screen. Opening a box reveals a reward on a separate
 * congrats screen (SecretBoxReward); the box display handles idle/opening. The
 * RPC's authoritative `remaining` drives the post-open count.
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
  /** True once a box has been opened this session → show the reward reveal. */
  opened: boolean;
  /** Last revealed reward name. */
  reward: string | null;
  /** Authoritative unopened count after the last open (from the RPC). */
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
        setRemaining(result.remaining);
        setOpened(true);
      } else if (result.allCollected) {
        showToast(t('secret_box.all_collected'));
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
