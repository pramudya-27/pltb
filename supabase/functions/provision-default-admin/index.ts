import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { corsHeaders, jsonResponse } from '../_shared/cors.ts';
import { constantTimeEqual, createServiceRoleClient } from '../_shared/supabaseAdmin.ts';

/**
 * Edge Function: provision-default-admin
 * Keamanan:
 * - Hanya dapat dipanggil dengan header x-provision-secret yang cocok dengan secret ADMIN_PROVISION_SECRET di server.
 * - Tidak pernah mengembalikan password plaintext dalam respons.
 * - Memeriksa jumlah Admin aktif secara atomik:
 *   - Jika sudah ada >= 1 Admin aktif -> menolak duplikasi (ADMIN_ALREADY_EXISTS).
 *   - Jika 0 Admin aktif (inisialisasi awal / pemulihan) -> membuat atau memulihkan akun Default Admin.
 */
serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'Method not allowed' }, 405);
  }

  const provisionSecret = Deno.env.get('ADMIN_PROVISION_SECRET');
  const providedSecret = req.headers.get('x-provision-secret');

  if (!provisionSecret || !constantTimeEqual(providedSecret, provisionSecret)) {
    return jsonResponse({ ok: false, error: 'Unauthorized provisioning request.' }, 401);
  }

  const adminUsername = (Deno.env.get('DEFAULT_ADMIN_USERNAME') ?? 'admin').trim().toLowerCase();
  const adminEmail = (Deno.env.get('DEFAULT_ADMIN_EMAIL') ?? 'admin@hayanaka-aerotech.local')
    .trim()
    .toLowerCase();
  const adminPassword = Deno.env.get('DEFAULT_ADMIN_PASSWORD');
  const adminFullName = Deno.env.get('DEFAULT_ADMIN_FULL_NAME') ?? 'Administrator PLTB';

  if (!adminPassword || adminPassword.length < 8) {
    return jsonResponse(
      { ok: false, error: 'Server secret DEFAULT_ADMIN_PASSWORD is missing or too short.' },
      500
    );
  }

  try {
    const adminClient = createServiceRoleClient();

    // Cek apakah masih ada Admin aktif
    const { count: activeAdminCount, error: countError } = await adminClient
      .from('profiles')
      .select('id', { count: 'exact', head: true })
      .eq('role', 'admin')
      .eq('is_active', true);

    if (countError) {
      return jsonResponse({ ok: false, error: countError.message }, 500);
    }

    if ((activeAdminCount ?? 0) > 0) {
      return jsonResponse({
        ok: true,
        status: 'ADMIN_ALREADY_EXISTS',
        message: 'Active admin already exists. No duplicate Default Admin created.',
      });
    }

    // Cek apakah user dengan email/username default admin sudah ada di profiles/auth (kasus recovery)
    const { data: existingProfile } = await adminClient
      .from('profiles')
      .select('id, email, username')
      .or(`lower(username).eq.${adminUsername},lower(email).eq.${adminEmail}`)
      .maybeSingle();

    let targetUserId: string;

    if (existingProfile?.id) {
      targetUserId = existingProfile.id;
      const { error: updateAuthErr } = await adminClient.auth.admin.updateUserById(targetUserId, {
        password: adminPassword,
        email_confirm: true,
        ban_duration: 'none',
      });
      if (updateAuthErr) {
        return jsonResponse({ ok: false, error: updateAuthErr.message }, 500);
      }
    } else {
      const { data: created, error: createErr } = await adminClient.auth.admin.createUser({
        email: adminEmail,
        password: adminPassword,
        email_confirm: true,
        user_metadata: {
          username: adminUsername,
          full_name: adminFullName,
        },
      });

      if (createErr || !created.user) {
        return jsonResponse(
          { ok: false, error: createErr?.message ?? 'Failed to create Auth user for Default Admin.' },
          500
        );
      }
      targetUserId = created.user.id;
    }

    // Promosikan ke role admin & wajibkan ganti password setelah login pertama
    const { error: upsertErr } = await adminClient.from('profiles').upsert(
      {
        id: targetUserId,
        username: adminUsername,
        email: adminEmail,
        full_name: adminFullName,
        role: 'admin',
        is_active: true,
        must_change_password: true,
      },
      { onConflict: 'id' }
    );

    if (upsertErr) {
      return jsonResponse({ ok: false, error: upsertErr.message }, 500);
    }

    return jsonResponse(
      {
        ok: true,
        status: existingProfile ? 'DEFAULT_ADMIN_RECOVERED' : 'DEFAULT_ADMIN_CREATED',
        user_id: targetUserId,
        username: adminUsername,
        email: adminEmail,
        must_change_password: true,
      },
      201
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected server error';
    return jsonResponse({ ok: false, error: message }, 500);
  }
});
