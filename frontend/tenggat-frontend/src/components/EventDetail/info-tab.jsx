import { Panel } from "@/components/layout/page-header";
import { formatDateRange } from "@/lib/dates";
import { picLabel } from "@/lib/labels";
import { formatMoney } from "@/lib/money";

export function InfoTab({ event }) {
  const rows = [
    ["Periode", event.period], ["Tanggal", formatDateRange(event.start_date, event.end_date)],
    ["Lokasi", event.location || "Belum ditentukan"], ["PIC", picLabel(event.pic)], ["Anggaran", formatMoney(event.budget)],
  ];
  return (
    <div className="pt-6">
      <Panel aria-label="Info event">
        <dl className="divide-y text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="grid gap-1 px-4 py-3 sm:grid-cols-[160px_1fr] lg:px-6">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="max-w-prose break-words tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </Panel>
    </div>
  );
}
