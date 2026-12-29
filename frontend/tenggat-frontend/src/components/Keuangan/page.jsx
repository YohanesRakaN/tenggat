"use client";

import Link from "next/link";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BudgetBadge } from "@/components/charts/budget-bar";
import { BudgetSummary } from "@/components/charts/budget-summary";
import { ErrorState, PageSkeleton } from "@/components/feedback/states";
import { PageHeader, Panel } from "@/components/layout/page-header";
import { ExpenseList } from "@/components/lists/expense-list";
import { useFinance, useFinanceExport } from "@/hooks/use-finance";
import { useApp } from "@/hooks/use-app";
import { formatDate } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { cn } from "@/lib/utils";

export function KeuanganPage() {
  const { period } = useApp();
  const finance = useFinance();
  const exportCsv = useFinanceExport(finance);
  if (finance.error) return <ErrorState error={finance.error} onRetry={finance.refetch} />;
  if (finance.isPending) return <PageSkeleton />;
  const { total, byEvent, expenses } = finance;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Keuangan" description={`Periode ${period}`}>
        <Button variant="outline" onClick={exportCsv}><Download aria-hidden="true" />Ekspor CSV</Button>
      </PageHeader>
      <div className="grid items-start gap-6 lg:grid-cols-12">
        <Panel title="Total periode" action={<BudgetBadge status={total} />} className="lg:col-span-4">
          <div className="p-4 lg:p-6"><BudgetSummary status={total} label="Rencana periode" /></div>
        </Panel>
        <Panel title="Per event" className="lg:col-span-8">
          <Table>
            <TableHeader className="bg-muted">
              <TableRow>
                <TableHead className="pl-4 text-xs text-muted-foreground lg:pl-6">Event</TableHead>
                {["Rencana", "Realisasi", "Sisa"].map((h) => <TableHead key={h} className="px-3 not-last:max-sm:hidden text-right text-xs text-muted-foreground last:pr-4 lg:last:pr-6">{h}</TableHead>)}
              </TableRow>
            </TableHeader>
            <TableBody>
              {byEvent.map((row) => (
                <TableRow key={row.event.id} className="tabular-nums">
                  <TableCell className="py-3 pl-4 whitespace-normal lg:pl-6">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={`/event/${row.event.id}`} className="font-medium hover:text-primary hover:underline">{row.event.name}</Link>
                      <BudgetBadge status={row} />
                    </div>
                    <span className="text-xs text-muted-foreground">{formatDate(row.event.start_date)}</span>
                    <span className="block text-xs text-muted-foreground sm:hidden">{formatMoney(row.actual)} dari {formatMoney(row.planned)}</span>
                  </TableCell>
                  <TableCell className="px-3 text-right max-sm:hidden">{formatMoney(row.planned)}</TableCell>
                  <TableCell className="px-3 text-right max-sm:hidden">{formatMoney(row.actual)}</TableCell>
                  <TableCell className={cn("pr-4 text-right font-medium lg:pr-6", row.remaining < 0 && "text-danger")}>{formatMoney(row.remaining)}</TableCell>
                </TableRow>
              ))}
              {byEvent.length === 0 && <TableRow><TableCell colSpan={4} className="py-6 pl-4 text-muted-foreground lg:pl-6">Belum ada event di periode ini.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </Panel>
      </div>
      <Panel title="Pengeluaran">
        <ExpenseList expenses={expenses} showEvent />
      </Panel>
    </div>
  );
}
