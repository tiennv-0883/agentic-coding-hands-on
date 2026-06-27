/**
 * Pure validation for the Write Kudo form.
 * No side-effects — safe to call on every keystroke or before submit.
 * Error strings match the spec (TC_WRITE_FUN_002).
 */

export interface WriteKudoForm {
  /** sunners.id of the selected recipient */
  recipientId: string;
  /** sunners.id of the current sender — used for self-send guard */
  senderId: string;
  /** Danh hiệu field value */
  title: string;
  /** Markdown message body */
  message: string;
  /** Selected hashtag IDs */
  hashtagIds: string[];
  /** Whether the kudo is sent anonymously */
  isAnonymous?: boolean;
  /** Nickname shown when kudo is anonymous */
  anonymousNickname?: string;
}

export interface WriteKudoValidationResult {
  errors: Record<string, string>;
  isValid: boolean;
}

/**
 * Validate the Write Kudo form fields.
 *
 * Rules:
 * - recipient: required; must not equal senderId
 * - title: required, 1–100 chars
 * - message: required, 1–1000 chars, must contain non-whitespace content
 * - hashtags: required, 1–5 selections
 * - anonymousNickname: required when isAnonymous is true
 */
export function validateWriteKudo(form: WriteKudoForm): WriteKudoValidationResult {
  const errors: Record<string, string> = {};

  // ── Recipient ──────────────────────────────────────────────────────────────
  if (!form.recipientId || form.recipientId.trim() === '') {
    errors.recipient = 'Recipient is required.';
  } else if (form.recipientId === form.senderId) {
    errors.recipient = 'You cannot send a kudo to yourself.';
  }

  // ── Title (Danh hiệu) ──────────────────────────────────────────────────────
  const titleTrimmed = form.title.trim();
  if (titleTrimmed.length === 0) {
    errors.title = 'Title is required.';
  } else if (titleTrimmed.length > 100) {
    errors.title = 'Title must be 100 characters or fewer.';
  }

  // ── Message ────────────────────────────────────────────────────────────────
  const messageTrimmed = form.message.trim();
  if (messageTrimmed.length === 0) {
    errors.message = 'Message is required.';
  } else if (messageTrimmed.length > 1000) {
    errors.message = 'Message must be 1000 characters or fewer.';
  }

  // ── Hashtags ───────────────────────────────────────────────────────────────
  if (form.hashtagIds.length === 0) {
    errors.hashtags = 'At least one hashtag is required.';
  } else if (form.hashtagIds.length > 5) {
    errors.hashtags = 'You can select up to 5 hashtags.';
  }

  // ── Anonymous nickname ─────────────────────────────────────────────────────
  if (form.isAnonymous && (!form.anonymousNickname || form.anonymousNickname.trim() === '')) {
    errors.anonymousNickname = 'Vui lòng nhập nickname ẩn danh.';
  }

  return {
    errors,
    isValid: Object.keys(errors).length === 0,
  };
}
