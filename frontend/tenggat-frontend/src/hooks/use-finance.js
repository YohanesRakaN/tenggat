"use client";

import { useQuery } from "@tanstack/react-query";
import * as api from "@/lib/api";
import { budgetStatus, totalBudget } from "@/lib/budget";
import { downloadCsv } from "@/lib/csv";
import { useApp } from "./use-app";
import { useAppMutation } from "./use-app-mutation";
import { useAllEvents } from "./use-events";

/** Anggaran dan pengeluaran periode terpilih, atau satu event bila `eventId` diisi. */
export function useFinance({ eventId } = {}) {
  const { period } = useApp();
  const events = useAllEvents();
  const expenses = useQuery({ queryKey: ["expenses"], queryFn: api.listExpenses });
  const queries = [events, expenses];

  const shown = (events.data ?? []).filter((e) => (eventId ? e.id === eventId : e.period === period));
  const names = new Map(shown.map((e) => [e.id, e.name]));

  return {
    isPending: queries.some((q) => q.isPending),
    error: queries.find((q) => q.error)?.error ?? null,
    refetch: () => queries.forEach((q) => q.refetch()),
    // API mengurutkan dari yang terlama; di sini yang terbaru lebih dulu.
    expenses: (expenses.data ?? [])
      .filter((x) => names.has(x.event_id))
      .map((x) => ({ ...x, eventName: names.get(x.event_id) }))
      .reverse(),
    total: totalBudget(shown),
    byEvent: shown.map((event) => ({ event, ...budgetStatus(event.budget, event.spent) })),
  };
}

export function useFinanceActions() {
  return {
    saveExpense: useAppMutation(({ id, ...values }) => (id ? api.updateExpense(id, values) : api.createExpense(values)), {
      success: "Pengeluaran disimpan",
    }),
    removeExpense: useAppMutation(api.deleteExpense, { success: "Pengeluaran dihapus" }),
  };
}

/** Ekspor ringkasan event dan rincian pengeluaran. */
export function useFinanceExport({ byEvent, expenses }) {
  const { period } = useApp();
  return () =>
    downloadCsv(`keuangan-${period.replaceAll("/", "-")}.csv`, [
      ["Event", "Tanggal", "Rencana", "Realisasi", "Sisa"],
      ...byEvent.map((r) => [r.event.name, r.event.start_date, r.planned, r.actual, r.remaining]),
      [],
      ["Event", "Tanggal", "Keterangan", "Pembayar", "Nominal"],
      ...expenses.map((x) => [x.eventName, x.spent_on, x.description, x.paid_by, x.amount]),
    ]);
}
