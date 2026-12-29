"use client";

import { addDays } from "@/lib/dates";
import { useApp } from "./use-app";
import { useFinance } from "./use-finance";
import { useTasks } from "./use-tasks";

/** Isi beranda untuk periode terpilih. */
export function useDashboard() {
  const { today } = useApp();
  const { tasks, ...taskState } = useTasks();
  const finance = useFinance();

  const active = finance.byEvent.filter(({ event }) => event.status === "planned" || event.status === "ongoing");
  const next = active.find(({ event }) => event.end_date >= today) ?? null;
  const open = tasks.filter((t) => t.status !== "done" && t.event.status !== "cancelled");
  const week = addDays(today, 7);

  return {
    isPending: taskState.isPending || finance.isPending,
    error: taskState.error ?? finance.error,
    refetch: () => { taskState.refetch(); finance.refetch(); },
    activeCount: active.length,
    next: next?.event ?? null,
    nextTasks: next ? tasks.filter((t) => t.event_id === next.event.id) : [],
    nextBudget: next,
    late: open.filter((t) => t.late),
    upcoming: open.filter((t) => t.due_date >= today && t.due_date <= week),
    budget: finance.total,
    attention: finance.byEvent.filter((r) => r.level !== "ok"),
  };
}
