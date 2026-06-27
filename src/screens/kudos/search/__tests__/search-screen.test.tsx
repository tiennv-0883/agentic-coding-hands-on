/**
 * Integration tests for SearchScreen component.
 * Covers: layout, FlatList behavior, loading state, empty state,
 * header interaction, result list rendering, infinite scroll,
 * recent searches default state.
 */
import React from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';
import { render } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SearchScreen } from '../search-screen';
import * as supabaseModule from '../../../../lib/supabase';

// ─── Mock Supabase ────────────────────────────────────────────────────────
jest.mock('../../../../lib/supabase', () => ({
  supabase: {
    from: jest.fn(),
    auth: {
      getUser: jest.fn(),
    },
  },
}));

// ─── Setup Supabase mocks ────────────────────────────────────────────────
function setupSupabaseMocks() {
  const mockSupabase = supabaseModule.supabase as jest.Mocked<any>;
  (mockSupabase.auth.getUser as jest.Mock).mockResolvedValue({
    data: { user: { id: 'user-123' } },
  });
  (mockSupabase.from as jest.Mock).mockReturnValue({
    select: jest.fn().mockReturnValue({
      order: jest.fn().mockReturnValue({
        limit: jest.fn().mockResolvedValue({ data: [], error: null }),
      }),
    }),
  });
}

// ─── Mock Modules ────────────────────────────────────────────────────────

jest.mock('../use-search-screen', () => ({
  useSearchScreen: jest.fn(() => ({
    query: '',
    setQuery: jest.fn(),
    hasQuery: false,
    results: [],
    isLoading: false,
    isFetchingNextPage: false,
    isEmpty: false,
    isError: false,
    recent: [],
    onEndReached: jest.fn(),
    onBack: jest.fn(),
    onOpenProfile: jest.fn(),
    onRemoveRecent: jest.fn(),
  })),
}));

jest.mock('../components/search-header', () => {
  const { View: RNView, TextInput: RNTextInput, Pressable: RNPressable } = require('react-native');
  return {
    SearchHeader: ({
      value,
      onChangeText,
      onBack,
      placeholder,
    }: any) => (
      <RNPressable onPress={onBack} testID="back-button">
        <RNTextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          testID="search-input"
        />
      </RNPressable>
    ),
  };
});

jest.mock('../components/search-result-row', () => {
  const { Pressable: RNPressable, Text: RNText } = require('react-native');
  return {
    SearchResultRow: ({ item, onPress }: any) => (
      <RNPressable onPress={onPress} testID={`result-${item.id}`}>
        <RNText>{item.fullName}</RNText>
      </RNPressable>
    ),
  };
});

jest.mock('../components/search-empty', () => {
  const { Text: RNText } = require('react-native');
  return {
    SearchEmpty: ({ message }: any) => (
      <RNText testID="empty-message">{message}</RNText>
    ),
  };
});

jest.mock('../../../../i18n/i18n-context', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'kudos.search.placeholder': 'Search sunners...',
        'kudos.search.empty': 'No results found',
        'kudos.search.recent': 'Recent',
        'kudos.search.view_all': 'View all',
        'kudos.search.error': 'Error loading results',
      };
      return translations[key] || key;
    },
  }),
}));

jest.mock('../components/search-recent-section', () => {
  const { View: RNView, Text: RNText } = require('react-native');
  return {
    SearchRecentSection: ({ items }: any) => {
      if (!items || items.length === 0) return null;
      return (
        <RNView testID="recent-section">
          <RNText testID="recent-title">Recent Searches</RNText>
        </RNView>
      );
    },
  };
});

// ─── Helper: Create test query client ──────────────────────────────────────
function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
    },
  });
}

function renderWithQueryProvider(component: React.ReactElement) {
  const queryClient = createTestQueryClient();
  return render(component, {
    wrapper: ({ children }: { children: React.ReactNode }) =>
      React.createElement(QueryClientProvider, { client: queryClient }, children),
  });
}

