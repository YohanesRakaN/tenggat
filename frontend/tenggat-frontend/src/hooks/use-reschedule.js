"use client";

import * as api from "@/lib/api";
import { buildReschedule } from "@/lib/reschedule";
import { useApp } from "./use-app";
import { useAppMutation } from "./use-app-mutation";

/** F5. `preview(tanggal)` dihitung di klien agar penggaris langsung bergerak. */
export function useReschedule(event, tasks) {
  const { today } = useApp();
  return {
    save: useAppMutation(
      (startDate) => api.rescheduleEvent(event.id, { start_date: startDate, expectedStart: event.start_date }),
      { success: "Tanggal event digeser" },
    ),
    preview: (startDate) => buildReschedule(event, tasks, startDate, today),
  };
}
