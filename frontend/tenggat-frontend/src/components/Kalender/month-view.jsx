"use client";

import { TriangleAlert } from "lucide-react";
import { useApp } from "@/hooks/use-app";
import { formatDate, monthGrid, monthOf, WEEKDAYS } from "@/lib/dates";
import { cn } from "@/lib/utils";

const MAX_VISIBLE = 3;

const tone = (item) => {
  if (item.kind === "event") return item.cancelled ? "border bg-muted text-muted-foreground line-through" : "bg-primary text-primary-foreground";
  if (item.done) return "bg-success-soft text-success";
  return item.late ? "bg-danger-soft text-danger" : "border bg-card text-foreground";
};

export function MonthView({ month, items, onOpenDay }) {
  const { today } = useApp();
  return (
    <div className="overflow-hidden rounded-md border bg-card">
      <div aria-hidden="true" className="grid grid-cols-7 border-b bg-muted text-center text-xs font-medium text-muted-foreground">
        {WEEKDAYS.map((d) => <span key={d} className="py-2">{d}</span>)}
      </div>
      <ol className="-mb-px grid grid-cols-7">
        {monthGrid(month).map((iso) => {
          const list = items.filter((i) => i.start <= iso && i.end >= iso);
          const outside = monthOf(iso) !== month;
          return (
            <li key={iso} className={cn("min-w-0 border-b not-nth-[7n]:border-r", outside && "bg-muted")}>
              <button
                type="button" disabled={list.length === 0} onClick={() => onOpenDay(iso)}
                aria-label={`${formatDate(iso)}, ${list.length} item`} aria-current={iso === today ? "date" : undefined}
                className="flex h-16 w-full flex-col gap-1 p-1 text-left outline-none hover:bg-primary-soft/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset disabled:hover:bg-transparent sm:h-30 sm:p-1.5"
              >
                <span className={cn("grid size-6 shrink-0 place-items-center rounded-sm text-xs font-medium tabular-nums", iso === today ? "bg-primary text-primary-foreground" : outside && "text-muted-foreground")}>{Number(iso.slice(8))}</span>
                <span className="hidden w-full flex-col gap-0.5 sm:flex">
                  {list.slice(0, MAX_VISIBLE - (list.length > MAX_VISIBLE ? 1 : 0)).map((i) => (
                    <span key={i.key} className={cn("flex items-center gap-1 rounded-sm px-1 text-xs leading-5", tone(i))}>
                      {i.conflict && <TriangleAlert className="size-3 shrink-0" />}<span className="truncate">{i.title}</span>
                    </span>
                  ))}
                  {list.length > MAX_VISIBLE && <span className="px-1 text-xs text-muted-foreground">{list.length - MAX_VISIBLE + 1} lainnya</span>}
                </span>
                <span className="flex flex-wrap gap-0.5 sm:hidden">
                  {list.slice(0, 4).map((i) => <span key={i.key} className={cn("size-2 rounded-xs", i.kind === "event" ? "bg-day-h" : i.late ? "bg-danger" : i.done ? "bg-success" : "bg-input")} />)}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
