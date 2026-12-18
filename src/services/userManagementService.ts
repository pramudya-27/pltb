import { supabase } from '@/lib/supabase';
import type { UserProfile, UserRole } from '@/types/auth';

/**
 * Mengambil daftar seluruh akun pengguna dari public.profiles.
 * Kebijakan RLS hanya mengizinkan Admin aktif untuk membaca seluruh profil.
 */
export async function listAllProfiles(): Promise<UserProfile[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, username, email, full_name, role, is_active, must_change_password, created_at, updated_at')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data as UserProfile[] | null) ?? [];
}

export type AdminUserActionPayload =
  | { action: 'set_role'; targetUserId: string; role: UserRole }
  | { action: 'set_active'; targetUserId: string; isActive: boolean }
  | { action: 'delete_user'; targetUserId: string };

/**
 * Memanggil Edge Function admin-manage-users (validasi JWT Admin & proteksi Admin terakhir di server).
 */
export async function invokeAdminManageUsers(payload: AdminUserActionPayload): Promise<void> {
  const { data, error } = await supabase.functions.invoke('admin-manage-users', {
    body: payload,
  });

  if (error) {
    throw new Error(error.message || 'Gagal menjalankan operasi manajemen pengguna.');
  }

  const parsed = data as { ok?: boolean; error?: string } | null;
  if (parsed && parsed.ok === false) {
    throw new Error(parsed.error || 'Operasi ditolak oleh server.');
  }
}
