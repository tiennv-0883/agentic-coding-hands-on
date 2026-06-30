import {
  useMutation,
  useQueryClient,
  type InfiniteData,
} from '@tanstack/react-query';
import { toggleHeart } from './kudos-queries-feed';
import { queryKeys } from './query-keys';
import type { KudosView, ToggleHeartResult } from './kudos-types';

type KudosInfinite = InfiniteData<KudosView[]>;

/** Apply a per-page transform across every page of an infinite kudos cache. */
function mapInfinite(
  data: KudosInfinite,
  fn: (page: KudosView[]) => KudosView[],
): KudosInfinite {
  return { ...data, pages: data.pages.map(fn) };
}

// ─── optimistic update helpers ────────────────────────────────────────────────

/** Patch a single KudosView in a list with the RPC result. */
function applyHeartResult(
  list: KudosView[],
  kudoId: string,
  result: ToggleHeartResult,
): KudosView[] {
  return list.map(k =>
    k.kudoId === kudoId
      ? { ...k, liked: result.liked, heartCount: result.heart_count }
      : k,
  );
}

/** Optimistically toggle liked/heartCount before the RPC resolves. */
function applyOptimistic(list: KudosView[], kudoId: string): KudosView[] {
  return list.map(k => {
    if (k.kudoId !== kudoId) return k;
    const liked = !k.liked;
    return {
      ...k,
      liked,
      heartCount: liked ? k.heartCount + 1 : Math.max(0, k.heartCount - 1),
    };
  });
}

// ─── single-object (kudoDetail) variants ──────────────────────────────────────

/** Optimistically flip a single cached KudosView (View-kudo detail cache). */
function applyOptimisticOne(
  kudo: KudosView | null | undefined,
  kudoId: string,
): KudosView | null {
  if (!kudo || kudo.kudoId !== kudoId) return kudo ?? null;
  const liked = !kudo.liked;
  return {
    ...kudo,
    liked,
    heartCount: liked ? kudo.heartCount + 1 : Math.max(0, kudo.heartCount - 1),
  };
}

/** Patch a single cached KudosView with the authoritative RPC result. */
function applyResultOne(
  kudo: KudosView | null | undefined,
  kudoId: string,
  result: ToggleHeartResult,
): KudosView | null {
  if (!kudo || kudo.kudoId !== kudoId) return kudo ?? null;
  return { ...kudo, liked: result.liked, heartCount: result.heart_count };
}

// ─── hook ──────────────────────────────────────────────────────────────────────

export interface UseToggleHeartResult {
  toggle: (kudoId: string) => void;
  isPending: boolean;
}

/**
 * Mutation hook for toggling a heart on a kudo.
 *
 * Optimistic update strategy:
 *  1. onMutate  — patch all cached highlight + all-kudos lists immediately.
 *  2. onSuccess — replace with authoritative RPC result (liked + heart_count).
 *  3. onError   — roll back to snapshot captured in onMutate.
 *
 * The RPC enforces the sender-cannot-like guard server-side; likeDisabled on
 * KudosCard prevents the call reaching here for own kudos.
 */
export function useToggleHeart(): UseToggleHeartResult {
  const queryClient = useQueryClient();

  const mutation = useMutation<
    ToggleHeartResult,
    Error,
    string,
    {
      snapshots: Map<string, KudosView[]>;
      detailSnapshots: Map<string, KudosView | null>;
      infiniteSnapshots: Map<string, KudosInfinite>;
    }
  >({
    mutationFn: (kudoId: string) => toggleHeart(kudoId),

    onMutate: async (kudoId: string) => {
      // Cancel any in-flight refetches so they don't overwrite our optimistic data.
      await queryClient.cancelQueries({ queryKey: ['highlightKudos'] });
      await queryClient.cancelQueries({ queryKey: ['allKudos'] });
      await queryClient.cancelQueries({ queryKey: ['kudoDetail'] });
      await queryClient.cancelQueries({ queryKey: ['allKudosInfinite'] });

      const snapshots = new Map<string, KudosView[]>();
      const detailSnapshots = new Map<string, KudosView | null>();
      const infiniteSnapshots = new Map<string, KudosInfinite>();

      // Snapshot + patch every cached highlight/allKudos variant.
      queryClient.getQueriesData<KudosView[]>({ queryKey: ['highlightKudos'] }).forEach(
        ([key, data]) => {
          if (!data) return;
          snapshots.set(JSON.stringify(key), data);
          queryClient.setQueryData<KudosView[]>(key, applyOptimistic(data, kudoId));
        },
      );

      queryClient.getQueriesData<KudosView[]>({ queryKey: ['allKudos'] }).forEach(
        ([key, data]) => {
          if (!data) return;
          snapshots.set(JSON.stringify(key), data);
          queryClient.setQueryData<KudosView[]>(key, applyOptimistic(data, kudoId));
        },
      );

      // Single-object View-kudo detail caches.
      queryClient
        .getQueriesData<KudosView | null>({ queryKey: ['kudoDetail'] })
        .forEach(([key, data]) => {
          detailSnapshots.set(JSON.stringify(key), data ?? null);
          queryClient.setQueryData<KudosView | null>(
            key,
            applyOptimisticOne(data, kudoId),
          );
        });

      // Infinite all-kudos feed caches (paged).
      queryClient
        .getQueriesData<KudosInfinite>({ queryKey: ['allKudosInfinite'] })
        .forEach(([key, data]) => {
          if (!data) return;
          infiniteSnapshots.set(JSON.stringify(key), data);
          queryClient.setQueryData<KudosInfinite>(
            key,
            mapInfinite(data, page => applyOptimistic(page, kudoId)),
          );
        });

      return { snapshots, detailSnapshots, infiniteSnapshots };
    },

    onSuccess: (result, kudoId) => {
      // Replace optimistic values with the authoritative RPC result.
      queryClient.getQueriesData<KudosView[]>({ queryKey: ['highlightKudos'] }).forEach(
        ([key, data]) => {
          if (!data) return;
          queryClient.setQueryData<KudosView[]>(key, applyHeartResult(data, kudoId, result));
        },
      );

      queryClient.getQueriesData<KudosView[]>({ queryKey: ['allKudos'] }).forEach(
        ([key, data]) => {
          if (!data) return;
          queryClient.setQueryData<KudosView[]>(key, applyHeartResult(data, kudoId, result));
        },
      );

      queryClient
        .getQueriesData<KudosView | null>({ queryKey: ['kudoDetail'] })
        .forEach(([key, data]) => {
          queryClient.setQueryData<KudosView | null>(
            key,
            applyResultOne(data, kudoId, result),
          );
        });

      queryClient
        .getQueriesData<KudosInfinite>({ queryKey: ['allKudosInfinite'] })
        .forEach(([key, data]) => {
          if (!data) return;
          queryClient.setQueryData<KudosInfinite>(
            key,
            mapInfinite(data, page => applyHeartResult(page, kudoId, result)),
          );
        });
    },

    onError: (_err, _kudoId, context) => {
      // Roll back all patched caches to the pre-mutation snapshot.
      if (!context) return;
      context.snapshots.forEach((data, keyStr) => {
        queryClient.setQueryData(JSON.parse(keyStr), data);
      });
      context.detailSnapshots.forEach((data, keyStr) => {
        queryClient.setQueryData(JSON.parse(keyStr), data);
      });
      context.infiniteSnapshots.forEach((data, keyStr) => {
        queryClient.setQueryData(JSON.parse(keyStr), data);
      });
    },
  });

  return {
    toggle: (kudoId: string) => mutation.mutate(kudoId),
    isPending: mutation.isPending,
  };
}
