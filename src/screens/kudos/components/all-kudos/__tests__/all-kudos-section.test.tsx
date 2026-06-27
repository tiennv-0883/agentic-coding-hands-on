import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { I18nProvider } from '../../../../../i18n/i18n-context';
import { KUDOS_CARD_MOCK } from '../../kudos-card';
import { AllKudosSection } from '../all-kudos-section';
import { GIFT_RECIPIENTS_MOCK } from '../gift-recipients';
import { GiftRecipients } from '../gift-recipients';
import { KudosFeedList } from '../kudos-feed-list';
import { KudosStatsBlock, type PersonalStats } from '../kudos-stats-block';

// ─── Helpers ──────────────────────────────────────────────────────────────────
// This project's RNTL `render` is async — callers must await it.

async function wrap(node: React.ReactElement) {
  return await render(<I18nProvider>{node}</I18nProvider>);
}

const BASE_STATS: PersonalStats = {
  receivedCount: 10,
  sentCount: 5,
  heartsReceived: 20,
  secretBoxOpened: 3,
  secretBoxUnopened: 2,
};

// ─── KudosStatsBlock ──────────────────────────────────────────────────────────

describe('KudosStatsBlock', () => {
  it('renders all five stat rows', async () => {
    const { getByText } = await wrap(
      <KudosStatsBlock
        stats={BASE_STATS}
        specialDayActive={false}
        onOpenSecretBox={() => {}}
      />,
    );
    expect(getByText('Số Kudos bạn nhận được:')).toBeTruthy();
    expect(getByText('Số Kudos bạn đã gửi:')).toBeTruthy();
    expect(getByText('Số tim bạn nhận được:')).toBeTruthy();
    expect(getByText('Số Secret Box bạn đã mở:')).toBeTruthy();
    expect(getByText('Số Secret Box chưa mở:')).toBeTruthy();
  });

  it('shows stat values', async () => {
    const { getByText } = await wrap(
      <KudosStatsBlock
        stats={BASE_STATS}
        specialDayActive={false}
        onOpenSecretBox={() => {}}
      />,
    );
    expect(getByText('10')).toBeTruthy();
    expect(getByText('5')).toBeTruthy();
    expect(getByText('20')).toBeTruthy();
  });

  it('renders x2 fire badge only when specialDayActive', async () => {
    const { queryByLabelText, rerender } = await wrap(
      <KudosStatsBlock
        stats={BASE_STATS}
        specialDayActive={false}
        onOpenSecretBox={() => {}}
      />,
    );
    expect(queryByLabelText('x2')).toBeNull();

    await rerender(
      <I18nProvider>
        <KudosStatsBlock
          stats={BASE_STATS}
          specialDayActive={true}
          onOpenSecretBox={() => {}}
        />
      </I18nProvider>,
    );
    expect(queryByLabelText('x2')).toBeTruthy();
  });

  it('calls onOpenSecretBox when unopened > 0', async () => {
    const onOpen = jest.fn();
    const { getByRole } = await wrap(
      <KudosStatsBlock
        stats={BASE_STATS}
        specialDayActive={false}
        onOpenSecretBox={onOpen}
      />,
    );
    fireEvent.press(getByRole('button', { name: 'Mở Secret Box' }));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it('CTA button is disabled when unopened === 0', async () => {
    const onOpen = jest.fn();
    const { getByRole } = await wrap(
      <KudosStatsBlock
        stats={{ ...BASE_STATS, secretBoxUnopened: 0 }}
        specialDayActive={false}
        onOpenSecretBox={onOpen}
      />,
    );
    const btn = getByRole('button', { name: 'Mở Secret Box' });
    // disabled prop set — pressing should not fire callback
    fireEvent.press(btn);
    expect(onOpen).not.toHaveBeenCalled();
  });

});

// ─── GiftRecipients ───────────────────────────────────────────────────────────

describe('GiftRecipients', () => {
  it('renders section title', async () => {
    const { getByText } = await wrap(
      <GiftRecipients items={GIFT_RECIPIENTS_MOCK} />,
    );
    expect(getByText('10 SUNNER NHẬN QUÀ MỚI NHẤT')).toBeTruthy();
  });

  it('renders recipient names and subtitles', async () => {
    const { getAllByText } = await wrap(
      <GiftRecipients items={GIFT_RECIPIENTS_MOCK} />,
    );
    expect(getAllByText('Huỳnh Dương Xuân').length).toBeGreaterThan(0);
    expect(getAllByText('Nhận được 1 áo phông SAA').length).toBeGreaterThan(0);
  });

  it('shows empty state when items is empty', async () => {
    const { getByText } = await wrap(<GiftRecipients items={[]} />);
    expect(getByText('Chưa có dữ liệu')).toBeTruthy();
  });

  it('calls onPressRecipient with correct id', async () => {
    const onPress = jest.fn();
    const { getAllByRole } = await wrap(
      <GiftRecipients items={GIFT_RECIPIENTS_MOCK} onPressRecipient={onPress} />,
    );
    fireEvent.press(getAllByRole('button')[0]);
    expect(onPress).toHaveBeenCalledWith(GIFT_RECIPIENTS_MOCK[0].id);
  });

  it('caps display at 10 items', async () => {
    const manyItems = Array.from({ length: 15 }, (_, i) => ({
      id: String(i),
      name: `Sunner ${i}`,
      subtitle: 'Nhận được 1 áo phông SAA',
    }));
    const { getAllByRole } = await wrap(<GiftRecipients items={manyItems} />);
    // 10 recipient buttons
    expect(getAllByRole('button').length).toBe(10);
  });
});

// ─── KudosFeedList ────────────────────────────────────────────────────────────

describe('KudosFeedList', () => {
  it('shows empty state when items is empty', async () => {
    const { getByText } = await wrap(
      <KudosFeedList items={[]} onViewAll={() => {}} />,
    );
    expect(getByText('Hiện tại chưa có Kudos nào.')).toBeTruthy();
  });

  it('renders "View all Kudos" link', async () => {
    const { getByText } = await wrap(
      <KudosFeedList items={[]} onViewAll={() => {}} />,
    );
    expect(getByText('View all Kudos')).toBeTruthy();
  });

  it('calls onViewAll when link pressed', async () => {
    const onViewAll = jest.fn();
    const { getByRole } = await wrap(
      <KudosFeedList items={[]} onViewAll={onViewAll} />,
    );
    fireEvent.press(getByRole('button', { name: 'View all Kudos' }));
    expect(onViewAll).toHaveBeenCalledTimes(1);
  });

  it('renders a KudosCard per item', async () => {
    const items = [
      { ...KUDOS_CARD_MOCK, variant: 'feed' as const },
      { ...KUDOS_CARD_MOCK, variant: 'feed' as const },
    ];
    const { getAllByText } = await wrap(
      <KudosFeedList items={items} onViewAll={() => {}} />,
    );
    // Each card shows the title "IDOL GIỚI TRẺ" — expect 2
    expect(getAllByText('IDOL GIỚI TRẺ').length).toBe(2);
  });
});

// ─── AllKudosSection (smoke) ──────────────────────────────────────────────────

describe('AllKudosSection', () => {
  it('renders with default mock props without crashing', async () => {
    const { getByText } = await wrap(<AllKudosSection />);
    expect(getByText('ALL KUDOS')).toBeTruthy();
    expect(getByText('10 SUNNER NHẬN QUÀ MỚI NHẤT')).toBeTruthy();
    expect(getByText('Mở Secret Box')).toBeTruthy();
    expect(getByText('View all Kudos')).toBeTruthy();
  });
});

// ─── KudosStatsBlock (fake timers — isolated at end) ────────────────────────────

describe('KudosStatsBlock (fake timers)', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('double-tap guard ignores second press within 600ms', async () => {
    const onOpen = jest.fn();
    const { getByRole } = await wrap(
      <KudosStatsBlock
        stats={BASE_STATS}
        specialDayActive={false}
        onOpenSecretBox={onOpen}
      />,
    );
    const btn = getByRole('button', { name: 'Mở Secret Box' });
    fireEvent.press(btn);
    fireEvent.press(btn); // within 600ms
    expect(onOpen).toHaveBeenCalledTimes(1);
  });
});
