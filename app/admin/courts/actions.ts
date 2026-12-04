"use server";

import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function setCourtMaintenance(code: string, maintenance: boolean) {
  if (!/^C\d+$/.test(code)) throw new Error("invalid_court");

  const { error } = await supabaseAdmin
    .from("courts")
    .update({ status: maintenance ? "maintenance" : "open" })
    .eq("code", code);

  if (error) throw new Error(error.message);

  // Refresh the admin page and the public booking page
  revalidatePath("/admin/courts");
  revalidatePath("/");
}
