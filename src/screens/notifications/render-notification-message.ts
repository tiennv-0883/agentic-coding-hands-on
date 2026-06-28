/**
 * Render a notification's localised message from its type template + params.
 * The i18n template carries `{name}`, `{count}`, `{level}`, `{gift}` placeholders
 * which we substitute manually (the repo's i18n returns raw strings).
 */
import type { TranslationKey } from '../../i18n/types';
import type {
  NotificationParams,
  NotificationType,
} from '../../data/notification-types';

type Translate = (key: TranslationKey) => string;

const TEMPLATE_KEY: Record<NotificationType, TranslationKey> = {
  kudos_received: 'notifications.type.kudos_received',
  heart_received: 'notifications.type.heart_received',
  secret_box: 'notifications.type.secret_box',
  level_up: 'notifications.type.level_up',
  content_hidden: 'notifications.type.content_hidden',
  badge_collected: 'notifications.type.badge_collected',
  review_request: 'notifications.type.review_request',
};

export function renderNotificationMessage(
  type: NotificationType,
  params: NotificationParams,
  t: Translate,
): string {
  let text = t(TEMPLATE_KEY[type]);
  for (const [key, value] of Object.entries(params)) {
    // Replace every occurrence of the placeholder (global), not just the first.
    text = text.replace(new RegExp(`\\{${key}\\}`, 'g'), value);
  }
  return text;
}
