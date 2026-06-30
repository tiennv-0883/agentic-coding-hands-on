/**
 * Tests for useKudosFeedScreen hook.
 * Covers: maps kudos→KudosCardProps, onEndReached guards, navigation,
 * heart toggle, copy link, and refetch handlers.
 */
import React from 'react';
import { renderHook, act } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useKudosFeedScreen } from '../use-kudos-feed-screen';
import * as navigationModule from '../../../../navigation/types';
import type { KudosView } from '../../../../data/kudos-types';

// ─── Mock Navigation ──────────────────────────────────────────────────────
jest.mock('@react-navigation/native', () => ({
  useNavigation: jest.fn(),
}));

const useNavigationMock = require('@react-navigation/native')
  .useNavigation as jest.Mock;

// ─── Mock i18n ────────────────────────────────────────────────────────────
jest.mock('../../../../i18n/i18n-context', () => ({
  useTranslation: jest.fn(() => ({
    t: (key: string) => key, // Return key as-is for testing
  })),
}));

// ─── Mock useToggleHeart ──────────────────────────────────────────────────
jest.mock('../../../../data/use-toggle-heart', () => ({
  useToggleHeart: jest.fn(() => ({
    toggle: jest.fn(),
  })),
}));

// ─── Mock copyKudoLink ────────────────────────────────────────────────────
jest.mock('../../../../features/kudos/copy-link', () => ({
  copyKudoLink: jest.fn(),
}));

// ─── Mock useToast ────────────────────────────────────────────────────────
jest.mock('../../../../features/kudos/toast', () => ({
  useToast: jest.fn(() => ({
    showToast: jest.fn(),
  })),
}));

// ─── Mock useAllKudosInfinite ────────────────────────────────────────────
jest.mock('../../../../data/use-all-kudos-infinite', () => ({
  useAllKudosInfinite: jest.fn(),
}));

// ─── Mock mapKudosViewToCard ──────────────────────────────────────────────
jest.mock('../../map-kudos-view-to-card', () => ({
  mapKudosViewToCard: jest.fn((view: KudosView, variant, handlers) => ({
    variant,
    sender: view.sender,
    receiver: view.receiver,
    time: view.time,
    title: view.title,
    body: view.body,
    hashtags: view.hashtags,
    heartCount: view.heartCount,
    liked: view.liked,
    likeDisabled: view.likeDisabled,
    photoUrls: view.photoUrls,
    isAnonymous: view.isAnonymous,
    // Wrap handlers to call them with the view's IDs (like the real mapKudosViewToCard does)
    onHeart: view.likeDisabled
      ? undefined
      : () => handlers.onHeart(view.kudoId),
    onCopyLink: () => handlers.onCopyLink(view.kudoId),
    onDetail: handlers.onDetail
      ? () => handlers.onDetail(view.kudoId)
      : undefined,
    onHashtagPress: (tag: string) =>
      handlers.onHashtagPress(tag, handlers.hashtagMap),
    onSenderPress: () => handlers.onSenderPress(view.senderSunnerId),
    onReceiverPress: () => handlers.onReceiverPress(view.receiverSunnerId),
  })),
}));

// ─── Mock data factory ────────────────────────────────────────────────────

function makeMockKudosView(overrides: Partial<KudosView> = {}): KudosView {
  return {
    kudoId: `kudo-${Math.random().toString(36).slice(2)}`,
    senderSunnerId: 's1',
    receiverSunnerId: 'r1',
    sender: {
      name: 'Sender Name',
      roleCode: 'ROLE1',
      badge: undefined,
      avatarUrl: 'https://example.com/avatar.jpg',
    },
    receiver: {
      name: 'Receiver Name',
      roleCode: 'ROLE2',
      badge: undefined,
      avatarUrl: 'https://example.com/avatar.jpg',
      starTier: 1,
    },
    time: '10:00 - 10/30/2025',
    title: 'Great work!',
    body: 'You did amazing',
    hashtags: ['#awesome'],
    heartCount: 5,
    liked: false,
    likeDisabled: false,
    photoUrls: [],
    isAnonymous: false,
    ...overrides,
  };
}

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
    },
  });
}

function Wrapper({ children }: { children: React.ReactNode }) {
  const queryClient = makeQueryClient();
  return React.createElement(QueryClientProvider, { client: queryClient }, children);
}

// ─── Tests ────────────────────────────────────────────────────────────────

