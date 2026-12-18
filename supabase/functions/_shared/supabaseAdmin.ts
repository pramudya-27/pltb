import { createClient, type SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';

export function createServiceRoleClient(): SupabaseClient {
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variable.');
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export function constantTimeEqual(a: string | null, b: string | undefined): boolean {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export interface VerifiedAdminContext {
  adminClient: SupabaseClient;
  callerUserId: string;
}

export async function requireActiveAdmin(
  req: Request
): Promise<{ ok: true; ctx: VerifiedAdminContext } | { ok: false; status: number; error: string }> {
  const authHeader = req.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { ok: false, status: 401, error: 'Missing Bearer authorization token.' };
  }

  const token = authHeader.slice('Bearer '.length).trim();
  const adminClient = createServiceRoleClient();

  const {
    data: { user },
    error: authError,
  } = await adminClient.auth.getUser(token);

  if (authError || !user) {
    return { ok: false, status: 401, error: 'Invalid or expired session token.' };
  }

  const { data: profile, error: profileError } = await adminClient
    .from('profiles')
    .select('id, role, is_active')
    .eq('id', user.id)
    .single();

  if (profileError || !profile) {
    return { ok: false, status: 403, error: 'Caller profile not found.' };
  }

  if (profile.role !== 'admin' || !profile.is_active) {
    return { ok: false, status: 403, error: 'Forbidden: active admin privilege required.' };
  }

  return {
    ok: true,
    ctx: {
      adminClient,
      callerUserId: user.id,
    },
  };
}
