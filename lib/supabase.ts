import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!url || !key) {
  throw new Error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. " +
      "Add them to .env.local locally and to Vercel Environment Variables.",
  );
}

// Public publishable key only. Every write goes through a security definer function.
export const supabase = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});
