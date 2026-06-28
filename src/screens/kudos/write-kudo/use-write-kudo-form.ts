/**
 * Form state + submit logic for the Write Kudo screen.
 * Extracted to keep write-kudo-screen.tsx under 200 lines.
 */
import { useCallback, useEffect, useState } from 'react';
import { Alert, Platform } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { launchImageLibrary } from 'react-native-image-picker';
import { useCreateKudo } from '../../../data/use-create-kudo';
import { useSearchSunners } from '../../../data/use-search-sunners';
import { useKudosFiltersData } from '../../../data/use-kudos-filters-data';
import { uploadKudoImages } from '../../../features/kudos/upload-kudo-images';
import type { ImageAsset } from '../../../features/kudos/upload-kudo-images';
import { validateWriteKudo } from '../../../features/kudos/write-kudo-validation';
import { SelfKudoError } from '../../../features/kudos/create-kudo';
import { getCurrentSunnerId } from '../../../data/kudos-helpers';
import { useToast } from '../../../features/kudos/toast';
import {
  applyBold,
  applyItalic,
  applyStrike,
  applyQuote,
  applyNumberedList,
  applyLink,
} from '../../../features/kudos/markdown-format';
import type { FormatType } from './components/rich-text-editor';
import type { HashtagItem } from './components/hashtag-field';
import type { HashtagOption } from './components/hashtag-picker-modal';
import type { RecipientOption } from './components/recipient-search-modal';
import type { AppStackNavigationProp } from '../../../navigation/types';

// ─── Types ────────────────────────────────────────────────────────────────────

interface Recipient {
  id: string;
  name: string;
}

export interface WriteKudoFormState {
  recipient: Recipient | null;
  title: string;
  message: string;
  selection: { start: number; end: number };
  hashtags: HashtagItem[];
  imageAssets: ImageAsset[];
  isAnonymous: boolean;
  anonymousNickname: string;
  isSubmitting: boolean;
  errors: Record<string, string>;
  recipientQuery: string;
  /** True when dropdown should be visible (open + query non-empty). */
  recipientDropdownOpen: boolean;
  /** @deprecated kept for backward compat — always false; use recipientDropdownOpen */
  recipientModalVisible: boolean;
  hashtagModalVisible: boolean;
}

