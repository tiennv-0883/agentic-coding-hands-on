import type { FeatureFlagKey } from './types';

/**
 * Stable react-query key factory.
 * Using const arrays keeps keys serialisable and easy to invalidate selectively.
 */
export const queryKeys = {
  awards: () => ['awards'] as const,
  featureFlag: (key: FeatureFlagKey) => ['featureFlag', key] as const,
  unreadCount: () => ['unreadCount'] as const,
} as const;