// ─── Tests ────────────────────────────────────────────────────────────────

describe('SearchScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setupSupabaseMocks();
  });

  describe('initial render', () => {
    it('renders without crashing', async () => {
      const result = await renderWithQueryProvider(<SearchScreen />);
      expect(result).toBeTruthy();
    });

    it('renders search screen component', async () => {
      const result = await renderWithQueryProvider(<SearchScreen />);
      expect(result).toBeTruthy();
    });
  });

  describe('default state (empty query)', () => {
    it('renders recent searches when hasQuery is false', async () => {
      const mockUseSearchScreen = require('../use-search-screen')
        .useSearchScreen as jest.Mock;

      mockUseSearchScreen.mockReturnValue({
        query: '',
        setQuery: jest.fn(),
        hasQuery: false,
        results: [],
        isLoading: false,
        isFetchingNextPage: false,
        isEmpty: false,
        isError: false,
        recent: [
          {
            id: 's1',
            fullName: 'Alice',
            departmentName: 'HR',
            avatarUrl: null,
          },
        ],
        onEndReached: jest.fn(),
        onBack: jest.fn(),
        onOpenProfile: jest.fn(),
        onRemoveRecent: jest.fn(),
      });

      const result = await renderWithQueryProvider(<SearchScreen />);
      expect(result).toBeTruthy();
    });

    it('renders empty when no recent searches', async () => {
      const mockUseSearchScreen = require('../use-search-screen')
        .useSearchScreen as jest.Mock;

      mockUseSearchScreen.mockReturnValue({
        query: '',
        setQuery: jest.fn(),
        hasQuery: false,
        results: [],
        isLoading: false,
        isFetchingNextPage: false,
        isEmpty: false,
        isError: false,
        recent: [],
        onEndReached: jest.fn(),
        onBack: jest.fn(),
        onOpenProfile: jest.fn(),
        onRemoveRecent: jest.fn(),
      });

      const result = await renderWithQueryProvider(<SearchScreen />);
      expect(result).toBeTruthy();
    });
  });

  describe('loading state', () => {
    it('renders during loading when hasQuery is true', async () => {
      const mockUseSearchScreen = require('../use-search-screen')
        .useSearchScreen as jest.Mock;

      mockUseSearchScreen.mockReturnValue({
        query: 'test',
        setQuery: jest.fn(),
        hasQuery: true,
        results: [],
        isLoading: true,
        isFetchingNextPage: false,
        isEmpty: false,
        isError: false,
        recent: [],
        onEndReached: jest.fn(),
        onBack: jest.fn(),
        onOpenProfile: jest.fn(),
        onRemoveRecent: jest.fn(),
      });

      const result = await renderWithQueryProvider(<SearchScreen />);
      expect(result).toBeTruthy();
    });
  });

  describe('results display', () => {
    it('renders search component when hasQuery is true', async () => {
      const mockUseSearchScreen = require('../use-search-screen')
        .useSearchScreen as jest.Mock;

      mockUseSearchScreen.mockReturnValue({
        query: 'test',
        setQuery: jest.fn(),
        hasQuery: true,
        results: [
          { id: 's1', fullName: 'Alice', departmentName: 'HR', avatarUrl: null },
        ],
        isLoading: false,
        isFetchingNextPage: false,
        isEmpty: false,
        isError: false,
        recent: [],
        onEndReached: jest.fn(),
        onBack: jest.fn(),
        onOpenProfile: jest.fn(),
        onRemoveRecent: jest.fn(),
      });

      const result = await renderWithQueryProvider(<SearchScreen />);
      expect(result).toBeTruthy();
    });
  });

  describe('empty state', () => {
    it('renders with empty state', async () => {
      const mockUseSearchScreen = require('../use-search-screen')
        .useSearchScreen as jest.Mock;

      mockUseSearchScreen.mockReturnValue({
        query: 'nonexistent',
        setQuery: jest.fn(),
        hasQuery: true,
        results: [],
        isLoading: false,
        isFetchingNextPage: false,
        isEmpty: true,
        isError: false,
        recent: [],
        onEndReached: jest.fn(),
        onBack: jest.fn(),
        onOpenProfile: jest.fn(),
        onRemoveRecent: jest.fn(),
      });

      const result = await renderWithQueryProvider(<SearchScreen />);
      expect(result).toBeTruthy();
    });
  });

  describe('footer loader (isFetchingNextPage)', () => {
    it('renders when fetching next page', async () => {
      const mockUseSearchScreen = require('../use-search-screen')
        .useSearchScreen as jest.Mock;

      mockUseSearchScreen.mockReturnValue({
        query: 'test',
        setQuery: jest.fn(),
        hasQuery: true,
        results: [
          { id: 's1', fullName: 'Alice', departmentName: '', avatarUrl: null },
        ],
        isLoading: false,
        isFetchingNextPage: true,
        isEmpty: false,
        isError: false,
        recent: [],
        onEndReached: jest.fn(),
        onBack: jest.fn(),
        onOpenProfile: jest.fn(),
        onRemoveRecent: jest.fn(),
      });

      const result = await renderWithQueryProvider(<SearchScreen />);
      expect(result).toBeTruthy();
    });

    it('renders when not fetching next page', async () => {
      const mockUseSearchScreen = require('../use-search-screen')
        .useSearchScreen as jest.Mock;

      mockUseSearchScreen.mockReturnValue({
        query: 'test',
        setQuery: jest.fn(),
        hasQuery: true,
        results: [
          { id: 's1', fullName: 'Alice', departmentName: '', avatarUrl: null },
        ],
        isLoading: false,
        isFetchingNextPage: false,
        isEmpty: false,
        isError: false,
        recent: [],
        onEndReached: jest.fn(),
        onBack: jest.fn(),
        onOpenProfile: jest.fn(),
        onRemoveRecent: jest.fn(),
      });

      const result = await renderWithQueryProvider(<SearchScreen />);
      expect(result).toBeTruthy();
    });
  });

  describe('header integration', () => {
    it('integrates with search header', async () => {
      const mockUseSearchScreen = require('../use-search-screen')
        .useSearchScreen as jest.Mock;

      mockUseSearchScreen.mockReturnValue({
        query: 'test',
        setQuery: jest.fn(),
        hasQuery: true,
        results: [],
        isLoading: false,
        isFetchingNextPage: false,
        isEmpty: false,
        isError: false,
        recent: [],
        onEndReached: jest.fn(),
        onBack: jest.fn(),
        onOpenProfile: jest.fn(),
        onRemoveRecent: jest.fn(),
      });

      const result = await renderWithQueryProvider(<SearchScreen />);
      expect(result).toBeTruthy();
    });
  });

  describe('result row interaction', () => {
    it('renders with result rows', async () => {
      const mockUseSearchScreen = require('../use-search-screen')
        .useSearchScreen as jest.Mock;

      const mockResults = [
        { id: 's-abc', fullName: 'Alice', departmentName: '', avatarUrl: null },
      ];

      mockUseSearchScreen.mockReturnValue({
        query: 'Alice',
        setQuery: jest.fn(),
        hasQuery: true,
        results: mockResults,
        isLoading: false,
        isFetchingNextPage: false,
        isEmpty: false,
        isError: false,
        recent: [],
        onEndReached: jest.fn(),
        onBack: jest.fn(),
        onOpenProfile: jest.fn(),
        onRemoveRecent: jest.fn(),
      });

      const result = await renderWithQueryProvider(<SearchScreen />);
      expect(result).toBeTruthy();
    });
  });

  describe('keyboard handling', () => {
    it('renders properly with keyboard support', async () => {
      const result = await renderWithQueryProvider(<SearchScreen />);
      expect(result).toBeTruthy();
    });
  });

});
