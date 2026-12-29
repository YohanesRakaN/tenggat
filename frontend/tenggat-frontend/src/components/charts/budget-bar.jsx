"use client";

import { Badge } from "@/components/ui/badge";
import { useBarMotion } from "@/hooks/use-animations";
import { cn } from "@/lib/utils";

const COLORS = { ok: "bg-primary", warning: "bg-warning", over: "bg-danger" };

export function BudgetBar({ status, label }) {
  // Rencana 0 dengan realisasi berarti sudah melebihi, jadi batang penuh.
  const ratio = status.planned > 0 ? Math.min(status.actual / status.planned, 1) : status.actual > 0 ? 1 : 0;
  const ref = useBarMotion(ratio);
  return (
    <div
      role="progressbar" aria-label={label} aria-valuenow={Math.round(ratio * 100)} aria-valuemin={0} aria-valuemax={100}
      aria-valuetext={status.percent === null ? "Tanpa rencana" : `${status.percent}% terpakai`}
      className="h-2 overflow-hidden rounded-sm border bg-muted"
    >
      <div ref={ref} style={{ transform: "scaleX(0)" }} className={cn("h-full origin-left", COLORS[status.level])} />
    </div>
  );
}

export function BudgetBadge({ status }) {
  if (status.level === "over") return <Badge variant="danger">Melebihi anggaran</Badge>;
  if (status.level === "warning") return <Badge variant="warning">Anggaran {status.percent}%</Badge>;
  return null;
}