describe('useKudosFeedScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    const mockNavigation = {
      navigate: jest.fn(),
      goBack: jest.fn(),
    };
    useNavigationMock.mockReturnValue(mockNavigation);
  });

  describe('card mapping', () => {
    it('maps each kudos to a KudosCardProps with feed variant', async () => {
      const kudosData = [
        makeMockKudosView({ kudoId: 'kudo-1', title: 'First' }),
        makeMockKudosView({ kudoId: 'kudo-2', title: 'Second' }),
      ];

      const useAllKudosInfiniteMock = require('../../../../data/use-all-kudos-infinite')
        .useAllKudosInfinite as jest.Mock;

      useAllKudosInfiniteMock.mockReturnValue({
        kudos: kudosData,
        isLoading: false,
        isError: false,
        isEmpty: false,
        isFetchingNextPage: false,
        hasNextPage: false,
        fetchNextPage: jest.fn(),
        refetch: jest.fn(),
      });

      const { result } = await renderHook(() => useKudosFeedScreen(), {
        wrapper: Wrapper,
      });

      expect(result.current.cards).toHaveLength(2);
      expect(result.current.cards[0]?.title).toBe('First');
      expect(result.current.cards[1]?.title).toBe('Second');
    });

    it('maps kudos to card with correct handlers wired', async () => {
      const kudosData = [makeMockKudosView({ kudoId: 'kudo-1' })];

      const useAllKudosInfiniteMock = require('../../../../data/use-all-kudos-infinite')
        .useAllKudosInfinite as jest.Mock;

      useAllKudosInfiniteMock.mockReturnValue({
        kudos: kudosData,
        isLoading: false,
        isError: false,
        isEmpty: false,
        isFetchingNextPage: false,
        hasNextPage: false,
        fetchNextPage: jest.fn(),
        refetch: jest.fn(),
      });

      const { result } = await renderHook(() => useKudosFeedScreen(), {
        wrapper: Wrapper,
      });

      const card = result.current.cards[0];

      expect(card?.onHeart).toBeDefined();
      expect(card?.onCopyLink).toBeDefined();
      expect(card?.onDetail).toBeDefined();
      expect(card?.onSenderPress).toBeDefined();
      expect(card?.onReceiverPress).toBeDefined();
    });

    it('empty cards array when kudos list is empty', async () => {
      const useAllKudosInfiniteMock = require('../../../../data/use-all-kudos-infinite')
        .useAllKudosInfinite as jest.Mock;

      useAllKudosInfiniteMock.mockReturnValue({
        kudos: [],
        isLoading: false,
        isError: false,
        isEmpty: true,
        isFetchingNextPage: false,
        hasNextPage: false,
        fetchNextPage: jest.fn(),
        refetch: jest.fn(),
      });

      const { result } = await renderHook(() => useKudosFeedScreen(), {
        wrapper: Wrapper,
      });

      expect(result.current.cards).toHaveLength(0);
    });
  });

  describe('onEndReached pagination guard', () => {
    it('calls fetchNextPage only when hasNextPage && !isFetchingNextPage', async () => {
      const fetchNextPageMock = jest.fn();

      const useAllKudosInfiniteMock = require('../../../../data/use-all-kudos-infinite')
        .useAllKudosInfinite as jest.Mock;

      useAllKudosInfiniteMock.mockReturnValue({
        kudos: [makeMockKudosView({ kudoId: 'kudo-1' })],
        isLoading: false,
        isError: false,
        isEmpty: false,
        isFetchingNextPage: false,
        hasNextPage: true,
        fetchNextPage: fetchNextPageMock,
        refetch: jest.fn(),
      });

      const { result } = await renderHook(() => useKudosFeedScreen(), {
        wrapper: Wrapper,
      });

      await act(async () => {
        result.current.onEndReached();
      });

      expect(fetchNextPageMock).toHaveBeenCalled();
    });

    it('does NOT call fetchNextPage when isFetchingNextPage is true', async () => {
      const fetchNextPageMock = jest.fn();

      const useAllKudosInfiniteMock = require('../../../../data/use-all-kudos-infinite')
        .useAllKudosInfinite as jest.Mock;

      useAllKudosInfiniteMock.mockReturnValue({
        kudos: [makeMockKudosView({ kudoId: 'kudo-1' })],
        isLoading: false,
        isError: false,
        isEmpty: false,
        isFetchingNextPage: true,
        hasNextPage: true,
        fetchNextPage: fetchNextPageMock,
        refetch: jest.fn(),
      });

      const { result } = await renderHook(() => useKudosFeedScreen(), {
        wrapper: Wrapper,
      });

      await act(async () => {
        result.current.onEndReached();
      });

      expect(fetchNextPageMock).not.toHaveBeenCalled();
    });

    it('does NOT call fetchNextPage when hasNextPage is false', async () => {
      const fetchNextPageMock = jest.fn();

      const useAllKudosInfiniteMock = require('../../../../data/use-all-kudos-infinite')
        .useAllKudosInfinite as jest.Mock;

      useAllKudosInfiniteMock.mockReturnValue({
        kudos: [makeMockKudosView({ kudoId: 'kudo-1' })],
        isLoading: false,
        isError: false,
        isEmpty: false,
        isFetchingNextPage: false,
        hasNextPage: false,
        fetchNextPage: fetchNextPageMock,
        refetch: jest.fn(),
      });

      const { result } = await renderHook(() => useKudosFeedScreen(), {
        wrapper: Wrapper,
      });

      await act(async () => {
        result.current.onEndReached();
      });

      expect(fetchNextPageMock).not.toHaveBeenCalled();
    });
  });

  describe('navigation handlers', () => {
    it('onDetail navigates to KudosDetail with kudosId', async () => {
      const mockNavigate = jest.fn();
      useNavigationMock.mockReturnValue({
        navigate: mockNavigate,
        goBack: jest.fn(),
      });

      const kudosData = [makeMockKudosView({ kudoId: 'kudo-123' })];

      const useAllKudosInfiniteMock = require('../../../../data/use-all-kudos-infinite')
        .useAllKudosInfinite as jest.Mock;

      useAllKudosInfiniteMock.mockReturnValue({
        kudos: kudosData,
        isLoading: false,
        isError: false,
        isEmpty: false,
        isFetchingNextPage: false,
        hasNextPage: false,
        fetchNextPage: jest.fn(),
        refetch: jest.fn(),
      });

      const { result } = await renderHook(() => useKudosFeedScreen(), {
        wrapper: Wrapper,
      });

      const card = result.current.cards[0];

      await act(async () => {
        card?.onDetail?.();
      });

      expect(mockNavigate).toHaveBeenCalledWith('KudosDetail', {
        kudosId: 'kudo-123',
      });
    });

    it('onSenderPress navigates to KudosProfile with sunnerId', async () => {
      const mockNavigate = jest.fn();
      useNavigationMock.mockReturnValue({
        navigate: mockNavigate,
        goBack: jest.fn(),
      });

      const kudosData = [makeMockKudosView({ senderSunnerId: 'sender-456' })];

      const useAllKudosInfiniteMock = require('../../../../data/use-all-kudos-infinite')
        .useAllKudosInfinite as jest.Mock;

      useAllKudosInfiniteMock.mockReturnValue({
        kudos: kudosData,
        isLoading: false,
        isError: false,
        isEmpty: false,
        isFetchingNextPage: false,
        hasNextPage: false,
        fetchNextPage: jest.fn(),
        refetch: jest.fn(),
      });

      const { result } = await renderHook(() => useKudosFeedScreen(), {
        wrapper: Wrapper,
      });

      const card = result.current.cards[0];

      await act(async () => {
        card?.onSenderPress?.();
      });

      expect(mockNavigate).toHaveBeenCalledWith('KudosProfile', {
        sunnerId: 'sender-456',
      });
    });

    it('onReceiverPress navigates to KudosProfile with sunnerId', async () => {
      const mockNavigate = jest.fn();
      useNavigationMock.mockReturnValue({
        navigate: mockNavigate,
        goBack: jest.fn(),
      });

      const kudosData = [makeMockKudosView({ receiverSunnerId: 'receiver-789' })];

      const useAllKudosInfiniteMock = require('../../../../data/use-all-kudos-infinite')
        .useAllKudosInfinite as jest.Mock;

      useAllKudosInfiniteMock.mockReturnValue({
        kudos: kudosData,
        isLoading: false,
        isError: false,
        isEmpty: false,
        isFetchingNextPage: false,
        hasNextPage: false,
        fetchNextPage: jest.fn(),
        refetch: jest.fn(),
      });

      const { result } = await renderHook(() => useKudosFeedScreen(), {
        wrapper: Wrapper,
      });

      const card = result.current.cards[0];

      await act(async () => {
        card?.onReceiverPress?.();
      });

      expect(mockNavigate).toHaveBeenCalledWith('KudosProfile', {
        sunnerId: 'receiver-789',
      });
    });

    it('onBack calls navigation.goBack', async () => {
      const mockGoBack = jest.fn();
      useNavigationMock.mockReturnValue({
        navigate: jest.fn(),
        goBack: mockGoBack,
      });

      const useAllKudosInfiniteMock = require('../../../../data/use-all-kudos-infinite')
        .useAllKudosInfinite as jest.Mock;

      useAllKudosInfiniteMock.mockReturnValue({
        kudos: [],
        isLoading: false,
        isError: false,
        isEmpty: true,
        isFetchingNextPage: false,
        hasNextPage: false,
        fetchNextPage: jest.fn(),
        refetch: jest.fn(),
      });

      const { result } = await renderHook(() => useKudosFeedScreen(), {
        wrapper: Wrapper,
      });

      await act(async () => {
        result.current.onBack();
      });

      expect(mockGoBack).toHaveBeenCalled();
    });
  });

  describe('heart toggle handler', () => {
    it('onHeart calls toggleHeart with kudoId', async () => {
      const mockToggle = jest.fn();

      const useToggleHeartMock = require('../../../../data/use-toggle-heart')
        .useToggleHeart as jest.Mock;

      useToggleHeartMock.mockReturnValue({
        toggle: mockToggle,
      });

      const kudosData = [makeMockKudosView({ kudoId: 'kudo-heart-test' })];

      const useAllKudosInfiniteMock = require('../../../../data/use-all-kudos-infinite')
        .useAllKudosInfinite as jest.Mock;

      useAllKudosInfiniteMock.mockReturnValue({
        kudos: kudosData,
        isLoading: false,
        isError: false,
        isEmpty: false,
        isFetchingNextPage: false,
        hasNextPage: false,
        fetchNextPage: jest.fn(),
        refetch: jest.fn(),
      });

      const { result } = await renderHook(() => useKudosFeedScreen(), {
        wrapper: Wrapper,
      });

      const card = result.current.cards[0];

      await act(async () => {
        card?.onHeart?.();
      });

      expect(mockToggle).toHaveBeenCalledWith('kudo-heart-test');
    });
  });

  describe('copy link handler', () => {
    it('onCopyLink calls copyKudoLink and shows toast', async () => {
      const mockCopyKudoLink = require('../../../../features/kudos/copy-link')
        .copyKudoLink as jest.Mock;

      const mockShowToast = jest.fn();
      const useToastMock = require('../../../../features/kudos/toast')
        .useToast as jest.Mock;

      useToastMock.mockReturnValue({
        showToast: mockShowToast,
      });

      mockCopyKudoLink.mockResolvedValue(undefined);

      const kudosData = [makeMockKudosView({ kudoId: 'kudo-copy-test' })];

      const useAllKudosInfiniteMock = require('../../../../data/use-all-kudos-infinite')
        .useAllKudosInfinite as jest.Mock;

      useAllKudosInfiniteMock.mockReturnValue({
        kudos: kudosData,
        isLoading: false,
        isError: false,
        isEmpty: false,
        isFetchingNextPage: false,
        hasNextPage: false,
        fetchNextPage: jest.fn(),
        refetch: jest.fn(),
      });

      const { result } = await renderHook(() => useKudosFeedScreen(), {
        wrapper: Wrapper,
      });

      const card = result.current.cards[0];

      await act(async () => {
        // onCopyLink from mapKudosViewToCard wraps the handler,
        // so calling it directly invokes the wrapped function with kudoId
        await card?.onCopyLink?.();
      });

      expect(mockCopyKudoLink).toHaveBeenCalledWith('kudo-copy-test');
      expect(mockShowToast).toHaveBeenCalledWith('kudos.toast.link_copied');
    });
  });

  describe('refetch handler', () => {
    it('exposes refetch function from useAllKudosInfinite', async () => {
      const mockRefetch = jest.fn();

      const useAllKudosInfiniteMock = require('../../../../data/use-all-kudos-infinite')
        .useAllKudosInfinite as jest.Mock;

      useAllKudosInfiniteMock.mockReturnValue({
        kudos: [],
        isLoading: false,
        isError: false,
        isEmpty: true,
        isFetchingNextPage: false,
        hasNextPage: false,
        fetchNextPage: jest.fn(),
        refetch: mockRefetch,
      });

      const { result } = await renderHook(() => useKudosFeedScreen(), {
        wrapper: Wrapper,
      });

      await act(async () => {
        result.current.refetch();
      });

      expect(mockRefetch).toHaveBeenCalled();
    });
  });

  describe('loading and error states', () => {
    it('exposes isLoading from useAllKudosInfinite', async () => {
      const useAllKudosInfiniteMock = require('../../../../data/use-all-kudos-infinite')
        .useAllKudosInfinite as jest.Mock;

      useAllKudosInfiniteMock.mockReturnValue({
        kudos: [],
        isLoading: true,
        isError: false,
        isEmpty: false,
        isFetchingNextPage: false,
        hasNextPage: false,
        fetchNextPage: jest.fn(),
        refetch: jest.fn(),
      });

      const { result } = await renderHook(() => useKudosFeedScreen(), {
        wrapper: Wrapper,
      });

      expect(result.current.isLoading).toBe(true);
    });

    it('exposes isError from useAllKudosInfinite', async () => {
      const useAllKudosInfiniteMock = require('../../../../data/use-all-kudos-infinite')
        .useAllKudosInfinite as jest.Mock;

      useAllKudosInfiniteMock.mockReturnValue({
        kudos: [],
        isLoading: false,
        isError: true,
        isEmpty: false,
        isFetchingNextPage: false,
        hasNextPage: false,
        fetchNextPage: jest.fn(),
        refetch: jest.fn(),
      });

      const { result } = await renderHook(() => useKudosFeedScreen(), {
        wrapper: Wrapper,
      });

      expect(result.current.isError).toBe(true);
    });

    it('exposes isEmpty from useAllKudosInfinite', async () => {
      const useAllKudosInfiniteMock = require('../../../../data/use-all-kudos-infinite')
        .useAllKudosInfinite as jest.Mock;

      useAllKudosInfiniteMock.mockReturnValue({
        kudos: [],
        isLoading: false,
        isError: false,
        isEmpty: true,
        isFetchingNextPage: false,
        hasNextPage: false,
        fetchNextPage: jest.fn(),
        refetch: jest.fn(),
      });

      const { result } = await renderHook(() => useKudosFeedScreen(), {
        wrapper: Wrapper,
      });

      expect(result.current.isEmpty).toBe(true);
    });

    it('exposes isFetchingNextPage from useAllKudosInfinite', async () => {
      const useAllKudosInfiniteMock = require('../../../../data/use-all-kudos-infinite')
        .useAllKudosInfinite as jest.Mock;

      useAllKudosInfiniteMock.mockReturnValue({
        kudos: [makeMockKudosView({ kudoId: 'kudo-1' })],
        isLoading: false,
        isError: false,
        isEmpty: false,
        isFetchingNextPage: true,
        hasNextPage: true,
        fetchNextPage: jest.fn(),
        refetch: jest.fn(),
      });

      const { result } = await renderHook(() => useKudosFeedScreen(), {
        wrapper: Wrapper,
      });

      expect(result.current.isFetchingNextPage).toBe(true);
    });
  });

  describe('return type contract', () => {
    it('returns UseKudosFeedScreenResult with all required fields', async () => {
      const useAllKudosInfiniteMock = require('../../../../data/use-all-kudos-infinite')
        .useAllKudosInfinite as jest.Mock;

      useAllKudosInfiniteMock.mockReturnValue({
        kudos: [],
        isLoading: false,
        isError: false,
        isEmpty: true,
        isFetchingNextPage: false,
        hasNextPage: false,
        fetchNextPage: jest.fn(),
        refetch: jest.fn(),
      });

      const { result } = await renderHook(() => useKudosFeedScreen(), {
        wrapper: Wrapper,
      });

      expect(result.current).toHaveProperty('cards');
      expect(result.current).toHaveProperty('isLoading');
      expect(result.current).toHaveProperty('isError');
      expect(result.current).toHaveProperty('isEmpty');
      expect(result.current).toHaveProperty('isFetchingNextPage');
      expect(result.current).toHaveProperty('onEndReached');
      expect(result.current).toHaveProperty('onBack');
      expect(result.current).toHaveProperty('refetch');

      expect(Array.isArray(result.current.cards)).toBe(true);
      expect(typeof result.current.isLoading).toBe('boolean');
      expect(typeof result.current.isError).toBe('boolean');
      expect(typeof result.current.isEmpty).toBe('boolean');
      expect(typeof result.current.isFetchingNextPage).toBe('boolean');
      expect(typeof result.current.onEndReached).toBe('function');
      expect(typeof result.current.onBack).toBe('function');
      expect(typeof result.current.refetch).toBe('function');
    });
  });
});
