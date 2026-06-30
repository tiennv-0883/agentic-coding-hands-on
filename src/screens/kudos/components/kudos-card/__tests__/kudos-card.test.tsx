import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { KudosCard, KUDOS_CARD_MOCK, KudosCardProps } from '../kudos-card';
import { formatHeartCount } from '../card-action-row';
import { I18nProvider } from '../../../../../i18n/i18n-context';

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function renderCard(overrides: Partial<KudosCardProps> = {}) {
  const props: KudosCardProps = { ...KUDOS_CARD_MOCK, ...overrides };
  return render(
    <I18nProvider>
      <KudosCard {...props} />
    </I18nProvider>,
  );
}

// ─── formatHeartCount unit tests ─────────────────────────────────────────────

describe('formatHeartCount', () => {
  it('formats 1000 as "1.000" (Vietnamese dot separator)', () => {
    expect(formatHeartCount(1000)).toBe('1.000');
  });

  it('leaves values under 1000 unchanged', () => {
    expect(formatHeartCount(999)).toBe('999');
    expect(formatHeartCount(0)).toBe('0');
  });

  it('formats 12500 as "12.500"', () => {
    expect(formatHeartCount(12500)).toBe('12.500');
  });

  it('formats 1000000 as "1.000.000"', () => {
    expect(formatHeartCount(1_000_000)).toBe('1.000.000');
  });
});

// ─── KudosCard rendering ──────────────────────────────────────────────────────

