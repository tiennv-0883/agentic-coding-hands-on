/**
 * Tests for renderNotificationMessage helper.
 * Covers: substitutes {name}/{count}/{level}/{gift}; with a t returning the template string,
 * assert placeholders replaced.
 */
import { renderNotificationMessage } from '../render-notification-message';
import type { NotificationType, NotificationParams } from '../../../data/notification-types';
import type { TranslationKey } from '../../../i18n/types';

describe('renderNotificationMessage', () => {
  const createMockT = (templates?: Partial<Record<string, string>>) => {
    const defaultTemplates: Record<string, string> = {
      'notifications.type.kudos_received': '{name} sent you a kudos: {count} stars',
      'notifications.type.heart_received': '{name} liked your kudo',
      'notifications.type.secret_box': 'You received a secret box with {gift}',
      'notifications.type.level_up': 'Congratulations! You reached level {level}',
      'notifications.type.content_hidden': 'Your content was hidden. See community standards ↗',
      'notifications.type.badge_collected': 'You collected a new badge: {gift}',
      'notifications.type.review_request': 'Your kudo needs review',
    };

    const allTemplates = { ...defaultTemplates, ...templates };

    return (key: TranslationKey): string => {
      return allTemplates[key] ?? `[MISSING: ${key}]`;
    };
  };

  describe('basic placeholder substitution', () => {
    it('substitutes {name} placeholder', () => {
      const t = createMockT();
      const params: NotificationParams = { name: 'Alice' };

      const result = renderNotificationMessage('kudos_received', params, t);

      expect(result).toBe('Alice sent you a kudos: {count} stars');
    });

    it('substitutes {count} placeholder', () => {
      const t = createMockT();
      const params: NotificationParams = { count: '5' };

      const result = renderNotificationMessage('kudos_received', params, t);

      expect(result).toBe('{name} sent you a kudos: 5 stars');
    });

    it('substitutes {level} placeholder', () => {
      const t = createMockT();
      const params: NotificationParams = { level: '10' };

      const result = renderNotificationMessage('level_up', params, t);

      expect(result).toBe('Congratulations! You reached level 10');
    });

    it('substitutes {gift} placeholder', () => {
      const t = createMockT();
      const params: NotificationParams = { gift: 'Diamond Crown' };

      const result = renderNotificationMessage('badge_collected', params, t);

      expect(result).toBe('You collected a new badge: Diamond Crown');
    });
  });

  describe('multiple placeholders', () => {
    it('substitutes multiple placeholders in one message', () => {
      const t = createMockT();
      const params: NotificationParams = { name: 'Bob', count: '10' };

      const result = renderNotificationMessage('kudos_received', params, t);

      expect(result).toBe('Bob sent you a kudos: 10 stars');
    });

    it('handles all four placeholder types together', () => {
      const params: NotificationParams = {
        name: 'Charlie',
        count: '3',
        level: '5',
        gift: 'Gold Medal',
      };

      const mockT = createMockT();
      const t = (key: TranslationKey): string => {
        if (key === 'notifications.type.kudos_received') {
          return '{name} gave {count} gifts at level {level}: {gift}';
        }
        return mockT(key);
      };

      const result = renderNotificationMessage(
        'kudos_received',
        params,
        t,
      );

      expect(result).toBe('Charlie gave 3 gifts at level 5: Gold Medal');
    });
  });

  describe('notification types', () => {
    it('renders kudos_received message', () => {
      const t = createMockT();
      const params: NotificationParams = { name: 'Diana', count: '7' };

      const result = renderNotificationMessage('kudos_received', params, t);

      expect(result).toBe('Diana sent you a kudos: 7 stars');
    });

    it('renders heart_received message', () => {
      const t = createMockT();
      const params: NotificationParams = { name: 'Eve' };

      const result = renderNotificationMessage('heart_received', params, t);

      expect(result).toBe('Eve liked your kudo');
    });

    it('renders secret_box message', () => {
      const t = createMockT();
      const params: NotificationParams = { gift: 'Treasure' };

      const result = renderNotificationMessage('secret_box', params, t);

      expect(result).toBe('You received a secret box with Treasure');
    });

    it('renders level_up message', () => {
      const t = createMockT();
      const params: NotificationParams = { level: '15' };

      const result = renderNotificationMessage('level_up', params, t);

      expect(result).toBe('Congratulations! You reached level 15');
    });

    it('renders content_hidden message (no params needed)', () => {
      const t = createMockT();
      const params: NotificationParams = {};

      const result = renderNotificationMessage('content_hidden', params, t);

      expect(result).toBe('Your content was hidden. See community standards ↗');
    });

    it('renders badge_collected message', () => {
      const t = createMockT();
      const params: NotificationParams = { gift: 'Gold Star' };

      const result = renderNotificationMessage('badge_collected', params, t);

      expect(result).toBe('You collected a new badge: Gold Star');
    });

    it('renders review_request message (no params needed)', () => {
      const t = createMockT();
      const params: NotificationParams = {};

      const result = renderNotificationMessage('review_request', params, t);

      expect(result).toBe('Your kudo needs review');
    });
  });

  describe('empty and null handling', () => {
    it('handles empty params object', () => {
      const t = createMockT();
      const params: NotificationParams = {};

      const result = renderNotificationMessage('content_hidden', params, t);

      expect(result).toBe('Your content was hidden. See community standards ↗');
    });

    it('leaves unmatched placeholders unchanged', () => {
      const t = createMockT();
      const params: NotificationParams = { name: 'Frank' };

      const result = renderNotificationMessage('secret_box', params, t);

      expect(result).toBe('You received a secret box with {gift}');
    });

    it('handles params with extra keys not in template', () => {
      const t = createMockT();
      const params: NotificationParams = { name: 'Grace', count: '5', extra: 'ignored' };

      const result = renderNotificationMessage('heart_received', params, t);

      expect(result).toBe('Grace liked your kudo');
    });
  });

  describe('edge cases', () => {
    it('handles placeholder substitution case-sensitive', () => {
      const t = (key: TranslationKey) => {
        if (key === 'notifications.type.kudos_received') {
          return 'Hello {name} and {Name}';
        }
        return key;
      };
      const params: NotificationParams = { name: 'henry', Name: 'HENRY' };

      const result = renderNotificationMessage(
        'kudos_received',
        params,
        t,
      );

      expect(result).toBe('Hello henry and HENRY');
    });

    it('handles special characters in params', () => {
      const t = createMockT();
      const params: NotificationParams = { name: "O'Brien & Co." };

      const result = renderNotificationMessage('heart_received', params, t);

      expect(result).toBe("O'Brien & Co. liked your kudo");
    });

    it('handles numeric strings in params', () => {
      const t = createMockT();
      const params: NotificationParams = { count: '123456' };

      const result = renderNotificationMessage('kudos_received', params, t);

      expect(result).toBe('{name} sent you a kudos: 123456 stars');
    });

    it('handles empty string in params', () => {
      const t = createMockT();
      const params: NotificationParams = { name: '' };

      const result = renderNotificationMessage('heart_received', params, t);

      expect(result).toBe(' liked your kudo');
    });

    it('replaces every occurrence of a duplicated placeholder', () => {
      const t = (key: TranslationKey) => {
        if (key === 'notifications.type.kudos_received') {
          return '{name} sent {name} a gift';
        }
        return key;
      };
      const params: NotificationParams = { name: 'Ivy' };

      const result = renderNotificationMessage(
        'kudos_received',
        params,
        t,
      );

      // Global replace substitutes all occurrences, not just the first.
      expect(result).toBe('Ivy sent Ivy a gift');
    });

    it('handles placeholder at start, middle, and end', () => {
      const t = (key: TranslationKey) => {
        if (key === 'notifications.type.heart_received') {
          return '{name} is here and {count} are coming';
        }
        return key;
      };
      const params: NotificationParams = { name: 'Jack', count: '5' };

      const result = renderNotificationMessage(
        'heart_received',
        params,
        t,
      );

      expect(result).toBe('Jack is here and 5 are coming');
    });

    it('does not replace overlapping patterns', () => {
      const t = (key: TranslationKey) => {
        if (key === 'notifications.type.secret_box') {
          return 'Test {count} and {counter}';
        }
        return key;
      };
      const params: NotificationParams = { count: '1', counter: '2' };

      const result = renderNotificationMessage(
        'secret_box',
        params,
        t,
      );

      expect(result).toBe('Test 1 and 2');
    });
  });

  describe('localization support', () => {
    it('uses Vietnamese-like template', () => {
      const t = createMockT({
        'notifications.type.kudos_received': '{name} đã gửi cho bạn {count} kudos',
        'notifications.type.level_up': 'Chúc mừng! Bạn đã đạt cấp {level}',
      });
      const params1: NotificationParams = { name: 'Khoa', count: '5' };
      const params2: NotificationParams = { level: '10' };

      const result1 = renderNotificationMessage('kudos_received', params1, t);
      const result2 = renderNotificationMessage('level_up', params2, t);

      expect(result1).toBe('Khoa đã gửi cho bạn 5 kudos');
      expect(result2).toBe('Chúc mừng! Bạn đã đạt cấp 10');
    });

    it('uses English-like template', () => {
      const t = createMockT();
      const params: NotificationParams = { name: 'Lisa', count: '3' };

      const result = renderNotificationMessage('kudos_received', params, t);

      expect(result).toBe('Lisa sent you a kudos: 3 stars');
    });
  });

  describe('performance and order', () => {
    it('handles replacement in order of iteration', () => {
      const t = (key: TranslationKey) => {
        if (key === 'notifications.type.level_up') {
          return '{a} {b} {c}';
        }
        return key;
      };
      const params: NotificationParams = { a: '1', b: '2', c: '3' };

      const result = renderNotificationMessage(
        'level_up',
        params,
        t,
      );

      expect(result).toBe('1 2 3');
    });

    it('handles many replacements', () => {
      const t = (key: TranslationKey) => {
        if (key === 'notifications.type.badge_collected') {
          return 'a={a} b={b} c={c} d={d} e={e}';
        }
        return key;
      };
      const params: NotificationParams = {
        a: 'A',
        b: 'B',
        c: 'C',
        d: 'D',
        e: 'E',
      };

      const result = renderNotificationMessage(
        'badge_collected',
        params,
        t,
      );

      expect(result).toBe('a=A b=B c=C d=D e=E');
    });
  });
});
