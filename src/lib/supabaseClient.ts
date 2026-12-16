import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { CharacterConfig } from '../types/photobooth';
import type { Map3DId } from '../data/maps3d';

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const SUPABASE_ANON_KEY =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';

/**
 * Safe check so the app never crashes when Supabase env vars are not yet configured in AI Studio.
 */
export const isSupabaseConfigured = Boolean(
  SUPABASE_URL &&
    SUPABASE_ANON_KEY &&
    /^https?:\/\//i.test(SUPABASE_URL)
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
      realtime: {
        params: {
          eventsPerSecond: 15,
        },
      },
    })
  : null;

export const SUPER_ADMIN_EMAIL = 'phamthanhhiep000@gmail.com';
export type UserRole = 'super_admin' | 'player';

export function isSuperAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return email.trim().toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();
}

export function resolveUserRole(email?: string | null): UserRole {
  return isSuperAdminEmail(email) ? 'super_admin' : 'player';
}

export const MAX_PUBLIC_PLAYERS = 20;
export const MAX_PRIVATE_ROOM_PLAYERS = 4;
export const GLOBAL_PRESENCE_CHANNEL = 'vietbooth-global-presence';

const PUBLIC_MAP_SLUGS: Record<Map3DId, string> = {
  lobby: 'lobby',
  'notre-dame-noel': 'duc-ba',
  'phuoc-hai-beach': 'phuoc-hai',
  'tan-dinh-church': 'tan-dinh',
  'apartment-42': '42-nguyen-hue',
  'hanoi-train-street': 'duong-tau-hn',
  'golden-bridge': 'cau-vang',
  'cai-rang-market': 'cho-noi',
  'post-office-diamond': 'buu-dien',
  'metro-line-1': 'metro-1',
  noel2026: 'noel-2026',
  temple: 'chua-co',
  hoian: 'hoi-an',
  stadium: 'san-bong',
  dalat: 'da-lat',
  studio: 'studio-han',
};

export function getPublicMapChannelName(mapId: Map3DId): string {
  return `public-map:${PUBLIC_MAP_SLUGS[mapId] ?? mapId}`;
}

export interface UserProfileRecord {
  id: string;
  nickname: string;
  avatar_config: CharacterConfig | null;
  role?: UserRole;
  updated_at?: string;
}

/**
 * Reads user nickname & saved 3D avatar from Supabase `profiles` table.
 * Gracefully returns null if table does not exist or client is offline.
 */
export async function fetchSupabaseProfile(
  userId: string
): Promise<UserProfileRecord | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, nickname, avatar_config, updated_at')
      .eq('id', userId)
      .maybeSingle();

    if (error || !data) return null;
    return data as UserProfileRecord;
  } catch {
    return null;
  }
}

/**
 * Upserts authenticated user's nickname & 3D Avatar config to Supabase `profiles` table.
 */
export async function upsertSupabaseProfile(
  userId: string,
  nickname: string,
  avatarConfig: CharacterConfig
): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) {
    return { ok: false, error: 'Chưa cấu hình Supabase' };
  }
  try {
    const cleanName = nickname.trim().slice(0, 20) || 'Khách Việt Booth';
    const { error } = await supabase.from('profiles').upsert(
      {
        id: userId,
        nickname: cleanName,
        avatar_config: avatarConfig,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );

    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Lỗi lưu hồ sơ',
    };
  }
}
