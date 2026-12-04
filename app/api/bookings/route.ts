import { randomUUID } from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { SESSION_COOKIE, isSessionToken } from "@/lib/session";
export const dynamic = "force-dynamic";
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }

  // Reuse this browser's session, or start a new one
  const jar = await cookies();
  const existing = jar.get(SESSION_COOKIE)?.value;
  const token = isSessionToken(existing) ? existing : randomUUID();

  const { data, error } = await supabase.rpc("create_booking", {
    p_court_id: body.courtId ?? null,
    p_coach_id: body.coachId ?? null,
    p_package_code: body.packageCode ?? null,
    p_booking_type: body.bookingType,
    p_starts_at: body.startsAt,
    p_duration_min: body.durationMin,
    p_full_name: body.fullName ?? "",
    p_phone: body.phone ?? "",
    p_session_token: token,
  });

  if (error) {
    // Postgres errors from the function arrive as the raised code, e.g. "slot_taken"
    return NextResponse.json({ error: error.message.trim() }, { status: 400 });
  }

  const booking = Array.isArray(data) ? data[0] : data;
  const res = NextResponse.json({ booking });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return res;
}
