import { formatMoney } from "@/lib/money";
import { cn } from "@/lib/utils";
import { BudgetBar } from "./budget-bar";

export function BudgetSummary({ status, label = "Rencana" }) {
  const rows = [
    [label, status.planned, ""],
    [status.percent === null ? "Realisasi" : `Realisasi (${status.percent}%)`, status.actual, ""],
    ["Sisa anggaran", status.remaining, status.remaining < 0 ? "text-danger" : "text-success"],
  ];
  return (
    <div className="flex flex-col gap-3">
      <dl className="flex flex-col gap-2 text-sm tabular-nums">
        {rows.map(([name, value, tone]) => (
          <div key={name} className="flex justify-between gap-4">
            <dt className="text-muted-foreground">{name}</dt>
            <dd className={cn("font-medium", tone)}>{formatMoney(value)}</dd>
          </div>
        ))}
      </dl>
      <BudgetBar status={status} label={label} />
    </div>
  );
}
