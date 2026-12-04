import Image from "next/image";
import Link from "next/link";
import { cookies } from "next/headers";
import { ArrowLeft } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { SESSION_COOKIE, isSessionToken } from "@/lib/session";
import AccountNav from "@/components/AccountNav";
export const dynamic = "force-dynamic";

const GLASS = "border border-white/15 bg-black/40 backdrop-blur-md";

type AccountRow = {
  full_name: string;
  phone: string;
  reference: string;
  court_name: string | null;
  coach_name: string | null;
  booking_type: string;
  starts_at: string;
  ends_at: string;
  amount: number;
  status: string;
};

const dateLabel = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "Asia/Beirut",
  });

const timeLabel = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Beirut",
  });

export default async function AccountPage() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;

  let rows: AccountRow[] = [];
  if (isSessionToken(token)) {
    const { data } = await supabase.rpc("get_my_account", {
      p_session_token: token,
    });
    rows = (data ?? []) as AccountRow[];
  }

  const me = rows[0];
  const surname = me ? me.full_name.trim().split(/\s+/).slice(-1)[0] : null;

  return (
    <main className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col overflow-hidden bg-ink">
      <Image
        src="/court-1.webp"
        alt=""
        fill
        priority
        sizes="(max-width: 448px) 100vw, 448px"
        className="object-cover object-center"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/60 to-black/85" />

      <div className="relative z-10 flex min-h-dvh flex-col px-5 pt-[max(env(safe-area-inset-top),1.25rem)] pb-28">
        <header className="flex items-center justify-between">
          <Link
            href="/"
            aria-label="Back"
            className={`grid size-10 place-items-center rounded-full transition hover:border-white/60 ${GLASS}`}
          >
            <ArrowLeft className="size-4" />
          </Link>
          <p className="font-display text-xs uppercase tracking-[0.25em]">
            Account
          </p>
          <span className="size-10" />
        </header>

        {me ? (
          <>
            <section className={`mt-6 rounded-2xl p-5 ${GLASS}`}>
              <p className="text-[11px] uppercase tracking-wider text-white/55">
                Surname
              </p>
              <p className="mt-1 text-lg font-semibold">{surname}</p>
              <p className="mt-4 text-[11px] uppercase tracking-wider text-white/55">
                Phone
              </p>
              <p className="mt-1 text-lg font-semibold">{me.phone}</p>
            </section>

            <section className="mt-6">
              <h2 className="mb-3 text-sm font-medium">Booking history</h2>
              <div className="space-y-3">
                {rows.map((r) => (
                  <article
                    key={r.reference}
                    className={`rounded-2xl p-4 ${GLASS}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-semibold">
                        {r.court_name ?? r.coach_name ?? "Session"}
                      </p>
                      <span className="rounded-full border border-white/25 px-2 py-0.5 text-[10px] capitalize text-white/80">
                        {r.status}
                      </span>
                    </div>
                    <p className="mt-3 text-xs text-white/75">
                      {dateLabel(r.starts_at)} · {timeLabel(r.starts_at)} –{" "}
                      {timeLabel(r.ends_at)}
                    </p>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-white/55">
                      <span>{r.reference}</span>
                      <span>${Number(r.amount).toFixed(2)}</span>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </>
        ) : (
          <p className="mt-10 text-center text-sm text-white/70">
            No bookings yet. Book a court and your history will show here.
          </p>
        )}
      </div>
      <AccountNav />
    </main>
  );
}
