/**
 * Tests for notification-types mapNotificationRow.
 * Covers: read_at null → isUnread true; params null → {}; target_id null → null; type passthrough.
 */
import {
  mapNotificationRow,
  type RawNotificationRow,
  type NotificationView,
} from '../notification-types';

describe('mapNotificationRow', () => {
  describe('basic mapping', () => {
    it('maps all fields correctly', () => {
      const row: RawNotificationRow = {
        id: 'notif-123',
        type: 'kudos_received',
        target_id: 'kudo-456',
        params: { name: 'Alice', count: '5' },
        read_at: '2026-06-25T10:00:00Z',
        created_at: '2026-06-25T09:00:00Z',
      };

      const result = mapNotificationRow(row);

      expect(result).toEqual({
        id: 'notif-123',
        type: 'kudos_received',
        targetId: 'kudo-456',
        params: { name: 'Alice', count: '5' },
        isUnread: false,
        createdAt: '2026-06-25T09:00:00Z',
      });
    });
  });

  describe('isUnread derivation', () => {
    it('sets isUnread=true when read_at is null', () => {
      const row: RawNotificationRow = {
        id: 'notif-1',
        type: 'secret_box',
        target_id: null,
        params: null,
        read_at: null,
        created_at: '2026-06-25T08:00:00Z',
      };

      const result = mapNotificationRow(row);

      expect(result.isUnread).toBe(true);
    });

    it('sets isUnread=false when read_at is not null', () => {
      const row: RawNotificationRow = {
        id: 'notif-2',
        type: 'heart_received',
        target_id: null,
        params: null,
        read_at: '2026-06-24T12:00:00Z',
        created_at: '2026-06-24T11:00:00Z',
      };

      const result = mapNotificationRow(row);

      expect(result.isUnread).toBe(false);
    });
  });

  describe('params null handling', () => {
    it('converts null params to empty object', () => {
      const row: RawNotificationRow = {
        id: 'notif-3',
        type: 'level_up',
        target_id: null,
        params: null,
        read_at: null,
        created_at: '2026-06-25T07:00:00Z',
      };

      const result = mapNotificationRow(row);

      expect(result.params).toEqual({});
    });

    it('preserves non-null params object', () => {
      const params = { level: '5', gift: 'Gold' };
      const row: RawNotificationRow = {
        id: 'notif-4',
        type: 'badge_collected',
        target_id: null,
        params,
        read_at: null,
        created_at: '2026-06-25T06:00:00Z',
      };

      const result = mapNotificationRow(row);

      expect(result.params).toEqual(params);
    });
  });

  describe('target_id null handling', () => {
    it('converts null target_id to null', () => {
      const row: RawNotificationRow = {
        id: 'notif-5',
        type: 'review_request',
        target_id: null,
        params: null,
        read_at: null,
        created_at: '2026-06-25T05:00:00Z',
      };

      const result = mapNotificationRow(row);

      expect(result.targetId).toBeNull();
    });

    it('preserves non-null target_id', () => {
      const row: RawNotificationRow = {
        id: 'notif-6',
        type: 'content_hidden',
        target_id: 'kudo-999',
        params: null,
        read_at: null,
        created_at: '2026-06-25T04:00:00Z',
      };

      const result = mapNotificationRow(row);

      expect(result.targetId).toBe('kudo-999');
    });
  });

  describe('type passthrough', () => {
    const types = [
      'kudos_received',
      'heart_received',
      'secret_box',
      'level_up',
      'content_hidden',
      'badge_collected',
      'review_request',
    ] as const;

    types.forEach(type => {
      it(`passes through type "${type}" correctly`, () => {
        const row: RawNotificationRow = {
          id: 'notif-x',
          type: type as string,
          target_id: null,
          params: null,
          read_at: null,
          created_at: '2026-06-25T03:00:00Z',
        };

        const result = mapNotificationRow(row);

        expect(result.type).toBe(type);
      });
    });
  });

  describe('edge cases', () => {
    it('handles empty params object', () => {
      const row: RawNotificationRow = {
        id: 'notif-7',
        type: 'kudos_received',
        target_id: null,
        params: {},
        read_at: null,
        created_at: '2026-06-25T02:00:00Z',
      };

      const result = mapNotificationRow(row);

      expect(result.params).toEqual({});
    });

    it('handles params with multiple keys', () => {
      const row: RawNotificationRow = {
        id: 'notif-8',
        type: 'kudos_received',
        target_id: 'kudo-111',
        params: { name: 'Bob', count: '10', level: '3', gift: 'Silver' },
        read_at: null,
        created_at: '2026-06-25T01:00:00Z',
      };

      const result = mapNotificationRow(row);

      expect(result.params).toEqual({
        name: 'Bob',
        count: '10',
        level: '3',
        gift: 'Silver',
      });
    });
  });
});
