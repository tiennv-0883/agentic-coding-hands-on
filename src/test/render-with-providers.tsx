/**
 * Test helper: wraps render with QueryClientProvider + minimal providers.
 * Each test gets a fresh QueryClient with retry:false for deterministic errors.
 */
import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render as rtlRender } from '@testing-library/react-native';

export function createTestQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false, // Fail immediately on error (deterministic for tests)
        gcTime: 0, // Immediately discard unused data (no background cleanup)
      },
    },
  });
}

interface RenderWithProvidersOptions {
  queryClient?: QueryClient;
}

export function renderWithProviders(
  ui: React.ReactElement,
  { queryClient = createTestQueryClient() }: RenderWithProvidersOptions = {},
) {
  function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    );
  }

  return {
    ...rtlRender(ui, { wrapper: Wrapper }),
    queryClient,
  };
}
