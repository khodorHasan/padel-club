"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Clock, Wrench, RotateCcw } from "lucide-react";
import type { Court } from "@/lib/admin-data";
import { setCourtMaintenance } from "@/app/admin/courts/actions";

const statusStyle: Record<Court["status"], string> = {
  Open: "bg-lime/15 text-lime",
  "In use": "bg-brand-blue/30 text-white",
  Maintenance: "bg-red-500/15 text-red-400",
};

export default function CourtsManager({ courts }: { courts: Court[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [pendingCode, setPendingCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const toggle = (c: Court) => {
    const next = c.status !== "Maintenance";
    setError(null);
    setPendingCode(c.code);

    startTransition(async () => {
      try {
        await setCourtMaintenance(c.code, next);
        router.refresh();
      } catch (e) {
        setError(
          e instanceof Error ? e.message : "Could not update the court.",
        );
      } finally {
        setPendingCode(null);
      }
    });
  };

  const active = courts.filter((c) => c.status !== "Maintenance").length;
  const avgUtilization = courts.length
    ? Math.round(
        courts.reduce((sum, c) => sum + c.utilization, 0) / courts.length,
      )
    : 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-white/10 bg-surface p-4">
          <p className="text-xs text-white/55">Active courts</p>
          <p className="mt-2 text-xl font-bold">
            {active} of {courts.length}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-surface p-4">
          <p className="text-xs text-white/55">Avg utilization today</p>
          <p className="mt-2 text-xl font-bold">{avgUtilization}%</p>
        </div>
      </div>

      {error && <p className="text-xs text-red-400">{error}</p>}

      {courts.length === 0 && (
        <p className="rounded-2xl border border-white/10 bg-surface p-8 text-center text-sm text-white/50">
          No courts yet.
        </p>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {courts.map((c) => {
          const inMaintenance = c.status === "Maintenance";
          const busy = isPending && pendingCode === c.code;

          return (
            <article
              key={c.code}
              className="flex flex-col rounded-2xl border border-white/10 bg-surface p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold">{c.name}</h2>
                  <p className="mt-0.5 text-xs text-white/45">Court {c.code}</p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusStyle[c.status]}`}
                >
                  {c.status}
                </span>
              </div>

              <div className="mt-6">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-white/55">Utilization today</span>
                  <span className="font-semibold">{c.utilization}%</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-lime transition-all duration-700"
                    style={{ width: `${c.utilization}%` }}
                  />
                </div>
              </div>

              <p className="mt-5 flex items-center gap-2 text-xs text-white/55">
                <Clock className="size-3.5" />
                Next booking: {c.nextSlot}
              </p>

              <button
                type="button"
                disabled={busy}
                onClick={() => toggle(c)}
                className={`mt-6 inline-flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-semibold transition disabled:opacity-50 ${
                  inMaintenance
                    ? "border-lime/40 text-lime hover:bg-lime/10"
                    : "border-white/15 text-white/80 hover:border-red-400/60 hover:text-red-400"
                }`}
              >
                {inMaintenance ? (
                  <>
                    <RotateCcw className="size-3.5" />
                    {busy ? "Reopening…" : "Reopen court"}
                  </>
                ) : (
                  <>
                    <Wrench className="size-3.5" />
                    {busy ? "Saving…" : "Set to maintenance"}
                  </>
                )}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
