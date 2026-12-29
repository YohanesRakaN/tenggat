"use client";

import { useState } from "react";
import { matchesPic } from "@/lib/people";
import { monthOf } from "@/lib/dates";
import { useApp } from "./use-app";
import { useEvents, usePeriodConflicts } from "./use-events";
import { useTasks } from "./use-tasks";

/** Event dan deadline dalam satu daftar, beserta saringan dan bulan yang dibuka. */
export function useCalendar() {
  const { today } = useApp();
  const { data: events = [] } = useEvents();
  const { tasks, isPending, error, refetch } = useTasks();
  const conflicts = usePeriodConflicts();
  const [pic, setPic] = useState("all");
  const [type, setType] = useState("all");
  // Buka bulan ini, kecuali semua event periode ini sudah lewat.
  const [month, setMonth] = useState(() => {
    const last = events.at(-1);
    return monthOf(last && last.end_date < today ? last.start_date : today);
  });

  const clashing = new Set(conflicts.flatMap((c) => [c.source.id, c.event.id]));
  const all = [
    ...events.map((e) => ({
      key: `event-${e.id}`, kind: "event", title: e.name, start: e.start_date, end: e.end_date, eventId: e.id,
      pic: e.pic, cancelled: e.status === "cancelled", conflict: clashing.has(e.id),
    })),
    ...tasks.map((t) => ({
      key: `task-${t.id}`, kind: "task", title: t.title, start: t.due_date, end: t.due_date, eventId: t.event_id,
      pic: t.pic, eventName: t.event.name, offset: t.offset, late: t.late, done: t.status === "done",
    })),
  ];
  const items = all
    .filter((i) => matchesPic(i, pic) && (type === "all" || i.kind === type))
    .sort((a, b) => a.start.localeCompare(b.start) || a.kind.localeCompare(b.kind));

  return { all, items, conflicts, month, setMonth, pic, setPic, type, setType, isPending, error, refetch };
}
