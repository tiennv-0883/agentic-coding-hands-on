/**
 * State for the Secret Box screen. Opening a box reveals a reward on a separate
 * congrats screen (SecretBoxReward); the box display handles idle/opening. The
 * RPC's authoritative `remaining` drives the post-open count.
 */
import { useCallback, useRef, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import type { AppStackNavigationProp } from '../../navigation/types';
import { useTranslation } from '../../i18n/i18n-context';
import { usePersonalStats } from '../../data/use-personal-stats';
import {
  useOpenSecretBox,
  type OpenSecretBoxResult,
  type PrizeKind,
} from '../../data/use-open-secret-box';
import { useToast } from '../../features/kudos/toast';

export interface UseSecretBoxScreenResult {
  unopened: number;
  /** True while the open animation is playing (tap → until the video ends). */
  isOpening: boolean;
  /** True once a box has been opened this session → show the reward reveal. */
  opened: boolean;
  /** Won prize kind: 'gift' | 'badge' (null before the first reveal). */
  prizeKind: PrizeKind;
  /** Awarded badge name when kind === 'badge'; null for gifts. */
  reward: string | null;
  /** Authoritative unopened count after the last open (from the RPC). */
  remaining: number;
  onOpen: () => void;
  /** Called when the open animation finishes — gates the reward reveal so the
   *  box-click-open video plays in full before navigating to the reward. */
  onOpeningEnd: () => void;
  onOpenAnother: () => void;
  onBack: () => void;
}

type Phase = 'idle' | 'opening' | 'revealed';

export function useSecretBoxScreen(): UseSecretBoxScreenResult {
  const navigation = useNavigation<AppStackNavigationProp<'SecretBox'>>();
  const { t } = useTranslation();
  const { showToast } = useToast();
  const { stats } = usePersonalStats();
  const { openAsync } = useOpenSecretBox();

  const [phase, setPhase] = useState<Phase>('idle');
  const [prizeKind, setPrizeKind] = useState<PrizeKind>(null);
  const [reward, setReward] = useState<string | null>(null);
  const [remaining, setRemaining] = useState(0);

  // The reveal is gated on TWO async events: the RPC result and the open
  // animation finishing. We stash each as it arrives, then reveal once both are
  // in. Refs (not state) so either callback can read the other's latest value.
  const pendingResult = useRef<OpenSecretBoxResult | null>(null);
  const videoEnded = useRef(false);

  const unopened = stats?.secretBoxUnopened ?? 0;

  // Reveal only when the box-click-open video has reached the handoff point AND
  // the server result is in. Every open yields a prize (gift or badge) → reveal.
  const finalize = useCallback(() => {
    const result = pendingResult.current;
    if (!videoEnded.current || !result) return;
    pendingResult.current = null;
    videoEnded.current = false;
    if (result.kind) {
      setPrizeKind(result.kind);
      setReward(result.reward);
      setRemaining(result.remaining);
      setPhase('revealed');
    } else {
      // No box was opened (shouldn't happen — onOpen guards unopened === 0).
      setPhase('idle');
    }
  }, []);

  const onOpen = useCallback(async () => {
    if (phase !== 'idle' || unopened === 0) return;
    videoEnded.current = false;
    pendingResult.current = null;
    setPhase('opening');
    try {
      pendingResult.current = await openAsync();
      finalize();
    } catch {
      pendingResult.current = null;
      videoEnded.current = false;
      setPhase('idle');
      showToast(t('secret_box.error'));
    }
  }, [phase, unopened, openAsync, finalize, showToast, t]);

  const onOpeningEnd = useCallback(() => {
    videoEnded.current = true;
    finalize();
  }, [finalize]);

  const onOpenAnother = useCallback(() => {
    pendingResult.current = null;
    videoEnded.current = false;
    setPrizeKind(null);
    setReward(null);
    setRemaining(0);
    setPhase('idle');
  }, []);

  const onBack = useCallback(() => navigation.goBack(), [navigation]);

  return {
    unopened,
    isOpening: phase === 'opening',
    opened: phase === 'revealed',
    prizeKind,
    reward,
    remaining,
    onOpen,
    onOpeningEnd,
    onOpenAnother,
    onBack,
  };
}
