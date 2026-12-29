"use client";

import { useState } from "react";
import { RowMenu } from "@/components/buttons/row-menu";
import { ConfirmDialog } from "@/components/dialogs/confirm-dialog";
import { ExpenseDialog } from "@/components/dialogs/expense-dialog";
import { useFinanceActions } from "@/hooks/use-finance";
import { formatDate } from "@/lib/dates";
import { formatMoney } from "@/lib/money";

export function ExpenseList({ expenses, showEvent = false }) {
  const { removeExpense } = useFinanceActions();
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);

  return (
    <>
      {expenses.length === 0 && <p className="px-4 py-6 text-sm text-muted-foreground lg:px-6">Belum ada pengeluaran.</p>}
      <ul className="divide-y">
        {expenses.map((e) => (
          <li key={e.id} className="flex items-center gap-3 py-2.5 pr-1 pl-4 lg:pl-6">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{e.description}</p>
              <p className="text-xs font-medium text-muted-foreground tabular-nums">
                {[showEvent && e.eventName, e.paid_by && `Dibayar ${e.paid_by}`, formatDate(e.spent_on)].filter(Boolean).join(" · ")}
              </p>
            </div>
            <span className="text-sm font-medium tabular-nums">{formatMoney(e.amount)}</span>
            <RowMenu
              label={`Aksi untuk ${e.description}`}
              items={[
                { label: "Ubah pengeluaran", onSelect: () => setEditing(e) },
                {
                  label: "Hapus pengeluaran", destructive: true,
                  onSelect: () => setConfirm({
                    title: `Hapus "${e.description}"?`, description: "Pengeluaran yang dihapus tidak bisa dikembalikan.",
                    action: "Hapus pengeluaran", onConfirm: () => removeExpense.mutate(e.id),
                  }),
                },
              ]}
            />
          </li>
        ))}
      </ul>
      <ExpenseDialog open={Boolean(editing)} onOpenChange={(open) => !open && setEditing(null)} expense={editing} eventId={editing?.event_id} />
      <ConfirmDialog request={confirm} onClose={() => setConfirm(null)} />
    </>
  );
}