export interface WriteKudoFormActions {
  setTitle: (t: string) => void;
  setMessage: (t: string) => void;
  setSelection: (s: { start: number; end: number }) => void;
  setRecipientQuery: (q: string) => void;
  /** Called when the combobox field receives focus — opens the dropdown. */
  openRecipientDropdown: () => void;
  /** Called when user clears the field — resets query, recipient, closes dropdown. */
  clearRecipient: () => void;
  selectRecipient: (id: string) => void;
  /** @deprecated use openRecipientDropdown */
  openRecipientModal: () => void;
  /** @deprecated no-op; dropdown closes via selectRecipient / clearRecipient */
  closeRecipientModal: () => void;
  openHashtagModal: () => void;
  closeHashtagModal: () => void;
  toggleHashtag: (id: string) => void;
  handleAddImage: () => void;
  handleRemoveImage: (index: number) => void;
  toggleAnonymous: () => void;
  setAnonymousNickname: (t: string) => void;
  handleFormat: (type: FormatType) => void;
  handleSubmit: () => void;
  handleCancel: () => void;
  // Derived data for dropdown
  recipientResults: RecipientOption[];
  recipientLoading: boolean;
  hashtagOptions: HashtagOption[];
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useWriteKudoForm(): WriteKudoFormState & WriteKudoFormActions {
  const navigation = useNavigation<AppStackNavigationProp<'WriteKudo'>>();
  const route = useRoute();
  const prefill = route.params as
    | { recipientId?: string; recipientName?: string }
    | undefined;
  const { showToast } = useToast();
  const { submitAsync } = useCreateKudo();
  const { hashtags } = useKudosFiltersData();

  // ── Form state ──────────────────────────────────────────────────────────────
  // Recipient may be prefilled when opened from a sunner's profile ("send kudo to X").
  const [recipient, setRecipient] = useState<Recipient | null>(
    prefill?.recipientId && prefill?.recipientName
      ? { id: prefill.recipientId, name: prefill.recipientName }
      : null,
  );
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [selection, setSelection] = useState<{ start: number; end: number }>({ start: 0, end: 0 });
  const [selectedHashtags, setSelectedHashtags] = useState<HashtagItem[]>([]);
  const [imageAssets, setImageAssets] = useState<ImageAsset[]>([]);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [anonymousNickname, setAnonymousNickname] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // ── Combobox / dropdown state ────────────────────────────────────────────────
  const [recipientQuery, setRecipientQueryRaw] = useState(
    prefill?.recipientName ?? '',
  );
  const [dropdownFocused, setDropdownFocused] = useState(false);
  const [hashtagModalVisible, setHashtagModalVisible] = useState(false);

  // Dropdown is visible when focused AND query is non-empty
  const recipientDropdownOpen = dropdownFocused && recipientQuery.trim().length > 0;

  // ── Debounced recipient query (300 ms) ──────────────────────────────────────
  const [debouncedQuery, setDebouncedQuery] = useState('');
  useEffect(() => {
    const id = setTimeout(() => setDebouncedQuery(recipientQuery), 300);
    return () => clearTimeout(id);
  }, [recipientQuery]);

  // ── Recipient search ────────────────────────────────────────────────────────
  const { results: rawResults, isLoading: recipientLoading } = useSearchSunners(debouncedQuery);

  const recipientResults: RecipientOption[] = rawResults.map(r => ({
    id: r.id,
    name: r.full_name,
    roleCode: r.role_code ?? '',
    avatarUrl: r.avatar_url ?? undefined,
  }));

  // ── Hashtag options ─────────────────────────────────────────────────────────
  const hashtagOptions: HashtagOption[] = hashtags.map(h => ({ id: h.id, tag: h.tag }));

  // ── Combobox handlers ───────────────────────────────────────────────────────

  /** onChangeText: update query display, open dropdown, invalidate prior selection. */
  const setRecipientQuery = useCallback((q: string) => {
    setRecipientQueryRaw(q);
    // Typing invalidates any previously confirmed selection
    setRecipient(null);
    setDropdownFocused(true);
  }, []);

  /** onFocus: open dropdown so results appear as soon as user taps. */
  const openRecipientDropdown = useCallback(() => {
    setDropdownFocused(true);
  }, []);

  /** onClear: wipe query + recipient + close dropdown. */
  const clearRecipient = useCallback(() => {
    setRecipientQueryRaw('');
    setRecipient(null);
    setDropdownFocused(false);
  }, []);

  /** onSelect: fill field with chosen name, lock in recipient, close dropdown. */
  const selectRecipient = useCallback((id: string) => {
    const found = rawResults.find(r => r.id === id);
    if (found) {
      setRecipient({ id: found.id, name: found.full_name });
      setRecipientQueryRaw(found.full_name);
      setErrors(prev => {
        const next = { ...prev };
        delete next.recipient;
        return next;
      });
    }
    setDropdownFocused(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rawResults]);

  // ── Legacy modal stubs (no-op / backward compat) ────────────────────────────
  const openRecipientModal = useCallback(() => setDropdownFocused(true), []);
  const closeRecipientModal = useCallback(() => setDropdownFocused(false), []);

  // ── Hashtag modal handlers ──────────────────────────────────────────────────
  const openHashtagModal = useCallback(() => setHashtagModalVisible(true), []);
  const closeHashtagModal = useCallback(() => setHashtagModalVisible(false), []);

  const toggleHashtag = useCallback((id: string) => {
    setSelectedHashtags(prev => {
      const exists = prev.find(h => h.id === id);
      if (exists) {
        return prev.filter(h => h.id !== id);
      }
      if (prev.length >= 5) return prev;
      const option = hashtags.find(h => h.id === id);
      if (!option) return prev;
      return [...prev, { id: option.id, tag: option.tag }];
    });
    setErrors(prev => {
      const next = { ...prev };
      delete next.hashtags;
      return next;
    });
  }, [hashtags]);

  // ── Image handlers ──────────────────────────────────────────────────────────
  const handleAddImage = useCallback(() => {
    const remaining = 5 - imageAssets.length;
    if (remaining <= 0) return;

    launchImageLibrary(
      { mediaType: 'photo', selectionLimit: remaining },
      response => {
        if (response.didCancel || response.errorCode) return;
        const assets = (response.assets ?? [])
          .filter(a => Boolean(a.uri))
          .map(a => ({ uri: a.uri!, type: a.type ?? 'image/jpeg' }));
        setImageAssets(prev => [...prev, ...assets].slice(0, 5));
      },
    );
  }, [imageAssets.length]);

  const handleRemoveImage = useCallback((index: number) => {
    setImageAssets(prev => prev.filter((_, i) => i !== index));
  }, []);

  // ── Format handler ──────────────────────────────────────────────────────────
  const handleFormat = useCallback((type: FormatType) => {
    const state = {
      text: message,
      selectionStart: selection.start,
      selectionEnd: selection.end,
    };

    let result;

    if (type === 'link') {
      if (Platform.OS === 'ios') {
        Alert.prompt('Insert Link', 'Enter URL:', url => {
          if (!url) return;
          const r = applyLink(state, url);
          setMessage(r.text);
          setSelection(r.selection);
        });
        return;
      }
      result = applyLink(state, 'https://');
    } else if (type === 'bold') {
      result = applyBold(state);
    } else if (type === 'italic') {
      result = applyItalic(state);
    } else if (type === 'strike') {
      result = applyStrike(state);
    } else if (type === 'quote') {
      result = applyQuote(state);
    } else if (type === 'list') {
      result = applyNumberedList(state);
    } else {
      return;
    }

    setMessage(result.text);
    setSelection(result.selection);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [message, selection]);

  // ── Submit ──────────────────────────────────────────────────────────────────
  const handleSubmit = useCallback(async () => {
    const { isValid, errors: validationErrors } = validateWriteKudo({
      recipientId: recipient?.id ?? '',
      senderId: '',
      title,
      message,
      hashtagIds: selectedHashtags.map(h => h.id),
      isAnonymous,
      anonymousNickname,
    });

    if (!isValid) {
      setErrors(validationErrors);
      return;
    }

    const senderSunnerId = await getCurrentSunnerId();
    if (senderSunnerId && recipient?.id === senderSunnerId) {
      setErrors({ recipient: 'You cannot send a kudo to yourself.' });
      return;
    }

    setIsSubmitting(true);
    try {
      const photoUrls = imageAssets.length > 0 ? await uploadKudoImages(imageAssets) : [];
      await submitAsync({
        receiverId: recipient!.id,
        title,
        body: message,
        hashtagIds: selectedHashtags.map(h => h.id),
        photoUrls,
        isAnonymous,
        anonymousNickname,
      });
      showToast('Kudo đã được gửi thành công!');
      navigation.goBack();
    } catch (err) {
      if (err instanceof SelfKudoError) {
        setErrors({ recipient: 'You cannot send a kudo to yourself.' });
        showToast('Bạn không thể gửi kudo cho chính mình.');
      } else {
        showToast('Gửi kudo thất bại. Vui lòng thử lại.');
      }
    } finally {
      setIsSubmitting(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recipient, title, message, selectedHashtags, imageAssets, isAnonymous, anonymousNickname]);

  const handleCancel = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  return {
    // State
    recipient,
    title,
    message,
    selection,
    hashtags: selectedHashtags,
    imageAssets,
    isAnonymous,
    anonymousNickname,
    isSubmitting,
    errors,
    recipientQuery,
    recipientDropdownOpen,
    recipientModalVisible: false,   // deprecated — always false
    hashtagModalVisible,
    // Actions
    setTitle,
    setMessage,
    setSelection,
    setRecipientQuery,
    openRecipientDropdown,
    clearRecipient,
    selectRecipient,
    openRecipientModal,
    closeRecipientModal,
    openHashtagModal,
    closeHashtagModal,
    toggleHashtag,
    handleAddImage,
    handleRemoveImage,
    toggleAnonymous: () => setIsAnonymous(a => !a),
    setAnonymousNickname,
    handleFormat,
    handleSubmit,
    handleCancel,
    // Derived
    recipientResults,
    recipientLoading,
    hashtagOptions,
  };
}