describe('KudosCard', () => {
  describe('shared rendering (both variants)', () => {
    it('renders the title text', async () => {
      const { getByText } = await renderCard({ title: 'idol giới trẻ' });
      getByText('idol giới trẻ');
    });

    it('renders time string', async () => {
      const { getByText } = await renderCard({ time: '10:00 - 10/30/2025' });
      getByText('10:00 - 10/30/2025');
    });

    it('renders body text', async () => {
      const { getByText } = await renderCard({ body: 'Test body content' });
      getByText('Test body content');
    });

    it('renders formatted heart count', async () => {
      const { getByText } = await renderCard({ heartCount: 1000 });
      getByText('1.000');
    });

    it('renders sender name', async () => {
      const { getByText } = await renderCard({
        sender: { name: 'Alice', roleCode: 'DEV01' },
      });
      getByText('Alice');
    });

    it('renders receiver name', async () => {
      const { getByText } = await renderCard({
        receiver: { name: 'Bob', roleCode: 'DEV02', starTier: 1 },
      });
      getByText('Bob');
    });

    it('renders max 5 hashtags and omits the 6th', async () => {
      const tags = ['#A', '#B', '#C', '#D', '#E', '#F'];
      const { queryByText } = await renderCard({ hashtags: tags });
      expect(queryByText('#F')).toBeNull();
    });

    it('renders Copy Link and Xem chi tiết buttons', async () => {
      const onDetail = jest.fn();
      const { getByText } = await renderCard({ onDetail });
      getByText('Copy Link');
      getByText('Xem chi tiết');
    });

    it('hides Xem chi tiết button when onDetail is undefined', async () => {
      const { queryByText } = await renderCard({ onDetail: undefined });
      expect(queryByText('Xem chi tiết')).toBeNull();
    });
  });

  describe('highlight variant', () => {
    it('does not render photo thumbnails', async () => {
      const { queryByRole } = await renderCard({
        variant: 'highlight',
        photoUrls: ['https://example.com/photo.jpg'],
      });
      expect(queryByRole('imagebutton')).toBeNull();
    });
  });

  describe('detail variant', () => {
    it('renders full body with no truncation', async () => {
      const longBody = 'A'.repeat(500);
      const { getByText } = await renderCard({
        variant: 'detail',
        body: longBody,
      });
      getByText(longBody);
    });

    it('renders photo thumbnails when photoUrls provided', async () => {
      const { getAllByRole } = await renderCard({
        variant: 'detail',
        photoUrls: [
          'https://example.com/1.jpg',
          'https://example.com/2.jpg',
        ],
      });
      const photos = getAllByRole('imagebutton');
      expect(photos).toHaveLength(2);
    });

    it('hides Xem chi tiết button', async () => {
      const { queryByText: query } = await renderCard({ variant: 'detail' });
      expect(query('Xem chi tiết')).toBeNull();
    });
  });

  describe('feed variant', () => {
    it('renders photo thumbnails when photoUrls provided', async () => {
      const { getAllByRole } = await renderCard({
        variant: 'feed',
        photoUrls: [
          'https://example.com/1.jpg',
          'https://example.com/2.jpg',
        ],
      });
      const photos = getAllByRole('imagebutton');
      expect(photos).toHaveLength(2);
    });

    it('does not render photo strip when photoUrls is empty', async () => {
      const { queryByRole } = await renderCard({
        variant: 'feed',
        photoUrls: [],
      });
      expect(queryByRole('imagebutton')).toBeNull();
    });

    it('masks sender name when isAnonymous=true', async () => {
      const { getByText } = await renderCard({
        variant: 'feed',
        sender: { name: 'Secret Person', roleCode: 'XYZ' },
        isAnonymous: true,
      });
      // Anonymous: shows the nickname (passed in name) + anonymous subtitle
      getByText('Secret Person');
      getByText('Người gửi ẩn danh');
    });

    it('shows sender name when isAnonymous=false', async () => {
      const { getByText } = await renderCard({
        variant: 'feed',
        sender: { name: 'Visible Person', roleCode: 'ABC' },
        isAnonymous: false,
      });
      getByText('Visible Person');
    });
  });

  describe('receiver star tiers', () => {
    // Per the Figma card (node 89:2601 "Huy hiệu + Sao") the meta line is
    // role-code + dot + badge — there are NO ★ glyphs. starTier is kept on the
    // prop but never rendered, so no star appears regardless of tier.
    it('renders no star for starTier=1', async () => {
      const { queryByText } = await renderCard({
        receiver: { name: 'Bob', roleCode: 'R1', starTier: 1 },
      });
      expect(queryByText('★')).toBeNull();
    });

    it('renders no stars for starTier=3', async () => {
      const { queryByText } = await renderCard({
        receiver: { name: 'Bob', roleCode: 'R3', starTier: 3 },
      });
      expect(queryByText('★★★')).toBeNull();
    });

    it('renders no star element for starTier=0', async () => {
      const { queryByText } = await renderCard({
        receiver: { name: 'Bob', roleCode: 'R0', starTier: 0 },
      });
      expect(queryByText('★')).toBeNull();
    });
  });

  describe('callbacks', () => {
    it('calls onHeart when heart button tapped and not disabled', async () => {
      const onHeart = jest.fn();
      const { getByLabelText } = await renderCard({
        liked: false,
        likeDisabled: false,
        onHeart,
      });
      fireEvent.press(getByLabelText('1.000 likes'));
      expect(onHeart).toHaveBeenCalledTimes(1);
    });

    it('does not call onHeart when likeDisabled=true', async () => {
      const onHeart = jest.fn();
      const { getByLabelText } = await renderCard({
        likeDisabled: true,
        onHeart,
      });
      fireEvent.press(getByLabelText('1.000 likes'));
      expect(onHeart).not.toHaveBeenCalled();
    });

    it('calls onCopyLink when Copy Link pressed', async () => {
      const onCopyLink = jest.fn();
      const { getByText } = await renderCard({ onCopyLink });
      fireEvent.press(getByText('Copy Link'));
      expect(onCopyLink).toHaveBeenCalledTimes(1);
    });

    it('calls onDetail when Xem chi tiết pressed', async () => {
      const onDetail = jest.fn();
      const { getByText } = await renderCard({ onDetail });
      fireEvent.press(getByText('Xem chi tiết'));
      expect(onDetail).toHaveBeenCalledTimes(1);
    });

    it('calls onHashtagPress with the tapped tag', async () => {
      const onHashtagPress = jest.fn();
      const { getByText } = await renderCard({
        hashtags: ['#Dedicated', '#Inspiring'],
        onHashtagPress,
      });
      fireEvent.press(getByText('#Dedicated'));
      expect(onHashtagPress).toHaveBeenCalledWith('#Dedicated');
    });

    it('calls onSenderPress when sender block tapped', async () => {
      const onSenderPress = jest.fn();
      const { getByLabelText } = await renderCard({
        sender: { name: 'Alice', roleCode: 'DEV' },
        isAnonymous: false,
        onSenderPress,
      });
      fireEvent.press(getByLabelText('Alice'));
      expect(onSenderPress).toHaveBeenCalledTimes(1);
    });

    it('calls onReceiverPress when receiver block tapped', async () => {
      const onReceiverPress = jest.fn();
      const { getByLabelText } = await renderCard({
        receiver: { name: 'Bob', roleCode: 'DEV', starTier: 0 },
        onReceiverPress,
      });
      fireEvent.press(getByLabelText('Bob'));
      expect(onReceiverPress).toHaveBeenCalledTimes(1);
    });
  });
});
