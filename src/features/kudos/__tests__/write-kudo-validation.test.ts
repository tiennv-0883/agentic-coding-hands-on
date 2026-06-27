/**
 * Unit tests for validateWriteKudo (write-kudo-validation.ts).
 * Covers TC_WRITE_FUN_002 (validation errors) and all field rules.
 */

import { validateWriteKudo, WriteKudoForm } from '../write-kudo-validation';

describe('validateWriteKudo', () => {
  const validForm: WriteKudoForm = {
    recipientId: 'recipient-1',
    senderId: 'sender-1',
    title: 'Great Team Player',
    message: 'You did an amazing job on the project.',
    hashtagIds: ['tag-1'],
  };

  describe('recipient validation', () => {
    it('should return error when recipient is empty', () => {
      const form: WriteKudoForm = { ...validForm, recipientId: '' };
      const result = validateWriteKudo(form);
      expect(result.isValid).toBe(false);
      expect(result.errors.recipient).toBe('Recipient is required.');
    });

    it('should return error when recipient is only whitespace', () => {
      const form: WriteKudoForm = { ...validForm, recipientId: '   ' };
      const result = validateWriteKudo(form);
      expect(result.isValid).toBe(false);
      expect(result.errors.recipient).toBe('Recipient is required.');
    });

    it('should return error when sending to self (TC_WRITE_FUN_002 case)', () => {
      const form: WriteKudoForm = { ...validForm, recipientId: 'sender-1', senderId: 'sender-1' };
      const result = validateWriteKudo(form);
      expect(result.isValid).toBe(false);
      expect(result.errors.recipient).toBe('You cannot send a kudo to yourself.');
    });

    it('should pass when recipient is valid and different from sender', () => {
      const form: WriteKudoForm = { ...validForm };
      const result = validateWriteKudo(form);
      expect(result.errors.recipient).toBeUndefined();
    });
  });

  describe('title validation', () => {
    it('should return error when title is empty', () => {
      const form: WriteKudoForm = { ...validForm, title: '' };
      const result = validateWriteKudo(form);
      expect(result.isValid).toBe(false);
      expect(result.errors.title).toBe('Title is required.');
    });

    it('should return error when title is only whitespace', () => {
      const form: WriteKudoForm = { ...validForm, title: '   \t\n   ' };
      const result = validateWriteKudo(form);
      expect(result.isValid).toBe(false);
      expect(result.errors.title).toBe('Title is required.');
    });

    it('should pass with title of 1 character', () => {
      const form: WriteKudoForm = { ...validForm, title: 'A' };
      const result = validateWriteKudo(form);
      expect(result.errors.title).toBeUndefined();
    });

    it('should pass with title of exactly 100 characters', () => {
      const form: WriteKudoForm = { ...validForm, title: 'a'.repeat(100) };
      const result = validateWriteKudo(form);
      expect(result.errors.title).toBeUndefined();
    });

    it('should return error when title exceeds 100 characters', () => {
      const form: WriteKudoForm = { ...validForm, title: 'a'.repeat(101) };
      const result = validateWriteKudo(form);
      expect(result.isValid).toBe(false);
      expect(result.errors.title).toBe('Title must be 100 characters or fewer.');
    });
  });

  describe('message validation', () => {
    it('should return error when message is empty', () => {
      const form: WriteKudoForm = { ...validForm, message: '' };
      const result = validateWriteKudo(form);
      expect(result.isValid).toBe(false);
      expect(result.errors.message).toBe('Message is required.');
    });

    it('should return error when message is only whitespace', () => {
      const form: WriteKudoForm = { ...validForm, message: '   \n\t  ' };
      const result = validateWriteKudo(form);
      expect(result.isValid).toBe(false);
      expect(result.errors.message).toBe('Message is required.');
    });

    it('should pass with message of 1 character', () => {
      const form: WriteKudoForm = { ...validForm, message: 'A' };
      const result = validateWriteKudo(form);
      expect(result.errors.message).toBeUndefined();
    });

    it('should pass with message of exactly 1000 characters', () => {
      const form: WriteKudoForm = { ...validForm, message: 'a'.repeat(1000) };
      const result = validateWriteKudo(form);
      expect(result.errors.message).toBeUndefined();
    });

    it('should return error when message exceeds 1000 characters', () => {
      const form: WriteKudoForm = { ...validForm, message: 'a'.repeat(1001) };
      const result = validateWriteKudo(form);
      expect(result.isValid).toBe(false);
      expect(result.errors.message).toBe('Message must be 1000 characters or fewer.');
    });
  });

  describe('hashtag validation', () => {
    it('should return error when no hashtags are selected', () => {
      const form: WriteKudoForm = { ...validForm, hashtagIds: [] };
      const result = validateWriteKudo(form);
      expect(result.isValid).toBe(false);
      expect(result.errors.hashtags).toBe('At least one hashtag is required.');
    });

    it('should pass with exactly 1 hashtag', () => {
      const form: WriteKudoForm = { ...validForm, hashtagIds: ['tag-1'] };
      const result = validateWriteKudo(form);
      expect(result.errors.hashtags).toBeUndefined();
    });

    it('should pass with exactly 5 hashtags', () => {
      const form: WriteKudoForm = {
        ...validForm,
        hashtagIds: ['tag-1', 'tag-2', 'tag-3', 'tag-4', 'tag-5'],
      };
      const result = validateWriteKudo(form);
      expect(result.errors.hashtags).toBeUndefined();
    });

    it('should return error when more than 5 hashtags are selected', () => {
      const form: WriteKudoForm = {
        ...validForm,
        hashtagIds: ['tag-1', 'tag-2', 'tag-3', 'tag-4', 'tag-5', 'tag-6'],
      };
      const result = validateWriteKudo(form);
      expect(result.isValid).toBe(false);
      expect(result.errors.hashtags).toBe('You can select up to 5 hashtags.');
    });
  });

  describe('combined validation (multiple errors)', () => {
    it('should report all errors when all fields are invalid', () => {
      const form: WriteKudoForm = {
        recipientId: '',
        senderId: 'sender-1',
        title: '',
        message: '',
        hashtagIds: [],
      };
      const result = validateWriteKudo(form);
      expect(result.isValid).toBe(false);
      expect(Object.keys(result.errors)).toHaveLength(4);
      expect(result.errors.recipient).toBeDefined();
      expect(result.errors.title).toBeDefined();
      expect(result.errors.message).toBeDefined();
      expect(result.errors.hashtags).toBeDefined();
    });

    it('should return isValid=true when all fields pass validation', () => {
      const result = validateWriteKudo(validForm);
      expect(result.isValid).toBe(true);
      expect(result.errors).toEqual({});
    });
  });

  describe('anonymousNickname validation', () => {
    it('should return error when isAnonymous is true and nickname is empty', () => {
      const form: WriteKudoForm = { ...validForm, isAnonymous: true, anonymousNickname: '' };
      const result = validateWriteKudo(form);
      expect(result.isValid).toBe(false);
      expect(result.errors.anonymousNickname).toBe('Vui lòng nhập nickname ẩn danh.');
    });

    it('should return error when isAnonymous is true and nickname is only whitespace', () => {
      const form: WriteKudoForm = { ...validForm, isAnonymous: true, anonymousNickname: '   ' };
      const result = validateWriteKudo(form);
      expect(result.isValid).toBe(false);
      expect(result.errors.anonymousNickname).toBe('Vui lòng nhập nickname ẩn danh.');
    });

    it('should return error when isAnonymous is true and nickname is undefined', () => {
      const form: WriteKudoForm = { ...validForm, isAnonymous: true };
      const result = validateWriteKudo(form);
      expect(result.isValid).toBe(false);
      expect(result.errors.anonymousNickname).toBe('Vui lòng nhập nickname ẩn danh.');
    });

    it('should pass when isAnonymous is true and nickname is provided', () => {
      const form: WriteKudoForm = { ...validForm, isAnonymous: true, anonymousNickname: 'Shadow' };
      const result = validateWriteKudo(form);
      expect(result.errors.anonymousNickname).toBeUndefined();
      expect(result.isValid).toBe(true);
    });

    it('should pass when isAnonymous is false and nickname is empty', () => {
      const form: WriteKudoForm = { ...validForm, isAnonymous: false, anonymousNickname: '' };
      const result = validateWriteKudo(form);
      expect(result.errors.anonymousNickname).toBeUndefined();
    });

    it('should pass when isAnonymous is omitted and nickname is empty', () => {
      const form: WriteKudoForm = { ...validForm };
      const result = validateWriteKudo(form);
      expect(result.errors.anonymousNickname).toBeUndefined();
    });
  });

  describe('edge cases', () => {
    it('should trim whitespace from recipient check', () => {
      const form: WriteKudoForm = { ...validForm, recipientId: '  recipient-1  ' };
      const result = validateWriteKudo(form);
      // recipientId is trimmed in the function, so non-empty after trim should be valid
      expect(result.errors.recipient).toBeUndefined();
    });

    it('should trim whitespace from title before length check', () => {
      const form: WriteKudoForm = { ...validForm, title: '  Title  ' };
      const result = validateWriteKudo(form);
      expect(result.errors.title).toBeUndefined();
    });

    it('should trim whitespace from message before length check', () => {
      const form: WriteKudoForm = { ...validForm, message: '  Message content  ' };
      const result = validateWriteKudo(form);
      expect(result.errors.message).toBeUndefined();
    });

    it('should handle form with very long hashtag array (boundary test)', () => {
      const form: WriteKudoForm = {
        ...validForm,
        hashtagIds: Array.from({ length: 10 }, (_, i) => `tag-${i}`),
      };
      const result = validateWriteKudo(form);
      expect(result.isValid).toBe(false);
      expect(result.errors.hashtags).toBe('You can select up to 5 hashtags.');
    });
  });
});
