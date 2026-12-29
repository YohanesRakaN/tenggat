"use client";

import { createContext, useContext, useState } from "react";
import { todayIn } from "@/lib/dates";
import { initialPeriod, listPeriods } from "@/lib/periods";
import { useAllEvents } from "./use-events";

const AppContext = createContext(null);
const TIMEZONE = "Asia/Jakarta";

/** Periode terpilih dan tanggal hari ini, dipakai semua halaman. */
export function useAppState() {
  const events = useAllEvents();
  const [selected, setPeriod] = useState(null);
  const today = todayIn(TIMEZONE);
  const list = events.data ?? [];
  const periods = listPeriods(list, today);
  return {
    // Setelah data pernah dimuat, galat penyegaran ditangani tiap halaman.
    isPending: events.isPending,
    error: events.data ? null : events.error,
    refetch: events.refetch,
    periods,
    period: periods.includes(selected) ? selected : initialPeriod(list, today),
    setPeriod,
    today,
  };
}

export const AppProvider = AppContext.Provider;

export function useApp() {
  const value = useContext(AppContext);
  if (!value) throw new Error("useApp harus dipakai di dalam AppProvider.");
  return value;
}
