import type { LucideIcon } from "lucide-react";
import { TrendingDown, TrendingUp } from "lucide-react";

type StatCardProps = {
  label: string;
  value: string;
  delta: string;
  positive: boolean;
  icon: LucideIcon;
};

export default function StatCard({
  label,
  value,
  delta,
  positive,
  icon: Icon,
}: StatCardProps) {
  const Trend = positive ? TrendingUp : TrendingDown;

  return (
    <div className="rounded-2xl border border-white/10 bg-surface p-4 md:p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs text-white/55">{label}</span>
        <span className="grid size-8 place-items-center rounded-full bg-lime/10 text-lime">
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-3 text-2xl font-bold tracking-tight md:text-3xl">
        {value}
      </p>
      <p
        className={`mt-2 flex items-center gap-1 text-[11px] font-medium ${
          positive ? "text-lime" : "text-red-400"
        }`}
      >
        <Trend className="size-3" />
        {delta}
      </p>
    </div>
  );
}
