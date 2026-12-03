"use client";

import { motion } from "motion/react";

type RevenuePoint = { day: string; value: number };

export default function RevenueChart({ data }: { data: RevenuePoint[] }) {
  const max = Math.max(...data.map((d) => d.value));
  const total = data.reduce((sum, d) => sum + d.value, 0);

  return (
    <section className="rounded-2xl border border-white/10 bg-surface p-5 lg:col-span-2">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold">Revenue</h2>
          <p className="mt-1 text-xs text-white/50">Last 7 days</p>
        </div>
        <div className="text-right">
          <p className="text-xl font-bold">${total.toLocaleString("en-US")}</p>
          <p className="text-[11px] text-lime">Weekly total</p>
        </div>
      </div>

      <div className="mt-6 flex h-48 gap-3">
        {data.map((d, i) => {
          const pct = (d.value / max) * 100;
          const isMax = d.value === max;
          return (
            <div
              key={d.day}
              className="flex h-full flex-1 flex-col items-center gap-2"
            >
              <div className="relative w-full flex-1">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${pct}%` }}
                  transition={{
                    duration: 0.8,
                    delay: i * 0.06,
                    ease: "easeOut",
                  }}
                  title={`$${d.value.toLocaleString("en-US")}`}
                  className={`absolute inset-x-0 bottom-0 rounded-t-lg ${
                    isMax ? "bg-lime" : "bg-white/15"
                  }`}
                />
              </div>
              <span className="text-[11px] text-white/50">{d.day}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
