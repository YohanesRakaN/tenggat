"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MiniRuler, rulerRange } from "@/components/charts/ruler";
import { ConflictNotice } from "@/components/feedback/conflict-notice";
import { DialogForm, FormDialog } from "@/components/forms/form";
import { useConflicts } from "@/hooks/use-events";
import { useApp } from "@/hooks/use-app";
import { useReschedule } from "@/hooks/use-reschedule";
import { addDays, diffDays, formatDate, formatOffset, formatShortDate, offsetLabel } from "@/lib/dates";
import { cn } from "@/lib/utils";

const signed = (days) => `${days > 0 ? "+" : "-"}${Math.abs(days)} hari`;

function RowNote({ row, delta }) {
  if (!row.moves) return <Badge variant="neutral">Selesai · tidak bergeser</Badge>;
  if (row.isLate) return <Badge variant="danger">Sudah lewat</Badge>;
  if (row.wasLate) return <Badge variant="success">Pulih · tidak terlambat</Badge>;
  return <span className="text-xs text-muted-foreground">{delta === 0 ? "Belum bergeser" : `Bergeser ${signed(delta)}`}</span>;
}

function RescheduleForm({ event, tasks, onClose }) {
  const { today } = useApp();
  const { preview, save } = useReschedule(event, tasks);
  const [date, setDate] = useState(event.start_date);
  // Tanggal kosong atau setengah diketik tidak menggerakkan pratinjau.
  const valid = /^[1-9]\d{3}-\d{2}-\d{2}$/.test(date);
  const plan = preview(valid && date >= addDays(event.start_date, -800) && date <= addDays(event.start_date, 800) ? date : event.start_date);
  const moved = { ...event, start_date: plan.start_date, end_date: plan.end_date };
  const conflicts = useConflicts(plan.delta === 0 ? { ...moved, status: "cancelled" } : moved);
  const newTasks = plan.rows.map((r) => ({
    ...r.task, due_date: r.new_due_date, late: r.isLate, status: r.wasLate && !r.isLate && r.moves ? "recovered" : r.task.status,
  }));
  const a = rulerRange(event, tasks, today);
  const b = rulerRange(moved, newTasks, today);
  const range = { start: a.start < b.start ? a.start : b.start, end: a.end > b.end ? a.end : b.end };
  const error = valid ? null : "Pilih tanggal.";
  const fixedCount = plan.rows.length - plan.movedCount;

  const submit = (e) => {
    e.preventDefault();
    if (error || plan.delta === 0) return;
    save.mutate(plan.start_date, { onSuccess: onClose });
  };

  return (
    <DialogForm
      onSubmit={submit} onCancel={onClose} pending={save.isPending} disabled={Boolean(error) || plan.delta === 0}
      submitLabel={plan.movedCount ? `Geser ${plan.movedCount} tugas` : "Geser event"}
      note={`${plan.movedCount} tugas akan bergeser · ${fixedCount} tugas tetap`}
    >
      <div className="flex flex-wrap items-end gap-x-4 gap-y-3 border-b pb-4 tabular-nums">
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-muted-foreground">Tanggal lama</span>
          <span className="flex h-11 items-center rounded-md border bg-muted px-3 text-muted-foreground">
            {formatDate(event.start_date)} ({formatOffset(diffDays(event.start_date, today))})
          </span>
        </div>
        <ArrowRight className="mb-3 size-5 text-muted-foreground max-sm:hidden" aria-hidden="true" />
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="new-date" className="text-xs">Tanggal baru</Label>
          <Input
            id="new-date" type="date" className="w-44 font-medium" value={date}
            aria-invalid={error ? true : undefined} aria-describedby="new-date-note" onChange={(e) => setDate(e.target.value)}
          />
        </div>
        <p id="new-date-note" aria-live="polite" className="mb-2.5">
          {error ? <span className="text-xs text-danger">{error}</span>
            : plan.delta !== 0 && <Badge variant="soft">Bergeser {signed(plan.delta)} ({formatOffset(diffDays(plan.start_date, today))})</Badge>}
        </p>
      </div>

      <section aria-label="Perbandingan Penggaris Hari H" className="flex flex-col gap-3 rounded-md border bg-muted p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-medium">Pratinjau Penggaris Hari H</h3>
          <span className="text-xs text-muted-foreground tabular-nums">Hari ini: {formatDate(today)}</span>
        </div>
        {[
          { key: "old", label: "Posisi lama", event, tasks, border: "" },
          { key: "new", label: `Posisi baru${plan.delta ? ` (${signed(plan.delta)})` : ""}`, event: moved, tasks: newTasks, border: "border-primary" },
        ].map((r) => (
          <div key={r.key} className="flex flex-col gap-1">
            <div className="flex justify-between text-xs font-medium text-muted-foreground tabular-nums">
              <span className={cn(r.key === "new" && "text-primary")}>{r.label}</span>
              <span>Hari H: {formatShortDate(r.event.start_date)}</span>
            </div>
            <div className={cn("overflow-hidden rounded-md border bg-card px-4", r.border)}>
              <MiniRuler event={r.event} tasks={r.tasks} today={today} range={range} />
            </div>
          </div>
        ))}
      </section>

      <ConflictNotice conflicts={conflicts} />

      {plan.rows.length > 0 && (
        <div className="shrink-0 rounded-md border">
          <Table>
            <TableHeader className="bg-muted">
              <TableRow>{["Tugas", "Sebelum", "Sesudah", "Keterangan"].map((h) => <TableHead key={h} className="px-3 text-xs text-muted-foreground">{h}</TableHead>)}</TableRow>
            </TableHeader>
            <TableBody>
              {plan.rows.map((row) => (
                <TableRow key={row.task.id} className={cn("tabular-nums", !row.moves && "bg-muted text-muted-foreground")}>
                  <TableCell className="min-w-40 px-3 whitespace-normal">{row.task.title}</TableCell>
                  <TableCell className="px-3 text-muted-foreground">{formatShortDate(row.old_due_date)} ({offsetLabel(event.start_date, row.old_due_date)})</TableCell>
                  <TableCell className={cn("px-3", row.moves && "font-medium")}>
                    {formatShortDate(row.new_due_date)} ({row.moves ? offsetLabel(plan.start_date, row.new_due_date) : "Tetap"})
                  </TableCell>
                  <TableCell className="px-3"><RowNote row={row} delta={plan.delta} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </DialogForm>
  );
}

export function RescheduleDialog({ open, onOpenChange, event, tasks }) {
  return (
    <FormDialog
      open={open} onOpenChange={onOpenChange} className="sm:max-w-[820px]"
      title={`Geser tanggal: ${event.name}`} description="Periksa perubahan timeline sebelum Anda menggeser deadline tugas."
    >
      <RescheduleForm event={event} tasks={tasks} onClose={() => onOpenChange(false)} />
    </FormDialog>
  );
}
