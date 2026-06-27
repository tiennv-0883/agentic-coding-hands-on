/**
 * Supabase query functions for personal stats, gift recipients, spotlight, and
 * app config. Each throws on error — QueryCache.onError handles routing.
 */
import { supabase } from '../lib/supabase';
import type {
  PersonalStats,
  GiftRecipientView,
  SpotlightData,
  AppConfigValues,
} from './kudos-types';
import { getCurrentSunnerId } from './kudos-helpers';

// ─── stats ────────────────────────────────────────────────────────────────────

/**
 * Fetch personal stats for the current user:
 * received/sent kudos counts, hearts received (sum of heart_count on received
 * kudos), and opened/unopened secret box counts.
 */
export async function fetchPersonalStats(): Promise<PersonalStats> {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      receivedCount: 0,
      sentCount: 0,
      heartsReceived: 0,
      secretBoxOpened: 0,
      secretBoxUnopened: 0,
    };
  }

  const sunnerId = await getCurrentSunnerId();

  // All four counts can run in parallel.
  const [receivedRes, sentRes, heartsRes, boxesRes] = await Promise.all([
    sunnerId
      ? supabase
          .from('kudos')
          .select('id', { count: 'exact', head: true })
          .eq('receiver_id', sunnerId)
          .is('deleted_at', null)
          .eq('status', 'active')
      : Promise.resolve({ count: 0, error: null }),

    sunnerId
      ? supabase
          .from('kudos')
          .select('id', { count: 'exact', head: true })
          .eq('sender_id', sunnerId)
          .is('deleted_at', null)
          .eq('status', 'active')
      : Promise.resolve({ count: 0, error: null }),

    sunnerId
      ? supabase
          .from('kudos')
          .select('heart_count')
          .eq('receiver_id', sunnerId)
          .is('deleted_at', null)
          .eq('status', 'active')
      : Promise.resolve({ data: [], error: null }),

    supabase
      .from('secret_boxes')
      .select('opened_at')
      .eq('user_id', user.id),
  ]);

  if (receivedRes.error) throw receivedRes.error;
  if (sentRes.error) throw sentRes.error;
  if (heartsRes.error) throw heartsRes.error;
  if (boxesRes.error) throw boxesRes.error;

  const heartsReceived = ((heartsRes.data ?? []) as { heart_count: number }[])
    .reduce((sum, row) => sum + (row.heart_count ?? 0), 0);

  const boxes = (boxesRes.data ?? []) as { opened_at: string | null }[];
  const secretBoxOpened = boxes.filter(b => b.opened_at !== null).length;
  const secretBoxUnopened = boxes.filter(b => b.opened_at === null).length;

  return {
    receivedCount: receivedRes.count ?? 0,
    sentCount: sentRes.count ?? 0,
    heartsReceived,
    secretBoxOpened,
    secretBoxUnopened,
  };
}

// ─── gift recipients ──────────────────────────────────────────────────────────

/** Fetch the 10 most recent gift recipients with joined sunner info. */
export async function fetchGiftRecipients(): Promise<GiftRecipientView[]> {
  const { data, error } = await supabase
    .from('gift_recipients')
    .select('id, gift_label, created_at, sunner:sunners(id, full_name, avatar_url)')
    .order('created_at', { ascending: false })
    .limit(10);

  if (error) throw error;

  return (data ?? []).map(row => {
    const sunner = (row.sunner as unknown) as { id: string; full_name: string; avatar_url: string | null } | null;
    return {
      id: row.id as string,
      sunnerName: sunner?.full_name ?? '',
      avatarUrl: sunner?.avatar_url ?? null,
      giftLabel: row.gift_label as string,
      createdAt: row.created_at as string,
    };
  });
}

// ─── spotlight ────────────────────────────────────────────────────────────────

/**
 * Fetch spotlight board data:
 * - totalKudos: count of all active kudos
 * - names: sunners with kudos_received_count > 0, capped at ~200, sorted by weight DESC
 */
export async function fetchSpotlight(): Promise<SpotlightData> {
  const [totalRes, nodesRes] = await Promise.all([
    supabase
      .from('kudos')
      .select('id', { count: 'exact', head: true })
      .is('deleted_at', null)
      .eq('status', 'active'),

    supabase
      .from('sunners')
      .select('full_name, kudos_received_count')
      .gt('kudos_received_count', 0)
      .order('kudos_received_count', { ascending: false })
      .limit(200),
  ]);

  if (totalRes.error) throw totalRes.error;
  if (nodesRes.error) throw nodesRes.error;

  return {
    totalKudos: totalRes.count ?? 0,
    names: (nodesRes.data ?? []).map(row => ({
      name: row.full_name as string,
      weight: row.kudos_received_count as number,
    })),
  };
}

// ─── app config ───────────────────────────────────────────────────────────────

/** Fetch special-day config from app_config table. */
export async function fetchAppConfig(): Promise<AppConfigValues> {
  const { data, error } = await supabase
    .from('app_config')
    .select('key, value')
    .in('key', ['special_day_active', 'heart_multiplier']);

  if (error) throw error;

  const rows = (data ?? []) as { key: string; value: unknown }[];
  const byKey: Record<string, unknown> = {};
  for (const row of rows) {
    byKey[row.key] = row.value;
  }

  return {
    specialDayActive: (byKey['special_day_active'] as boolean) ?? false,
    heartMultiplier: (byKey['heart_multiplier'] as number) ?? 1,
  };
}
