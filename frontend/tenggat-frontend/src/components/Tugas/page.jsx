"use client";

import { Badge } from "@/components/ui/badge";
import { ErrorState, PageSkeleton } from "@/components/feedback/states";
import { TaskFilters, useTaskFilters } from "@/components/filters/task-filters";
import { PageHeader } from "@/components/layout/page-header";
import { useApp } from "@/hooks/use-app";
import { useTasks } from "@/hooks/use-tasks";
import { formatDate } from "@/lib/dates";
import { groupByUrgency } from "@/lib/tasks";
import { TaskGroups } from "./task-groups";

export function TugasPage() {
  const { period, today } = useApp();
  const { tasks, isPending, error, refetch } = useTasks();
  const filters = useTaskFilters();
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (isPending) return <PageSkeleton />;
  // Event yang dibatalkan tidak lagi menagih tugasnya.
  const shown = filters.apply(tasks).filter((t) => t.event.status !== "cancelled");
  const groups = groupByUrgency(shown, today).filter((g) => (filters.status === "all" ? g.key !== "done" || g.tasks.length : g.tasks.length));
  const active = shown.filter((t) => t.status !== "done").length;
  return (
    <div className="flex flex-col gap-4 lg:gap-6">
      <PageHeader title="Tugas" description={`Periode ${period} · ${formatDate(today)}`}><Badge variant="soft" className="tabular-nums">{active} aktif</Badge></PageHeader>
      <div className="flex flex-wrap gap-2"><TaskFilters filters={filters} tasks={tasks} /></div>
      {groups.length ? <TaskGroups groups={groups} /> : <p className="rounded-md border bg-card px-4 py-3 text-sm text-muted-foreground">Tidak ada tugas yang cocok dengan saringan.</p>}
    </div>
  );
}
