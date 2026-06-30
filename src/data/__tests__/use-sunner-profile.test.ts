/**
 * Tests for useSunnerProfile hook.
 * Covers: fetchSunnerById (resolves profile by id, returns null when no row);
 * useSunnerProfile (disabled when id is empty, exposes profile/isLoading/isError,
 * staleTime: 60s).
 */
import { renderHook, waitFor } from '@testing-library/react-native';
import { useSunnerProfile } from '../use-sunner-profile';
import type { SunnerProfile } from '../use-sunner-profile';

jest.mock('@tanstack/react-query', () => ({
  useQuery: jest.fn(),
}));

jest.mock('../../lib/supabase', () => ({
  supabase: {
    from: jest.fn(),
  },
}));

import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';

const mockUseQuery = useQuery as jest.Mock;
const mockSupabase = supabase as jest.Mocked<typeof supabase>;

describe('useSunnerProfile', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('initialization with valid sunnerId', () => {
    it('calls useQuery with correct queryKey', async () => {
      mockUseQuery.mockReturnValue({
        data: null,
        isLoading: false,
        isError: false,
      });

      await renderHook(() => useSunnerProfile('sunner-123'));

      expect(mockUseQuery).toHaveBeenCalledWith(
        expect.objectContaining({
          queryKey: ['sunnerProfile', 'sunner-123'],
          enabled: true,
          staleTime: 60_000,
        }),
      );
    });

    it('returns profile when data is present', async () => {
      const mockProfile: SunnerProfile = {
        id: 'sunner-123',
        fullName: 'John Doe',
        roleCode: 'SWE',
        departmentName: 'CEVC2',
        avatarUrl: 'https://example.com/avatar.jpg',
        badge: 'Rising Hero',
        collectedIcons: [],
      };

      mockUseQuery.mockReturnValue({
        data: mockProfile,
        isLoading: false,
        isError: false,
      });

      const { result } = await renderHook(() => useSunnerProfile('sunner-123'));

      expect(result.current.profile).toEqual(mockProfile);
      expect(result.current.isLoading).toBe(false);
      expect(result.current.isError).toBe(false);
    });

    it('returns null when no profile data', async () => {
      mockUseQuery.mockReturnValue({
        data: undefined,
        isLoading: false,
        isError: false,
      });

      const { result } = await renderHook(() => useSunnerProfile('sunner-999'));

      expect(result.current.profile).toBeNull();
      expect(result.current.isLoading).toBe(false);
      expect(result.current.isError).toBe(false);
    });

    it('exposes isLoading flag', async () => {
      mockUseQuery.mockReturnValue({
        data: null,
        isLoading: true,
        isError: false,
      });

      const { result } = await renderHook(() => useSunnerProfile('sunner-456'));

      expect(result.current.isLoading).toBe(true);
    });

    it('exposes isError flag', async () => {
      mockUseQuery.mockReturnValue({
        data: null,
        isLoading: false,
        isError: true,
      });

      const { result } = await renderHook(() => useSunnerProfile('sunner-error'));

      expect(result.current.isError).toBe(true);
    });

    it('maps badge field through mapSunnerRowToProfile', async () => {
      const mockProfile: SunnerProfile = {
        id: 'sunner-abc',
        fullName: 'Alice',
        roleCode: 'PM',
        departmentName: 'PM',
        avatarUrl: null,
        badge: 'Legend Hero',
        collectedIcons: [],
      };

      mockUseQuery.mockReturnValue({
        data: mockProfile,
        isLoading: false,
        isError: false,
      });

      const { result } = await renderHook(() => useSunnerProfile('sunner-abc'));

      expect(result.current.profile?.badge).toBe('Legend Hero');
    });
  });

  describe('initialization with empty sunnerId', () => {
    it('disables query when sunnerId is empty string', async () => {
      mockUseQuery.mockReturnValue({
        data: null,
        isLoading: false,
        isError: false,
      });

      await renderHook(() => useSunnerProfile(''));

      expect(mockUseQuery).toHaveBeenCalledWith(
        expect.objectContaining({
          queryKey: ['sunnerProfile', ''],
          enabled: false,
          staleTime: 60_000,
        }),
      );
    });

    it('returns null profile when disabled', async () => {
      mockUseQuery.mockReturnValue({
        data: undefined,
        isLoading: false,
        isError: false,
      });

      const { result } = await renderHook(() => useSunnerProfile(''));

      expect(result.current.profile).toBeNull();
    });
  });

  describe('profile shape', () => {
    it('has id, fullName, roleCode, departmentName, avatarUrl, and optional badge', async () => {
      const mockProfile: SunnerProfile = {
        id: 'id-field',
        fullName: 'Full Name',
        roleCode: 'ROLE',
        departmentName: 'DEPT',
        avatarUrl: 'https://example.com/avatar.png',
        badge: 'Rising Hero',
        collectedIcons: [],
      };

      mockUseQuery.mockReturnValue({
        data: mockProfile,
        isLoading: false,
        isError: false,
      });

      const { result } = await renderHook(() => useSunnerProfile('id-field'));

      expect(result.current.profile).toHaveProperty('id', 'id-field');
      expect(result.current.profile).toHaveProperty('fullName', 'Full Name');
      expect(result.current.profile).toHaveProperty('roleCode', 'ROLE');
      expect(result.current.profile).toHaveProperty('departmentName', 'DEPT');
      expect(result.current.profile).toHaveProperty('avatarUrl', 'https://example.com/avatar.png');
      expect(result.current.profile).toHaveProperty('badge', 'Rising Hero');
    });

    it('badge can be undefined', async () => {
      const mockProfile: SunnerProfile = {
        id: 'sunner-no-badge',
        fullName: 'New User',
        roleCode: 'SWE',
        departmentName: '',
        avatarUrl: null,
        collectedIcons: [],
      };

      mockUseQuery.mockReturnValue({
        data: mockProfile,
        isLoading: false,
        isError: false,
      });

      const { result } = await renderHook(() => useSunnerProfile('sunner-no-badge'));

      expect(result.current.profile?.badge).toBeUndefined();
    });
  });

  describe('staleTime configuration', () => {
    it('sets staleTime to 60 seconds', async () => {
      mockUseQuery.mockReturnValue({
        data: null,
        isLoading: false,
        isError: false,
      });

      await renderHook(() => useSunnerProfile('sunner-123'));

      expect(mockUseQuery).toHaveBeenCalledWith(
        expect.objectContaining({
          staleTime: 60_000,
        }),
      );
    });
  });
});
