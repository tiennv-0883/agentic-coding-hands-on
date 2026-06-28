/**
 * Notification domain types + raw→view mapper for the Notifications screen.
 * Message text is rendered in the UI layer from a per-type i18n template and
 * `params` (so it localises); this layer only carries structured data.
 */

/** The 7 notification kinds (matches the DB CHECK constraint, migration 0018). */
export type NotificationType =
  | 'kudos_received'
  | 'heart_received'
  | 'secret_box'
  | 'level_up'
  | 'content_hidden'
  | 'badge_collected'
  | 'review_request';

/** Template variables for a notification (e.g. { name }, { count, level }). */
export type NotificationParams = Record<string, string>;

/** Columns selected for the notification list. */
export const NOTIFICATION_SELECT =
  'id, type, target_id, params, read_at, created_at';

export interface RawNotificationRow {
  id: string;
  type: string;
  target_id: string | null;
  params: NotificationParams | null;
  read_at: string | null;
  created_at: string;
}

export interface NotificationView {
  id: string;
  type: NotificationType;
  /** Id of the entity to open on tap (e.g. a kudo), or null. */
  targetId: string | null;
  params: NotificationParams;
  isUnread: boolean;
  createdAt: string;
}

/** Map a raw notifications row → NotificationView. */
export function mapNotificationRow(row: RawNotificationRow): NotificationView {
  return {
    id: row.id,
    type: row.type as NotificationType,
    targetId: row.target_id ?? null,
    params: row.params ?? {},
    isUnread: row.read_at == null,
    createdAt: row.created_at,
  };
}
