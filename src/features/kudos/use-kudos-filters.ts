/**
 * Shared filter state for the Sun*Kudos screen.
 * Drives both the highlight carousel and all-kudos feed (TC_FUN_030/033/016/031).
 *
 * Filter object is AND-combined: hashtagId + departmentId are passed together to
 * fetchHighlightKudos / fetchAllKudos via the KudosFilter type.
 *
 * pageResetSignal increments on every filter change so consumers (carousel,
 * paginated list) can reset their page/index to 0 via a useEffect dependency.
 */
import { useCallback, useState } from 'react';
import type { KudosFilter } from '../../data/kudos-types';

export interface KudosFiltersState {
  hashtagId: string | undefined;
  departmentId: string | undefined;
  /** Increments on every filter change — consume as a useEffect dep to reset page/carousel index. */
  pageResetSignal: number;
  /** KudosFilter object ready to pass to useHighlightKudos / useAllKudos. */
  filter: KudosFilter;
  setHashtag: (id: string | undefined) => void;
  setDepartment: (id: string | undefined) => void;
  /**
   * Map a tapped "#tag" label to an id and select it.
   * Pass `hashtagMap` (tag → id) built from the hashtags list returned by
   * useKudosFiltersData. If the tag is not found the filter is unchanged.
   */
  setHashtagByTag: (tag: string, hashtagMap: Record<string, string>) => void;
  /** Clear both filters and emit a page-reset signal. */
  clear: () => void;
}

export function useKudosFilters(): KudosFiltersState {
  const [hashtagId, setHashtagIdState] = useState<string | undefined>(undefined);
  const [departmentId, setDepartmentIdState] = useState<string | undefined>(undefined);
  const [pageResetSignal, setPageResetSignal] = useState(0);

  const bumpReset = useCallback(() => {
    setPageResetSignal(n => n + 1);
  }, []);

  const setHashtag = useCallback(
    (id: string | undefined) => {
      setHashtagIdState(id);
      bumpReset();
    },
    [bumpReset],
  );

  const setDepartment = useCallback(
    (id: string | undefined) => {
      setDepartmentIdState(id);
      bumpReset();
    },
    [bumpReset],
  );

  const setHashtagByTag = useCallback(
    (tag: string, hashtagMap: Record<string, string>) => {
      // Strip leading "#" if the caller passes the raw tapped label.
      const normalized = tag.startsWith('#') ? tag.slice(1) : tag;
      const id = hashtagMap[normalized];
      if (id !== undefined) {
        setHashtagIdState(id);
        bumpReset();
      }
    },
    [bumpReset],
  );

  const clear = useCallback(() => {
    setHashtagIdState(undefined);
    setDepartmentIdState(undefined);
    bumpReset();
  }, [bumpReset]);

  // Build the KudosFilter object (AND-combined: omit undefined fields).
  const filter: KudosFilter = {};
  if (hashtagId !== undefined) {
    filter.hashtagId = hashtagId;
  }
  if (departmentId !== undefined) {
    filter.departmentId = departmentId;
  }

  return {
    hashtagId,
    departmentId,
    pageResetSignal,
    filter,
    setHashtag,
    setDepartment,
    setHashtagByTag,
    clear,
  };
}
