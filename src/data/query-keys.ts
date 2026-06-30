import type { FeatureFlagKey } from './types';
import type { KudosFilter } from './kudos-types';

/**
 * Stable react-query key factory.
 * Using const arrays keeps keys serialisable and easy to invalidate selectively.
 */
export const queryKeys = {
  awards: () => ['awards'] as const,
  featureFlag: (key: FeatureFlagKey) => ['featureFlag', key] as const,
  unreadCount: () => ['unreadCount'] as const,

  // ── kudos ──────────────────────────────────────────────────────────────────
  /** Top-5 highlight carousel; filter params included for cache correctness. */
  highlightKudos: (filter?: KudosFilter) => ['highlightKudos', filter ?? {}] as const,
  /** Paginated all-kudos feed; filter + page included. */
  allKudos: (filter?: KudosFilter, page?: number) =>
    ['allKudos', filter ?? {}, page ?? 0] as const,
  hashtags: () => ['hashtags'] as const,
  departments: () => ['departments'] as const,
  personalStats: () => ['personalStats'] as const,
  giftRecipients: () => ['giftRecipients'] as const,
  spotlight: () => ['spotlight'] as const,
  appConfig: () => ['appConfig'] as const,
  /** Paginated sunner search (Search screen); trimmed query included. */
  sunnerSearchPaged: (query: string) => ['sunnerSearchPaged', query] as const,
  /** Current user's recent sunner searches (Search screen default state). */
  recentSearches: () => ['recentSearches'] as const,
  /** Current authenticated sunner profile (Profile screen header). */
  currentSunner: () => ['currentSunner'] as const,
  /** Current user's received/sent kudos (Profile screen list). */
  myKudos: (mode: string) => ['myKudos', mode] as const,
  /** Another sunner's profile (Other Profile screen header). */
  sunnerProfile: (sunnerId: string) => ['sunnerProfile', sunnerId] as const,
  /** Another sunner's received/sent kudos (Other Profile screen list). */
  sunnerKudos: (sunnerId: string, mode: string) =>
    ['sunnerKudos', sunnerId, mode] as const,
  /** Exact count of another sunner's received/sent kudos (matches the list). */
  sunnerKudosCount: (sunnerId: string, mode: string) =>
    ['sunnerKudosCount', sunnerId, mode] as const,
  /** Current user's notification list (Notifications screen). */
  notifications: () => ['notifications'] as const,
  /** A single kudo by id (View-kudo detail screen). */
  kudoDetail: (kudoId: string) => ['kudoDetail', kudoId] as const,
  /** Infinite all-kudos feed (full-screen All Kudos). */
  allKudosInfinite: (filter?: KudosFilter) =>
    ['allKudosInfinite', filter ?? {}] as const,
} as const;
