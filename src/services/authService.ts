import { supabase } from '@/lib/supabase';
import type { AuthActionResult, LoginPayload, RegisterPayload, UserProfile } from '@/types/auth';

/**
 * Mengambil profil lengkap pengguna dari public.profiles (role ditetapkan DB).
 */
export async function fetchUserProfile(userId: string): Promise<UserProfile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, username, email, full_name, role, is_active, must_change_password, created_at, updated_at')
    .eq('id', userId)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return data as UserProfile;
}

/**
 * Login menggunakan Username atau Email + Password melalui Supabase Auth.
 * Menolak akun yang dinonaktifkan Admin (is_active === false).
 */
export async function loginWithUsernameOrEmail({
  identifier,
  password,
}: LoginPayload): Promise<{ ok: true; profile: UserProfile } | { ok: false; error: string }> {
  const cleanedIdentifier = identifier.trim();
  if (!cleanedIdentifier || !password) {
    return { ok: false, error: 'Username/Email dan password wajib diisi.' };
  }

  let resolvedEmail = cleanedIdentifier;

  // Resolusi username -> email lewat SECURITY DEFINER RPC (bekerja sebelum login)
  const { data: rpcRows, error: rpcError } = await supabase.rpc('resolve_login_email', {
    p_identifier: cleanedIdentifier,
  });

  if (!rpcError && Array.isArray(rpcRows) && rpcRows.length > 0) {
    const match = rpcRows[0] as { email?: string; is_active?: boolean };
    if (match.is_active === false) {
      return { ok: false, error: 'Akun Anda dinonaktifkan oleh Admin.' };
    }
    if (match.email) {
      resolvedEmail = match.email;
    }
  } else if (!cleanedIdentifier.includes('@')) {
    return { ok: false, error: 'Username tidak ditemukan atau akun tidak aktif.' };
  }

  const { data: authData, error: signInError } = await supabase.auth.signInWithPassword({
    email: resolvedEmail,
    password,
  });

  if (signInError || !authData.user) {
    return {
      ok: false,
      error: signInError?.message || 'Username/Email atau password salah.',
    };
  }

  const profile = await fetchUserProfile(authData.user.id);
  if (!profile) {
    await supabase.auth.signOut();
    return { ok: false, error: 'Profil pengguna tidak ditemukan di database.' };
  }

  if (!profile.is_active) {
    await supabase.auth.signOut();
    return { ok: false, error: 'Akun Anda sedang dinonaktifkan oleh Admin.' };
  }

  return { ok: true, profile };
}

/**
 * Registrasi mandiri pengguna baru.
 * PENTING: Role TIDAK PERNAH dikirim atau dipercaya dari frontend — trigger DB handle_new_user() selalu menetapkan role 'user'.
 */
export async function registerUser({
  fullName,
  username,
  email,
  password,
}: RegisterPayload): Promise<AuthActionResult> {
  const cleanName = fullName.trim();
  const cleanUsername = username.trim().toLowerCase();
  const cleanEmail = email.trim().toLowerCase();

  if (cleanName.length < 2) {
    return { ok: false, message: 'Nama lengkap minimal 2 karakter.' };
  }
  if (!/^[a-z0-9._-]{3,24}$/.test(cleanUsername)) {
    return {
      ok: false,
      message: 'Username 3–24 karakter dan hanya boleh huruf kecil, angka, titik, garis bawah, atau tanda hubung.',
    };
  }
  if (!cleanEmail.includes('@')) {
    return { ok: false, message: 'Format email tidak valid.' };
  }
  if (password.length < 8) {
    return { ok: false, message: 'Password minimal 8 karakter.' };
  }

  const { data, error } = await supabase.auth.signUp({
    email: cleanEmail,
    password,
    options: {
      data: {
        full_name: cleanName,
        username: cleanUsername,
      },
    },
  });

  if (error) {
    return { ok: false, message: error.message };
  }

  // Jika Supabase mengaktifkan email confirmation, session bernilai null sampai email diverifikasi
  const needsEmailConfirmation = !data.session;
  return {
    ok: true,
    needsEmailConfirmation,
  };
}

/**
 * Mengganti password pengguna saat ini & menonaktifkan flag must_change_password setelah login pertama Admin default.
 */
export async function updateOwnPassword(
  userId: string,
  newPassword: string
): Promise<AuthActionResult> {
  if (newPassword.length < 8) {
    return { ok: false, message: 'Password baru minimal 8 karakter.' };
  }

  const { error: authErr } = await supabase.auth.updateUser({ password: newPassword });
  if (authErr) {
    return { ok: false, message: authErr.message };
  }

  const { error: profileErr } = await supabase
    .from('profiles')
    .update({ must_change_password: false })
    .eq('id', userId);

  if (profileErr) {
    return { ok: false, message: profileErr.message };
  }

  return { ok: true };
}

export async function logoutUser(): Promise<void> {
  await supabase.auth.signOut();
}
