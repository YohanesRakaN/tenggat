"use client";

import { DialogForm, FormDialog, MoneyField, SuggestField, TextField } from "@/components/forms/form";
import { useApp } from "@/hooks/use-app";
import { useAppForm } from "@/hooks/use-app-form";
import { useFinanceActions } from "@/hooks/use-finance";
import { usePeople } from "@/hooks/use-people";
import { expenseSchema } from "@/lib/schemas";

function ExpenseForm({ eventId, expense, onClose }) {
  const { today } = useApp();
  const people = usePeople();
  const { saveExpense } = useFinanceActions();
  const form = useAppForm({
    schema: expenseSchema,
    defaultValues: {
      amount: expense?.amount ?? null, spent_on: expense?.spent_on ?? today,
      description: expense?.description ?? "", paid_by: expense?.paid_by ?? "",
    },
  });
  const { control } = form;
  const submit = form.submitWith(saveExpense, { map: (v) => ({ ...v, id: expense?.id, event_id: eventId }), onDone: onClose });

  return (
    <DialogForm onSubmit={submit} onCancel={onClose} pending={saveExpense.isPending} submitLabel="Simpan pengeluaran">
      <div className="grid gap-4 sm:grid-cols-2">
        <MoneyField control={control} name="amount" label="Nominal" />
        <TextField control={control} name="spent_on" label="Tanggal" type="date" />
        <TextField control={control} name="description" label="Keterangan" />
        <SuggestField control={control} name="paid_by" label="Pembayar (opsional)" suggestions={people} />
      </div>
    </DialogForm>
  );
}

export function ExpenseDialog({ open, onOpenChange, ...props }) {
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title={props.expense ? "Ubah pengeluaran" : "Catat pengeluaran"}>
      <ExpenseForm {...props} onClose={() => onOpenChange(false)} />
    </FormDialog>
  );
}
