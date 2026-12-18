import * as React from 'react';
import type { Session } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import {
  fetchUserProfile,
  loginWithUsernameOrEmail,
  logoutUser,
  registerUser,
  updateOwnPassword,
} from '@/services/authService';
import type {
  AuthActionResult,
  LoginPayload,
  RegisterPayload,
  UserProfile,
  UserRole,
} from '@/types/auth';

interface AuthContextValue {
  session: Session | null;
  profile: UserProfile | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  authError: string | null;
  login: (payload: LoginPayload) => Promise<{ ok: boolean; error?: string; role?: UserRole }>;
  register: (payload: RegisterPayload) => Promise<AuthActionResult>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  changePassword: (newPassword: string) => Promise<AuthActionResult>;
}

const AuthContext = React.createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = React.useState<Session | null>(null);
  const [profile, setProfile] = React.useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = React.useState<boolean>(true);
  const [authError, setAuthError] = React.useState<string | null>(null);

  const syncSessionAndProfile = React.useCallback(async (nextSession: Session | null) => {
    setSession(nextSession);

    if (!nextSession?.user?.id) {
      setProfile(null);
      setAuthError(null);
      return;
    }

    const fetched = await fetchUserProfile(nextSession.user.id);
    if (!fetched) {
      setProfile(null);
      return;
    }

    if (!fetched.is_active) {
      await logoutUser();
      setSession(null);
      setProfile(null);
      setAuthError('Akun Anda dinonaktifkan oleh Admin.');
      return;
    }

    setProfile(fetched);
    setAuthError(null);
  }, []);

  React.useEffect(() => {
    let active = true;

    async function initAuth() {
      if (!isSupabaseConfigured) {
        if (active) {
          setAuthError(
            'Konfigurasi Supabase belum lengkap: tambahkan VITE_SUPABASE_URL dan VITE_SUPABASE_PUBLISHABLE_KEY di Environment Variables lalu deploy ulang.'
          );
          setIsLoading(false);
        }
        return;
      }

      try {
        const result = await Promise.race([
          supabase.auth.getSession(),
          new Promise<never>((_, reject) =>
            window.setTimeout(() => reject(new Error('Auth session check timeout')), 6000)
          ),
        ]);

        if (active) {
          await syncSessionAndProfile(result.data.session ?? null);
        }
      } catch (err) {
        if (active) {
          setAuthError(err instanceof Error ? err.message : 'Gagal memeriksa sesi login.');
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void initAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      void syncSessionAndProfile(nextSession).finally(() => {
        if (active) setIsLoading(false);
      });
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [syncSessionAndProfile]);

  const login = React.useCallback(
    async (payload: LoginPayload) => {
      setAuthError(null);
      const res = await loginWithUsernameOrEmail(payload);
      if (!res.ok) {
        setAuthError(res.error);
        return { ok: false, error: res.error };
      }
      setProfile(res.profile);
      const { data } = await supabase.auth.getSession();
      setSession(data.session ?? null);
      return { ok: true, role: res.profile.role };
    },
    []
  );

  const register = React.useCallback(async (payload: RegisterPayload) => {
    setAuthError(null);
    return registerUser(payload);
  }, []);

  const logout = React.useCallback(async () => {
    await logoutUser();
    setSession(null);
    setProfile(null);
    setAuthError(null);
  }, []);

  const refreshProfile = React.useCallback(async () => {
    if (!session?.user?.id) return;
    const latest = await fetchUserProfile(session.user.id);
    if (latest) {
      if (!latest.is_active) {
        await logout();
        return;
      }
      setProfile(latest);
    }
  }, [session?.user?.id, logout]);

  const changePassword = React.useCallback(
    async (newPassword: string): Promise<AuthActionResult> => {
      if (!session?.user?.id) {
        return { ok: false, message: 'Sesi tidak valid.' };
      }
      const res = await updateOwnPassword(session.user.id, newPassword);
      if (res.ok) {
        await refreshProfile();
      }
      return res;
    },
    [session?.user?.id, refreshProfile]
  );

  const isAuthenticated = Boolean(session?.user && profile && profile.is_active);
  const role: UserRole | null = isAuthenticated && profile ? profile.role : null;
  const isAdmin = role === 'admin';

  const value = React.useMemo<AuthContextValue>(
    () => ({
      session,
      profile,
      role,
      isAuthenticated,
      isAdmin,
      isLoading,
      authError,
      login,
      register,
      logout,
      refreshProfile,
      changePassword,
    }),
    [
      session,
      profile,
      role,
      isAuthenticated,
      isAdmin,
      isLoading,
      authError,
      login,
      register,
      logout,
      refreshProfile,
      changePassword,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = React.useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
