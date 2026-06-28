/**
 * State for the Secret Box screen. The reward reveal is in-place (the box opens
 * and the reward shows on the same screen — no separate congrats screen), so we
 * track the last revealed reward + the authoritative remaining count from the RPC.
 */
import { useCallback, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import type { AppStackNavigationProp } from '../../navigation/types';
import { useTranslation } from '../../i18n/i18n-context';
import { usePersonalStats } from '../../data/use-personal-stats';
import { useOpenSecretBox } from '../../data/use-open-secret-box';
import { useToast } from '../../features/kudos/toast';

export interface UseSecretBoxScreenResult {
  /** Boxes still unopened — authoritative RPC `remaining` once opened, else stats. */
  unopened: number;
  isOpening: boolean;
  /** Last revealed reward name, or null before any open this session. */
  reward: string | null;
  onOpen: () => void;
  onBack: () => void;
}

export function useSecretBoxScreen(): UseSecretBoxScreenResult {
  const navigation = useNavigation<AppStackNavigationProp<'SecretBox'>>();
  const { t } = useTranslation();
  const { showToast } = useToast();
  const { stats } = usePersonalStats();
  const { openAsync, isOpening } = useOpenSecretBox();

  const [reward, setReward] = useState<string | null>(null);
  const [remaining, setRemaining] = useState<number | null>(null);

  // After an open, the RPC's `remaining` is authoritative (avoids a stale flash
  // before personal-stats refetches); before any open, fall back to stats.
  const unopened = remaining ?? stats?.secretBoxUnopened ?? 0;

  const onOpen = useCallback(async () => {
    if (isOpening || unopened === 0) return;
    try {
      const result = await openAsync();
      if (result.reward) {
        setReward(result.reward);
        setRemaining(result.remaining);
      }
    } catch {
      showToast(t('secret_box.error'));
    }
  }, [isOpening, unopened, openAsync, showToast, t]);

  const onBack = useCallback(() => navigation.goBack(), [navigation]);

  return { unopened, isOpening, reward, onOpen, onBack };
}
