"use client";

import { TriangleAlert } from "lucide-react";
import { formatDateRange } from "@/lib/dates";

export function ConflictNotice({ conflicts }) {
  if (conflicts.length === 0) return null;
  return (
    <div role="status" className="flex gap-2 rounded-md bg-warning-soft p-3 text-sm text-warning">
      <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <div>
        <p className="font-medium">Bentrok dengan event lain. Anda tetap bisa menyimpan.</p>
        <ul className="mt-1">
          {conflicts.map((c) => (
            <li key={c.event.id}>{c.event.name}, {formatDateRange(c.event.start_date, c.event.end_date)}: {c.reasons.join(" dan ")} sama</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
