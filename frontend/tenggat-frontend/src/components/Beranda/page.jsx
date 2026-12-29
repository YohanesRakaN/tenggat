"use client";

import Link from "next/link";
import { CreateEventButton } from "@/components/buttons/create-event-button";
import { BudgetBadge, BudgetBar } from "@/components/charts/budget-bar";
import { BudgetSummary } from "@/components/charts/budget-summary";
import { EmptyState, ErrorState, PageSkeleton } from "@/components/feedback/states";
import { PageHeader, Panel } from "@/components/layout/page-header";
import { TaskRow } from "@/components/lists/task-row";
import { useReveal } from "@/hooks/use-animations";
import { useDashboard } from "@/hooks/use-dashboard";
import { useApp } from "@/hooks/use-app";
import { formatDate } from "@/lib/dates";
import { picLabel } from "@/lib/labels";
import { formatMoney } from "@/lib/money";
import { NextEvent } from "./next-event";

function DashboardBody({ data }) {
  const scope = useReveal();
  return (
    <div ref={scope} className="flex flex-col gap-6">
      {data.next
        ? <NextEvent event={data.next} tasks={data.nextTasks} budget={data.nextBudget} />
        : <EmptyState title="Belum ada event mendatang">Buat event untuk mengisi timeline periode ini.</EmptyState>}
      <div className="grid items-start gap-6 lg:grid-cols-12">
        <Panel
          data-reveal title="Perlu tindakan segera" className="lg:col-span-7"
          action={<Link href="/tugas" className="text-xs font-medium text-primary hover:underline">Lihat semua tugas</Link>}
        >
          <h3 className={data.late.length ? "border-b bg-danger-soft px-4 py-2 text-xs font-semibold text-danger lg:px-6" : "border-b bg-muted px-4 py-2 text-xs font-semibold text-muted-foreground lg:px-6"}>Tugas terlambat ({data.late.length})</h3>
          {data.late.length ? <ul className="divide-y">{data.late.map((t) => <TaskRow key={t.id} task={t} />)}</ul> : <p className="px-4 py-4 text-sm text-muted-foreground lg:px-6">Tidak ada tugas terlambat.</p>}
          <h3 className="border-y bg-muted px-4 py-2 text-xs font-semibold text-muted-foreground lg:px-6">Tugas 7 hari ke depan ({data.upcoming.length})</h3>
          {data.upcoming.length ? <ul className="divide-y">{data.upcoming.map((t) => <TaskRow key={t.id} task={t} />)}</ul> : <p className="px-4 py-4 text-sm text-muted-foreground lg:px-6">Tidak ada tugas jatuh tempo minggu ini.</p>}
        </Panel>
        <Panel
          data-reveal title="Anggaran periode" className="lg:col-span-5"
          action={<Link href="/keuangan" className="text-xs font-medium text-primary hover:underline">Buka keuangan</Link>}
        >
          <div className="p-4 lg:p-6"><BudgetSummary status={data.budget} label="Rencana periode" /></div>
          {data.attention.length > 0 && (
            <div className="flex flex-col gap-4 border-t p-4 lg:px-6">
              <h3 className="text-xs font-semibold text-muted-foreground">Event perlu perhatian</h3>
              {data.attention.map((row) => (
                <div key={row.event.id} className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <Link href={`/event/${row.event.id}`} className="text-sm font-medium hover:text-primary hover:underline">{row.event.name}</Link>
                      <p className="text-xs font-medium text-muted-foreground tabular-nums">{formatDate(row.event.start_date)} · PIC: {picLabel(row.event.pic)}</p>
                    </div>
                    <BudgetBadge status={row} />
                  </div>
                  <BudgetBar status={row} label={`Anggaran ${row.event.name}`} />
                  <p className="text-xs font-medium text-muted-foreground tabular-nums">{formatMoney(row.actual)} terpakai dari {formatMoney(row.planned)}</p>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}

export function BerandaPage() {
  const { period, today } = useApp();
  const data = useDashboard();
  if (data.error) return <ErrorState error={data.error} onRetry={data.refetch} />;
  if (data.isPending) return <PageSkeleton />;
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Beranda" description={`Periode ${period} · Hari ini ${formatDate(today)} · ${data.activeCount} event aktif`}><CreateEventButton /></PageHeader>
      <DashboardBody data={data} />
    </div>
  );
}
