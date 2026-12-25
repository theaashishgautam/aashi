import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { AashiState } from '../types';

let cachedClient: SupabaseClient | null = null;
let cachedConfigKey = '';

function getClient(url: string, anonKey: string): SupabaseClient | null {
  const cleanUrl = url.trim();
  const cleanKey = anonKey.trim();
  if (!cleanUrl || !cleanKey) return null;

  const configKey = `${cleanUrl}::${cleanKey}`;
  if (cachedClient && cachedConfigKey === configKey) {
    return cachedClient;
  }

  cachedClient = createClient(cleanUrl, cleanKey);
  cachedConfigKey = configKey;
  return cachedClient;
}

export interface SyncResult {
  ok: boolean;
  message: string;
  remoteState?: AashiState;
  syncedAt?: string;
}

export async function pushStateToCloud(state: AashiState): Promise<SyncResult> {
  const { supabaseUrl, supabaseAnonKey, syncProfileKey } = state.settings;
  const client = getClient(supabaseUrl, supabaseAnonKey);
  if (!client) {
    return { ok: false, message: 'Supabase URL and Anon Key not configured yet.' };
  }

  const profileKey = syncProfileKey.trim() || 'aashish-mission-2027';
  const nowIso = new Date().toISOString();

  // Keep local-only secrets (like API key) optional or synced safely as user configured
  const payload = {
    profile_key: profileKey,
    state_json: {
      ...state,
      updatedAt: nowIso,
    },
    updated_at: nowIso,
  };

  const { error } = await client
    .from('aashi_sync_state')
    .upsert(payload, { onConflict: 'profile_key' });

  if (error) {
    return { ok: false, message: `Cloud push failed: ${error.message}` };
  }

  return { ok: true, message: 'Synced to Supabase cloud.', syncedAt: nowIso };
}

export async function pullStateFromCloud(
  supabaseUrl: string,
  supabaseAnonKey: string,
  syncProfileKey: string
): Promise<SyncResult> {
  const client = getClient(supabaseUrl, supabaseAnonKey);
  if (!client) {
    return { ok: false, message: 'Supabase URL and Anon Key not configured yet.' };
  }

  const profileKey = syncProfileKey.trim() || 'aashish-mission-2027';
  const { data, error } = await client
    .from('aashi_sync_state')
    .select('state_json, updated_at')
    .eq('profile_key', profileKey)
    .maybeSingle();

  if (error) {
    return { ok: false, message: `Cloud pull failed: ${error.message}` };
  }

  if (!data?.state_json) {
    return { ok: false, message: 'No cloud backup found for this Sync Key yet. Push first.' };
  }

  return {
    ok: true,
    message: 'Pulled latest state from Supabase cloud.',
    remoteState: data.state_json as AashiState,
    syncedAt: data.updated_at || new Date().toISOString(),
  };
}

export async function registerDevicePushToken(
  supabaseUrl: string,
  supabaseAnonKey: string,
  syncProfileKey: string,
  token: string,
  platform: 'android' | 'windows' | 'web'
): Promise<void> {
  const client = getClient(supabaseUrl, supabaseAnonKey);
  if (!client || !token) return;
  await client.from('aashi_device_tokens').upsert(
    {
      profile_key: syncProfileKey.trim() || 'aashish-mission-2027',
      token,
      platform,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'token' }
  );
}
