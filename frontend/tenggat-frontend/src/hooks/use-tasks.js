"use client";

import { useQuery } from "@tanstack/react-query";
import * as api from "@/lib/api";
import { offsetLabel } from "@/lib/dates";
import { isLate } from "@/lib/tasks";
import { useApp } from "./use-app";
import { useAppMutation } from "./use-app-mutation";
import { useAllEvents } from "./use-events";

/**
 * Tugas dalam periode terpilih, dilengkapi event-nya, posisi terhadap hari H,
 * dan tanda terlambat. Isi `eventId` untuk satu event saja, dari periode mana pun.
 */
export function useTasks({ eventId } = {}) {
  const { period, today } = useApp();
  const events = useAllEvents();
  const tasks = useQuery({ queryKey: ["tasks"], queryFn: () => api.listTasks() });
  const queries = [tasks, events];
  const byId = new Map((events.data ?? []).map((e) => [e.id, e]));

  return {
    isPending: queries.some((q) => q.isPending),
    error: queries.find((q) => q.error)?.error ?? null,
    refetch: () => queries.forEach((q) => q.refetch()),
    tasks: (tasks.data ?? [])
      .filter((t) => (eventId ? t.event_id === eventId : byId.get(t.event_id)?.period === period) && byId.has(t.event_id))
      .map((t) => {
        const event = byId.get(t.event_id);
        return {
          ...t,
          event,
          offset: offsetLabel(event.start_date, t.due_date),
          // Event yang dibatalkan tidak lagi menagih tugasnya.
          late: event.status !== "cancelled" && isLate(t, today),
        };
      }),
  };
}

export function useTaskActions() {
  return {
    setStatus: useAppMutation(({ id, status }) => api.updateTask(id, { status })),
    save: useAppMutation(({ id, ...values }) => (id ? api.updateTask(id, values) : api.createTask(values)), {
      success: "Tugas disimpan",
    }),
    remove: useAppMutation(api.deleteTask, { success: "Tugas dihapus" }),
  };
}
