"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { formatDateRange } from "@/lib/dates";
import { picLabel } from "@/lib/labels";
import { cn } from "@/lib/utils";

export function ItemRow({ item }) {
  return (
    <li className="flex items-center gap-3 px-4 py-2.5">
      <span aria-hidden="true" className={cn("h-9 w-1 shrink-0 rounded-sm", item.kind === "event" ? "bg-day-h" : item.late ? "bg-danger" : "bg-border")} />
      <div className="min-w-0 flex-1">
        <Link href={`/event/${item.eventId}`} className={cn("text-sm font-medium hover:text-primary hover:underline", item.cancelled && "line-through")}>{item.title}</Link>
        <p className="text-xs font-medium text-muted-foreground tabular-nums">
          {item.kind === "event"
            ? [formatDateRange(item.start, item.end), `PIC: ${picLabel(item.pic)}`].filter(Boolean).join(" · ")
            : `${item.eventName} · ${item.offset} · PIC: ${picLabel(item.pic)}`}
        </p>
      </div>
      {item.kind === "event" ? <Badge variant="soft">Event</Badge> : <Badge variant={item.late ? "danger" : item.done ? "success" : "neutral"}>{item.late ? "Terlambat" : item.done ? "Selesai" : "Deadline"}</Badge>}
      {item.conflict && <Badge variant="warning">Bentrok</Badge>}
    </li>
  );
}
