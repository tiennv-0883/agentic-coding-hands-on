import { act, renderHook } from '@testing-library/react-native';
import { useKudosFilters } from '../use-kudos-filters';

// TC_IOS_KUDOS_FUN_004/005/016/030/031/033 — shared filter state.
// NOTE: this project's RNTL renderHook is async — await it; wrap updates in await act.

describe('useKudosFilters', () => {
  it('starts empty', async () => {
    const { result } = await renderHook(() => useKudosFilters());
    expect(result.current.filter).toEqual({});
    expect(result.current.hashtagId).toBeUndefined();
    expect(result.current.departmentId).toBeUndefined();
  });

  it('AND-combines hashtag + department in the filter object', async () => {
    const { result } = await renderHook(() => useKudosFilters());
    await act(async () => result.current.setHashtag('h1'));
    await act(async () => result.current.setDepartment('d1'));
    expect(result.current.filter).toEqual({ hashtagId: 'h1', departmentId: 'd1' });
  });

  it('setHashtagByTag strips "#" and resolves the id', async () => {
    const { result } = await renderHook(() => useKudosFilters());
    await act(async () => result.current.setHashtagByTag('#teamwork', { teamwork: 'h-tw' }));
    expect(result.current.hashtagId).toBe('h-tw');
    expect(result.current.filter.hashtagId).toBe('h-tw');
  });

  it('setHashtagByTag leaves filter unchanged when tag is unknown', async () => {
    const { result } = await renderHook(() => useKudosFilters());
    await act(async () => result.current.setHashtag('h1'));
    await act(async () => result.current.setHashtagByTag('#missing', { teamwork: 'h-tw' }));
    expect(result.current.hashtagId).toBe('h1');
  });

  it('clear resets both filters', async () => {
    const { result } = await renderHook(() => useKudosFilters());
    await act(async () => result.current.setHashtag('h1'));
    await act(async () => result.current.setDepartment('d1'));
    await act(async () => result.current.clear());
    expect(result.current.filter).toEqual({});
  });

  it('increments pageResetSignal on every filter change (resets carousel/page)', async () => {
    const { result } = await renderHook(() => useKudosFilters());
    const start = result.current.pageResetSignal;
    await act(async () => result.current.setHashtag('h1'));
    await act(async () => result.current.setDepartment('d1'));
    await act(async () => result.current.clear());
    expect(result.current.pageResetSignal).toBe(start + 3);
  });
});
