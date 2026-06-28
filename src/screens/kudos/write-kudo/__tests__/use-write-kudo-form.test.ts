/**
 * Tests for useWriteKudoForm hook.
 * Covers: form state initialization; prefill recipient from route params
 * (recipientId + recipientName when provided); useRoute mock returns
 * { params: undefined } when route params not set; default empty values.
 */
import { renderHook, act } from '@testing-library/react-native';
import { useWriteKudoForm } from '../use-write-kudo-form';

jest.mock('@react-navigation/native', () => ({
  useNavigation: jest.fn(),
  useRoute: jest.fn(),
}));

jest.mock('../../../../i18n/i18n-context', () => ({
  useTranslation: jest.fn(),
}));

jest.mock('../../../../data/use-create-kudo', () => ({
  useCreateKudo: jest.fn(),
}));

jest.mock('../../../../data/use-search-sunners', () => ({
  useSearchSunners: jest.fn(),
}));

jest.mock('../../../../data/use-kudos-filters-data', () => ({
  useKudosFiltersData: jest.fn(),
}));

jest.mock('../../../../features/kudos/toast', () => ({
  useToast: jest.fn(),
}));

jest.mock('react-native-image-picker', () => ({
  launchImageLibrary: jest.fn(),
}));

import { useRoute } from '@react-navigation/native';
import { useCreateKudo } from '../../../../data/use-create-kudo';
import { useSearchSunners } from '../../../../data/use-search-sunners';
import { useKudosFiltersData } from '../../../../data/use-kudos-filters-data';
import { useToast } from '../../../../features/kudos/toast';

const mockUseRoute = useRoute as jest.Mock;
const mockUseCreateKudo = useCreateKudo as jest.Mock;
const mockUseSearchSunners = useSearchSunners as jest.Mock;
const mockUseKudosFiltersData = useKudosFiltersData as jest.Mock;
const mockUseToast = useToast as jest.Mock;

