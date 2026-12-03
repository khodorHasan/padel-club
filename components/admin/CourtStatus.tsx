import type { Court } from "@/lib/admin-data";

const statusStyle: Record<Court["status"], string> = {
  Open: "bg-lime/15 text-lime",
  "In use": "bg-brand-blue/30 text-white",
  Maintenance: "bg-red-500/15 text-red-400",
};

export default function CourtStatus({ courts }: { courts: Court[] }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-surface p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Courts</h2>
        <span className="text-xs text-white/50">Utilization today</span>
      </div>

      <ul className="mt-5 space-y-5">
        {courts.map((c) => (
          <li key={c.code}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold">
                  {c.name} <span className="text-white/40">· {c.code}</span>
                </p>
                <p className="mt-0.5 text-[11px] text-white/50">
                  Next slot {c.nextSlot}
                </p>
              </div>
              <span
                className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusStyle[c.status]}`}
              >
                {c.status}
              </span>
            </div>

            <div className="mt-3 flex items-center gap-3">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-lime"
                  style={{ width: `${c.utilization}%` }}
                />
              </div>
              <span className="w-10 text-right text-xs font-semibold">
                {c.utilization}%
              </span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
