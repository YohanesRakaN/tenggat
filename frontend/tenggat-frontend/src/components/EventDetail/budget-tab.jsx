"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BudgetBadge } from "@/components/charts/budget-bar";
import { BudgetSummary } from "@/components/charts/budget-summary";
import { ExpenseDialog } from "@/components/dialogs/expense-dialog";
import { ErrorState, PageSkeleton } from "@/components/feedback/states";
import { Panel } from "@/components/layout/page-header";
import { ExpenseList } from "@/components/lists/expense-list";
import { useFinance } from "@/hooks/use-finance";
import { budgetStatus } from "@/lib/budget";

export function BudgetTab({ event }) {
  const { isPending, error, refetch, expenses } = useFinance({ eventId: event.id });
  const [adding, setAdding] = useState(false);
  if (error) return <div className="pt-6"><ErrorState error={error} onRetry={refetch} /></div>;
  if (isPending) return <div className="pt-6"><PageSkeleton /></div>;
  const total = budgetStatus(event.budget, event.spent);

  return (
    <div className="grid items-start gap-6 pt-6 lg:grid-cols-12">
      <Panel title="Total event" className="lg:col-span-5" action={<BudgetBadge status={total} />}>
        <div className="p-4 lg:p-6">
          <BudgetSummary status={total} />
          <p className="mt-4 text-xs text-muted-foreground">Nominal rencana diubah lewat menu Ubah event.</p>
        </div>
      </Panel>
      <Panel
        title="Pengeluaran" className="lg:col-span-7"
        action={<Button onClick={() => setAdding(true)}><Plus aria-hidden="true" />Catat pengeluaran</Button>}
      >
        <ExpenseList expenses={expenses} />
      </Panel>
      <ExpenseDialog open={adding} onOpenChange={setAdding} eventId={event.id} />
    </div>
  );
}
