import { addDays, diffDays } from "./dates";

/**
 * Pratinjau geser tanggal (F5). Semua tugas yang belum `done` ikut bergeser
 * dengan jumlah hari yang sama; lama event dipertahankan.
 */
export function buildReschedule(event, tasks, newStart, today) {
  const delta = diffDays(event.start_date, newStart);
  const rows = tasks
    .map((task) => {
      const moves = task.status !== "done";
      const newDue = moves ? addDays(task.due_date, delta) : task.due_date;
      return {
        task,
        moves,
        old_due_date: task.due_date,
        new_due_date: newDue,
        wasLate: moves && task.due_date < today,
        isLate: moves && newDue < today,
      };
    })
    .sort((a, b) => Number(b.moves) - Number(a.moves) || a.old_due_date.localeCompare(b.old_due_date));
  return {
    delta,
    start_date: newStart,
    end_date: addDays(event.end_date, delta),
    rows,
    movedCount: rows.filter((r) => r.moves).length,
  };
}
