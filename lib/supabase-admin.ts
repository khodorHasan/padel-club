import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  throw new Error(
    "Missing SUPABASE_SERVICE_ROLE_KEY. Server-only; never prefix with NEXT_PUBLIC_.",
  );
}

if (key.startsWith("sb_publishable_")) {
  throw new Error(
    "SUPABASE_SERVICE_ROLE_KEY contains the publishable key. Use the Secret key from Project Settings → API Keys.",
  );
}

// Server-side only. Never import this from a "use client" file.
export const supabaseAdmin = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});
