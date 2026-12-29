"use client";

import { useQuery } from "@tanstack/react-query";
import * as api from "@/lib/api";
import { useAllEvents } from "./use-events";

/** Nama yang pernah dipakai sebagai PIC atau pembayar, untuk saran isian. API belum punya data anggota. */
export function usePeople() {
  const events = useAllEvents();
  const tasks = useQuery({ queryKey: ["tasks"], queryFn: () => api.listTasks() });
  const expenses = useQuery({ queryKey: ["expenses"], queryFn: api.listExpenses });
  const names = [
    ...(events.data ?? []).map((e) => e.pic),
    ...(tasks.data ?? []).map((t) => t.pic),
    ...(expenses.data ?? []).map((x) => x.paid_by),
  ];
  return [...new Set(names.filter(Boolean))].sort((a, b) => a.localeCompare(b, "id"));
}
