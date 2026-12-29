"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { RowMenu } from "@/components/buttons/row-menu";
import { TaskCheckbox, TaskStatus } from "@/components/buttons/task-status";
import { Ruler, RulerLegend } from "@/components/charts/ruler";
import { ConfirmDialog } from "@/components/dialogs/confirm-dialog";
import { TaskDialog } from "@/components/dialogs/task-dialog";
import { EmptyState } from "@/components/feedback/states";
import { TaskFilters, useTaskFilters } from "@/components/filters/task-filters";
import { useApp } from "@/hooks/use-app";
import { useTaskActions } from "@/hooks/use-tasks";
import { formatDate, formatOffset, diffDays, formatShortDate } from "@/lib/dates";
import { picLabel } from "@/lib/labels";

export function TimelineTab({ event, tasks }) {
  const { today } = useApp();
  const { remove } = useTaskActions();
  const filters = useTaskFilters();
  const [dialog, setDialog] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const shown = filters.apply(tasks);
  const late = tasks.filter((t) => t.late).length;

  const menu = (task) => (
    <RowMenu
      label={`Aksi untuk ${task.title}`}
      items={[
        { label: "Ubah tugas", onSelect: () => setDialog({ task }) },
        {
          label: "Hapus tugas", destructive: true,
          onSelect: () => setConfirm({
            title: `Hapus tugas "${task.title}"?`, description: "Tugas yang dihapus tidak bisa dikembalikan.",
            action: "Hapus tugas", onConfirm: () => remove.mutate(task.id),
          }),
        },
      ]}
    />
  );

  return (
    <div className="flex flex-col gap-6 pt-6">
      <section aria-label="Penggaris Hari H" className="rounded-md border bg-card p-4 lg:p-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-xl font-semibold">Penggaris Hari H</h2>
            <p className="text-sm text-muted-foreground tabular-nums">
              Skala mundur menuju {formatDate(event.start_date)} · Hari ini {formatShortDate(today)} ({formatOffset(diffDays(event.start_date, today))})
            </p>
          </div>
          <RulerLegend event={event} today={today} />
        </div>
        <Ruler event={event} tasks={tasks} today={today} />
      </section>

      <section aria-label="Daftar tugas" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-heading text-xl font-semibold">Daftar tugas</h2>
          <p className="mr-auto ml-1 text-xs font-medium text-muted-foreground tabular-nums">{shown.length} tugas ditampilkan · {late} terlambat</p>
          <TaskFilters filters={filters} tasks={tasks} />
          <Button onClick={() => setDialog({})}><Plus aria-hidden="true" />Tambah tugas</Button>
        </div>
        {shown.length === 0 ? (
          <EmptyState title={tasks.length ? "Tidak ada tugas yang cocok" : "Belum ada tugas"}>
            {tasks.length ? "Ubah saringan PIC atau status." : "Tambahkan tugas pertama; deadline-nya dihitung mundur dari hari H."}
          </EmptyState>
        ) : (
          <div className="rounded-md border bg-card">
            <Table className="max-md:hidden">
              <TableHeader className="bg-muted">
                <TableRow>
                  <TableHead className="w-10 pl-4"><span className="sr-only">Selesai</span></TableHead>
                  {["Tugas", "PIC", "Tenggat", "Tanggal", "Status"].map((h) => <TableHead key={h} className="px-3 text-xs text-muted-foreground">{h}</TableHead>)}
                  <TableHead className="w-12"><span className="sr-only">Aksi</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {shown.map((task) => (
                  <TableRow key={task.id} className="h-13">
                    <TableCell className="py-1 pl-4"><TaskCheckbox task={task} /></TableCell>
                    <TableCell className="px-3 py-1 font-medium whitespace-normal">{task.title}</TableCell>
                    <TableCell className="px-3 py-1">{picLabel(task.pic)}</TableCell>
                    <TableCell className="px-3 py-1 tabular-nums"><Badge variant={task.offset === "H" ? "dayh" : "neutral"}>{task.offset}</Badge></TableCell>
                    <TableCell className="px-3 py-1 text-muted-foreground tabular-nums">{formatDate(task.due_date)}</TableCell>
                    <TableCell className="px-3 py-1"><TaskStatus task={task} /></TableCell>
                    <TableCell className="py-1 pr-2">{menu(task)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <ul className="divide-y md:hidden">
              {shown.map((task) => (
                <li key={task.id} className="flex items-center gap-3 py-2 pr-1 pl-4">
                  <TaskCheckbox task={task} />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{task.title}</p>
                    <p className="text-xs font-medium text-muted-foreground tabular-nums">{picLabel(task.pic)} · {task.offset}, {formatShortDate(task.due_date)}</p>
                  </div>
                  <TaskStatus task={task} />
                  {menu(task)}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <TaskDialog open={Boolean(dialog)} onOpenChange={(open) => !open && setDialog(null)} event={event} task={dialog?.task} />
      <ConfirmDialog request={confirm} onClose={() => setConfirm(null)} />
    </div>
  );
}
