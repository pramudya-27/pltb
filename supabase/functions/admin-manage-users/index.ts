import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { corsHeaders, jsonResponse } from '../_shared/cors.ts';
import { requireActiveAdmin } from '../_shared/supabaseAdmin.ts';

type AdminActionBody =
  | { action: 'set_role'; targetUserId: string; role: 'admin' | 'user' }
  | { action: 'set_active'; targetUserId: string; isActive: boolean }
  | { action: 'delete_user'; targetUserId: string };

/**
 * Edge Function: admin-manage-users
 * Hanya dapat diakses Admin aktif dengan Bearer JWT yang valid.
 * Menjaga:
 * - Admin tidak dapat menghapus / menonaktifkan / menurunkan dirinya sendiri.
 * - Admin aktif terakhir tidak dapat dihapus, dinonaktifkan, atau diturunkan menjadi User.
 * - Penghapusan akun dilakukan penuh pada Auth (auth.admin.deleteUser -> cascade profiles).
 */
serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'Method not allowed' }, 405);
  }

  const authCheck = await requireActiveAdmin(req);
  if (!authCheck.ok) {
    return jsonResponse({ ok: false, error: authCheck.error }, authCheck.status);
  }

  const { adminClient, callerUserId } = authCheck.ctx;

  let body: AdminActionBody;
  try {
    body = (await req.json()) as AdminActionBody;
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400);
  }

  const targetUserId = body?.targetUserId;
  if (!targetUserId || typeof targetUserId !== 'string') {
    return jsonResponse({ ok: false, error: 'Missing targetUserId.' }, 400);
  }

  // Ambil target profile saat ini
  const { data: targetProfile, error: targetErr } = await adminClient
    .from('profiles')
    .select('id, username, email, role, is_active')
    .eq('id', targetUserId)
    .single();

  if (targetErr || !targetProfile) {
    return jsonResponse({ ok: false, error: 'Target user not found.' }, 404);
  }

  // Hitung admin aktif selain target
  const { count: otherActiveAdminCount, error: countErr } = await adminClient
    .from('profiles')
    .select('id', { count: 'exact', head: true })
    .eq('role', 'admin')
    .eq('is_active', true)
    .neq('id', targetUserId);

  if (countErr) {
    return jsonResponse({ ok: false, error: countErr.message }, 500);
  }

  const hasReplacementAdmin = (otherActiveAdminCount ?? 0) >= 1;
  const targetIsActiveAdmin = targetProfile.role === 'admin' && targetProfile.is_active === true;

  if (body.action === 'set_role') {
    if (body.role !== 'admin' && body.role !== 'user') {
      return jsonResponse({ ok: false, error: 'Invalid role. Must be admin or user.' }, 400);
    }

    if (targetUserId === callerUserId && body.role === 'user') {
      return jsonResponse(
        { ok: false, error: 'Admin tidak dapat menurunkan role akunnya sendiri.' },
        400
      );
    }

    if (targetIsActiveAdmin && body.role === 'user' && !hasReplacementAdmin) {
      return jsonResponse(
        { ok: false, error: 'Admin aktif terakhir tidak dapat diturunkan sebelum ada Admin pengganti.' },
        409
      );
    }

    const { error: updateErr } = await adminClient
      .from('profiles')
      .update({ role: body.role })
      .eq('id', targetUserId);

    if (updateErr) {
      return jsonResponse({ ok: false, error: updateErr.message }, 400);
    }

    return jsonResponse({ ok: true, action: 'set_role', targetUserId, role: body.role });
  }

  if (body.action === 'set_active') {
    const nextActive = Boolean(body.isActive);

    if (targetUserId === callerUserId && !nextActive) {
      return jsonResponse(
        { ok: false, error: 'Admin tidak dapat menonaktifkan akunnya sendiri.' },
        400
      );
    }

    if (targetIsActiveAdmin && !nextActive && !hasReplacementAdmin) {
      return jsonResponse(
        { ok: false, error: 'Admin aktif terakhir tidak dapat dinonaktifkan sebelum ada Admin pengganti.' },
        409
      );
    }

    // Sinkronkan ban status di Supabase Auth agar token baru tidak diterbitkan untuk akun nonaktif
    const { error: authBanErr } = await adminClient.auth.admin.updateUserById(targetUserId, {
      ban_duration: nextActive ? 'none' : '876000h',
    });

    if (authBanErr) {
      return jsonResponse({ ok: false, error: authBanErr.message }, 500);
    }

    const { error: updateErr } = await adminClient
      .from('profiles')
      .update({ is_active: nextActive })
      .eq('id', targetUserId);

    if (updateErr) {
      return jsonResponse({ ok: false, error: updateErr.message }, 400);
    }

    return jsonResponse({ ok: true, action: 'set_active', targetUserId, isActive: nextActive });
  }

  if (body.action === 'delete_user') {
    if (targetUserId === callerUserId) {
      return jsonResponse(
        { ok: false, error: 'Admin tidak dapat menghapus akunnya sendiri secara langsung.' },
        400
      );
    }

    if (targetIsActiveAdmin && !hasReplacementAdmin) {
      return jsonResponse(
        { ok: false, error: 'Admin aktif terakhir tidak dapat dihapus sebelum ada Admin pengganti.' },
        409
      );
    }

    const { error: deleteErr } = await adminClient.auth.admin.deleteUser(targetUserId);
    if (deleteErr) {
      return jsonResponse({ ok: false, error: deleteErr.message }, 400);
    }

    return jsonResponse({ ok: true, action: 'delete_user', targetUserId });
  }

  return jsonResponse({ ok: false, error: 'Unsupported action.' }, 400);
});