describe('useWriteKudoForm', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockUseRoute.mockReturnValue({
      params: undefined,
    });

    mockUseCreateKudo.mockReturnValue({
      submitAsync: jest.fn(),
    });

    mockUseSearchSunners.mockReturnValue({
      results: [],
      isLoading: false,
    });

    mockUseKudosFiltersData.mockReturnValue({
      hashtags: [],
    });

    mockUseToast.mockReturnValue({
      showToast: jest.fn(),
    });
  });

  describe('initialization without prefill', () => {
    it('initializes with empty recipient when params undefined', async () => {
      mockUseRoute.mockReturnValue({
        params: undefined,
      });

      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.recipient).toBeNull();
    });

    it('initializes with empty title', async () => {
      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.title).toBe('');
    });

    it('initializes with empty message', async () => {
      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.message).toBe('');
    });

    it('initializes with empty hashtags array', async () => {
      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.hashtags).toEqual([]);
    });

    it('initializes with empty imageAssets array', async () => {
      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.imageAssets).toEqual([]);
    });

    it('initializes isAnonymous to false', async () => {
      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.isAnonymous).toBe(false);
    });

    it('initializes anonymousNickname to empty string', async () => {
      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.anonymousNickname).toBe('');
    });

    it('initializes isSubmitting to false', async () => {
      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.isSubmitting).toBe(false);
    });

    it('initializes errors to empty object', async () => {
      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.errors).toEqual({});
    });

    it('initializes recipientQuery to empty string', async () => {
      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.recipientQuery).toBe('');
    });

    it('initializes recipientDropdownOpen to false', async () => {
      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.recipientDropdownOpen).toBe(false);
    });

    it('initializes recipientModalVisible to false', async () => {
      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.recipientModalVisible).toBe(false);
    });

    it('initializes hashtagModalVisible to false', async () => {
      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.hashtagModalVisible).toBe(false);
    });

    it('initializes selection with start and end at 0', async () => {
      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.selection).toEqual({ start: 0, end: 0 });
    });
  });

  describe('prefill recipient from route params', () => {
    it('prefills recipient when recipientId and recipientName provided', async () => {
      mockUseRoute.mockReturnValue({
        params: {
          recipientId: 'sunner-123',
          recipientName: 'Alice Johnson',
        },
      });

      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.recipient).toEqual({
        id: 'sunner-123',
        name: 'Alice Johnson',
      });
    });

    it('prefills recipientQuery when recipientName provided', async () => {
      mockUseRoute.mockReturnValue({
        params: {
          recipientId: 'sunner-456',
          recipientName: 'Bob Smith',
        },
      });

      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.recipientQuery).toBe('Bob Smith');
    });

    it('does not prefill when only recipientId provided', async () => {
      mockUseRoute.mockReturnValue({
        params: {
          recipientId: 'sunner-789',
        },
      });

      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.recipient).toBeNull();
    });

    it('does not prefill when only recipientName provided', async () => {
      mockUseRoute.mockReturnValue({
        params: {
          recipientName: 'Carol Davis',
        },
      });

      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.recipient).toBeNull();
    });

    it('does not prefill when recipientId is empty string', async () => {
      mockUseRoute.mockReturnValue({
        params: {
          recipientId: '',
          recipientName: 'Dave',
        },
      });

      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.recipient).toBeNull();
    });

    it('does not prefill when recipientName is empty string', async () => {
      mockUseRoute.mockReturnValue({
        params: {
          recipientId: 'sunner-999',
          recipientName: '',
        },
      });

      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.recipient).toBeNull();
    });

    it('prefills both recipient and recipientQuery correctly', async () => {
      mockUseRoute.mockReturnValue({
        params: {
          recipientId: 'prof-1',
          recipientName: 'Professor X',
        },
      });

      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.recipient?.id).toBe('prof-1');
      expect(result.current.recipient?.name).toBe('Professor X');
      expect(result.current.recipientQuery).toBe('Professor X');
    });
  });

  describe('form actions', () => {
    it('provides setTitle action', async () => {
      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.setTitle).toBeDefined();
      expect(typeof result.current.setTitle).toBe('function');
    });

    it('provides setMessage action', async () => {
      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.setMessage).toBeDefined();
      expect(typeof result.current.setMessage).toBe('function');
    });

    it('provides setRecipientQuery action', async () => {
      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.setRecipientQuery).toBeDefined();
      expect(typeof result.current.setRecipientQuery).toBe('function');
    });

    it('provides openRecipientDropdown action', async () => {
      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.openRecipientDropdown).toBeDefined();
      expect(typeof result.current.openRecipientDropdown).toBe('function');
    });

    it('provides clearRecipient action', async () => {
      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.clearRecipient).toBeDefined();
      expect(typeof result.current.clearRecipient).toBe('function');
    });

    it('provides selectRecipient action', async () => {
      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.selectRecipient).toBeDefined();
      expect(typeof result.current.selectRecipient).toBe('function');
    });

    it('provides handleSubmit action', async () => {
      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.handleSubmit).toBeDefined();
      expect(typeof result.current.handleSubmit).toBe('function');
    });

    it('provides handleCancel action', async () => {
      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.handleCancel).toBeDefined();
      expect(typeof result.current.handleCancel).toBe('function');
    });

    it('provides toggleAnonymous action', async () => {
      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.toggleAnonymous).toBeDefined();
      expect(typeof result.current.toggleAnonymous).toBe('function');
    });

    it('provides handleFormat action', async () => {
      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.handleFormat).toBeDefined();
      expect(typeof result.current.handleFormat).toBe('function');
    });

    it('provides handleAddImage action', async () => {
      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.handleAddImage).toBeDefined();
      expect(typeof result.current.handleAddImage).toBe('function');
    });

    it('provides handleRemoveImage action', async () => {
      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.handleRemoveImage).toBeDefined();
      expect(typeof result.current.handleRemoveImage).toBe('function');
    });

    it('provides toggleHashtag action', async () => {
      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.toggleHashtag).toBeDefined();
      expect(typeof result.current.toggleHashtag).toBe('function');
    });

    it('provides openHashtagModal action', async () => {
      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.openHashtagModal).toBeDefined();
      expect(typeof result.current.openHashtagModal).toBe('function');
    });

    it('provides closeHashtagModal action', async () => {
      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.closeHashtagModal).toBeDefined();
      expect(typeof result.current.closeHashtagModal).toBe('function');
    });

    it('provides setSelection action', async () => {
      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.setSelection).toBeDefined();
      expect(typeof result.current.setSelection).toBe('function');
    });

    it('provides setAnonymousNickname action', async () => {
      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.setAnonymousNickname).toBeDefined();
      expect(typeof result.current.setAnonymousNickname).toBe('function');
    });
  });

  describe('recipient modal backward compat', () => {
    it('provides openRecipientModal deprecated action', async () => {
      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.openRecipientModal).toBeDefined();
    });

    it('provides closeRecipientModal deprecated action', async () => {
      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.closeRecipientModal).toBeDefined();
    });
  });

  describe('derived data', () => {
    it('provides recipientResults array', async () => {
      mockUseSearchSunners.mockReturnValue({
        results: [
          {
            id: 's1',
            full_name: 'Alice',
            role_code: 'SWE',
            avatar_url: null,
          },
        ],
        isLoading: false,
      });

      const { result } = await renderHook(() => useWriteKudoForm());

      expect(Array.isArray(result.current.recipientResults)).toBe(true);
    });

    it('provides recipientLoading flag', async () => {
      const { result } = await renderHook(() => useWriteKudoForm());

      expect(typeof result.current.recipientLoading).toBe('boolean');
    });

    it('provides hashtagOptions array', async () => {
      const { result } = await renderHook(() => useWriteKudoForm());

      expect(Array.isArray(result.current.hashtagOptions)).toBe(true);
    });
  });

  describe('title update', () => {
    it('updates title when setTitle called', async () => {
      const { result } = await renderHook(() => useWriteKudoForm());

      await act(async () => {
        result.current.setTitle('My Title');
      });

      expect(result.current.title).toBe('My Title');
    });
  });

  describe('message update', () => {
    it('updates message when setMessage called', async () => {
      const { result } = await renderHook(() => useWriteKudoForm());

      await act(async () => {
        result.current.setMessage('My message');
      });

      expect(result.current.message).toBe('My message');
    });
  });

  describe('anonymous toggle', () => {
    it('toggles isAnonymous when toggleAnonymous called', async () => {
      const { result } = await renderHook(() => useWriteKudoForm());

      expect(result.current.isAnonymous).toBe(false);

      await act(async () => {
        result.current.toggleAnonymous();
      });

      expect(result.current.isAnonymous).toBe(true);

      await act(async () => {
        result.current.toggleAnonymous();
      });

      expect(result.current.isAnonymous).toBe(false);
    });
  });
});
