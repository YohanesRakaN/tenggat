"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { MiniRuler } from "@/components/charts/ruler";
import { useReveal } from "@/hooks/use-animations";
import { useApp } from "@/hooks/use-app";
import { diffDays, formatDateRange, formatOffset } from "@/lib/dates";
import { EVENT_STATUS, picLabel } from "@/lib/labels";

export function EventCards({ events, tasks }) {
  const { today } = useApp();
  const scope = useReveal();
  return (
    <ul ref={scope} className="flex flex-col gap-4">
      {events.map((event) => {
        const own = tasks.filter((t) => t.event_id === event.id);
        const late = own.filter((t) => t.late).length;
        const status = EVENT_STATUS[event.status];
        return (
          <li key={event.id} data-reveal className="relative rounded-md border bg-card p-4 hover:border-input lg:px-6">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-heading text-xl font-semibold">
                <Link href={`/event/${event.id}`} className="outline-none after:absolute after:inset-0 after:rounded-md focus-visible:after:ring-3 focus-visible:after:ring-ring/50">{event.name}</Link>
              </h2>
              <Badge variant={status.variant}>{status.label}</Badge>
              {late > 0 && <Badge variant="danger">{late} terlambat</Badge>}
            </div>
            <p className="mt-1 text-sm text-muted-foreground tabular-nums">
              {formatDateRange(event.start_date, event.end_date)} ({formatOffset(diffDays(event.start_date, today))}) · PIC: {picLabel(event.pic)} · {own.filter((t) => t.status === "done").length} dari {own.length} tugas selesai
            </p>
            {(event.status === "planned" || event.status === "ongoing") && <div className="mt-2"><MiniRuler event={event} tasks={own} today={today} /></div>}
          </li>
        );
      })}
    </ul>
  );
}
