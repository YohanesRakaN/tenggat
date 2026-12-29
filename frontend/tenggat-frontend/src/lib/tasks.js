import { addDays } from "./dates";

/** Terlambat: belum `done` dan deadline sebelum hari ini. */
export const isLate = (task, today) => task.status !== "done" && task.due_date < today;

export function groupByUrgency(tasks, today) {
  const week = addDays(today, 7);
  const open = tasks.filter((t) => t.status !== "done");
  return [
    { key: "late", label: "Terlambat", tasks: open.filter((t) => t.due_date < today) },
    { key: "today", label: "Hari ini", tasks: open.filter((t) => t.due_date === today) },
    { key: "week", label: "7 hari ke depan", tasks: open.filter((t) => t.due_date > today && t.due_date <= week) },
    { key: "later", label: "Nanti", tasks: open.filter((t) => t.due_date > week) },
    { key: "done", label: "Selesai", tasks: tasks.filter((t) => t.status === "done") },
  ];
}
