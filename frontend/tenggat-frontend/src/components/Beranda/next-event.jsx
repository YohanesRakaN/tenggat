"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MiniRuler, rulerRange } from "@/components/charts/ruler";
import { useApp } from "@/hooks/use-app";
import { diffDays, formatDate, formatOffset, formatShortDate } from "@/lib/dates";
import { picLabel } from "@/lib/labels";
import { formatMoney } from "@/lib/money";

export function NextEvent({ event, tasks, budget }) {
  const { today } = useApp();
  const range = rulerRange(event, tasks, today);
  const edge = (iso) => `${formatOffset(diffDays(event.start_date, iso))} (${formatShortDate(iso)})`;
  const facts = [`PIC: ${picLabel(event.pic)}`, `${tasks.filter((t) => t.status === "done").length} dari ${tasks.length} tugas selesai`];
  facts.push(`Anggaran terpakai ${formatMoney(budget.actual)} dari ${formatMoney(budget.planned)}${budget.percent === null ? "" : ` (${budget.percent}%)`}`);
  return (
    <section data-reveal aria-label="Event terdekat" className="rounded-md border bg-card p-4 lg:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-xs font-medium text-muted-foreground">Event terdekat</p>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-heading text-xl font-semibold">{event.name}</h2>
            <Badge variant="soft" className="tabular-nums">{formatOffset(diffDays(event.start_date, today))} · {formatDate(event.start_date)}</Badge>
          </div>
          <p className="text-sm text-muted-foreground tabular-nums">{facts.join(" · ")}</p>
        </div>
        <Button asChild variant="outline"><Link href={`/event/${event.id}`}>Buka detail<ArrowRight aria-hidden="true" /></Link></Button>
      </div>
      <div className="mt-4 border-t pt-3">
        <MiniRuler event={event} tasks={tasks} today={today} />
        <div className="flex justify-between gap-2 text-xs font-medium text-muted-foreground tabular-nums">
          <span>{edge(range.start)}</span><span className="text-primary">Hari ini: {edge(today)}</span><span>{edge(range.end)}</span>
        </div>
      </div>
    </section>
  );
}
