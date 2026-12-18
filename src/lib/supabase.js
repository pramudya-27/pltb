import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey);

// Hindari throw di level top-level agar UI & Splash Screen tetap tampil dan dapat menampilkan
// pesan konfigurasi yang jelas apabila Environment Variables (mis. di Netlify) belum diisi.
export const supabase = createClient(
  supabaseUrl || "https://placeholder-missing-env.supabase.co",
  supabasePublishableKey || "placeholder-missing-publishable-key",
  {
    auth: {
      persistSession: isSupabaseConfigured,
      autoRefreshToken: isSupabaseConfigured,
      detectSessionInUrl: isSupabaseConfigured,
    },
  }
);
