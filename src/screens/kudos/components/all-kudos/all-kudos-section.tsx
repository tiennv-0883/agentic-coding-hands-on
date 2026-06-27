import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from '../../../../i18n/i18n-context';
import { KUDOS_CARD_MOCK } from '../kudos-card';
import { KudosSectionHeader } from '../kudos-section-header';
import {
  GiftRecipients,
  GIFT_RECIPIENTS_MOCK,
  type GiftRecipientsProps,
} from './gift-recipients';
import {
  KudosFeedList,
  type KudosFeedListProps,
} from './kudos-feed-list';
import {
  KudosStatsBlock,
  type KudosStatsBlockProps,
} from './kudos-stats-block';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface AllKudosSectionProps {
  statsBlock: KudosStatsBlockProps;
  recipients: GiftRecipientsProps;
  feedList: KudosFeedListProps;
}

// ─── Default mock props (Figma values — for standalone preview) ───────────────

const DEFAULT_STATS: KudosStatsBlockProps = {
  stats: {
    receivedCount: 25,
    sentCount: 25,
    heartsReceived: 25,
    secretBoxOpened: 25,
    secretBoxUnopened: 25,
  },
  specialDayActive: false,
  onOpenSecretBox: () => {},
};

const DEFAULT_RECIPIENTS: GiftRecipientsProps = {
  items: [
    ...GIFT_RECIPIENTS_MOCK,
    { id: '4', name: 'Nguyễn Văn Anh', subtitle: 'Nhận được 1 áo phông SAA' },
    { id: '5', name: 'Trần Thị Bích', subtitle: 'Nhận được 1 áo phông SAA' },
  ],
};

const DEFAULT_FEED: KudosFeedListProps = {
  items: [
    { ...KUDOS_CARD_MOCK, variant: 'feed' },
    { ...KUDOS_CARD_MOCK, variant: 'feed' },
    { ...KUDOS_CARD_MOCK, variant: 'feed' },
  ],
  onViewAll: () => {},
};

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * AllKudosSection — full All-Kudos section composed of:
 *   1. Section header "ALL KUDOS" (inline fallback — replace with
 *      KudosSectionHeader when shared component lands at
 *      src/screens/kudos/components/kudos-section-header.tsx)
 *   2. KudosStatsBlock — personal stats + "Mở Secret Box" CTA
 *   3. GiftRecipients — "10 SUNNER NHẬN QUÀ MỚI NHẤT"
 *   4. KudosFeedList — vertical feed of KudosCard (feed variant)
 *
 * Presentational: all callbacks injected via props; no Supabase/navigation.
 * Sensible mock defaults allow standalone preview without props.
 */
export function AllKudosSection({
  statsBlock = DEFAULT_STATS,
  recipients = DEFAULT_RECIPIENTS,
  feedList = DEFAULT_FEED,
}: Partial<AllKudosSectionProps> = {}): React.JSX.Element {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      {/* Section header — node 6885:9221 */}
      <KudosSectionHeader
        label={t('kudos.all.section_label')}
        title={t('kudos.all.section_title')}
      />

      {/* Stats block + secret box CTA — node 6885:9223 */}
      <KudosStatsBlock {...statsBlock} />

      {/* Gift recipients list — node 6885:9255 */}
      <GiftRecipients {...recipients} />

      {/* All-kudos feed — KudosCard (feed variant) list */}
      <KudosFeedList {...feedList} />
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  // outer column: gap 16 between blocks, stretch to parent width
  container: {
    gap: 16,
  },
});
