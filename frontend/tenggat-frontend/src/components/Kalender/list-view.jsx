"use client";

import { EmptyState } from "@/components/feedback/states";
import { formatDate, formatMonth, monthOf } from "@/lib/dates";
import { ItemRow } from "./item-row";

export function ListView({ items }) {
  const months = [...new Set(items.map((i) => monthOf(i.start)))];
  if (months.length === 0) return <EmptyState title="Tidak ada event atau deadline">Ubah saringan, atau buat event di periode ini.</EmptyState>;
  return months.map((m) => {
    const dates = [...new Set(items.filter((i) => monthOf(i.start) === m).map((i) => i.start))];
    return (
      <section key={m} className="flex flex-col gap-2">
        <h2 className="font-heading text-xl font-semibold">{formatMonth(m)}</h2>
        <div className="divide-y rounded-md border bg-card">
          {dates.map((d) => (
            <div key={d} className="sm:flex">
              <h3 className="w-32 shrink-0 px-4 pt-3 text-xs font-semibold text-muted-foreground tabular-nums sm:py-4">{formatDate(d)}</h3>
              <ul className="min-w-0 flex-1 divide-y">{items.filter((i) => i.start === d).map((i) => <ItemRow key={i.key} item={i} />)}</ul>
            </div>
          ))}
        </div>
      </section>
    );
  });
}
