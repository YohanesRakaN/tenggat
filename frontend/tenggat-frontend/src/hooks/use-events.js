"use client";

import { useQuery } from "@tanstack/react-query";
import * as api from "@/lib/api";
import { findAllConflicts, findConflicts } from "@/lib/conflicts";
import { useApp } from "./use-app";
import { useAppMutation } from "./use-app-mutation";

/** Semua event dari semua periode, urut tanggal mulai. */
export function useAllEvents() {
  return useQuery({ queryKey: ["events"], queryFn: api.listEvents });
}

/** Event dalam periode terpilih. */
export function useEvents() {
  const { period } = useApp();
  const query = useAllEvents();
  return { ...query, data: query.data?.filter((e) => e.period === period) };
}

export function useEvent(id) {
  return useQuery({ queryKey: ["event", id], queryFn: () => api.getEvent(id) });
}

/** Bentrok satu rancangan event terhadap semua event lain. */
export function useConflicts(draft) {
  const { data = [] } = useAllEvents();
  return findConflicts(draft, data);
}

/** Semua bentrok dalam periode, untuk kalender. */
export function usePeriodConflicts() {
  const { data = [] } = useEvents();
  return findAllConflicts(data);
}

export function useEventActions() {
  return {
    create: useAppMutation(api.createEvent, { success: (event) => `${event.name} dibuat` }),
    update: useAppMutation(({ id, ...values }) => api.updateEvent(id, values), { success: "Event disimpan" }),
    remove: useAppMutation(api.deleteEvent, { success: "Event dihapus" }),
    duplicate: useAppMutation(api.duplicateEvent, { success: (event) => `${event.name} dibuat` }),
  };
}
