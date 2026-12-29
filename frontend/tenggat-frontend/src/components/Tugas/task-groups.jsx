"use client";

import { TaskRow } from "@/components/lists/task-row";
import { useReveal } from "@/hooks/use-animations";
import { cn } from "@/lib/utils";

const EMPTY = {
  late: "Tidak ada tugas terlambat.", today: "Tidak ada tugas jatuh tempo hari ini.",
  week: "Tidak ada tugas dalam 7 hari ke depan.", later: "Tidak ada tugas setelah itu.",
};

export function TaskGroups({ groups }) {
  const scope = useReveal();
  return (
    <div ref={scope} className="flex flex-col gap-4">
      {groups.map((g) => (
        <section key={g.key} data-reveal aria-label={g.label} className="flex flex-col gap-1.5">
          <h2 className={cn("px-1 text-xs font-semibold", g.key === "late" && g.tasks.length ? "text-danger" : "text-muted-foreground")}>{g.label} ({g.tasks.length})</h2>
          {g.tasks.length
            ? <ul className="divide-y rounded-md border bg-card">{g.tasks.map((t) => <TaskRow key={t.id} task={t} />)}</ul>
            : <p className="rounded-md border bg-card px-4 py-3 text-sm text-muted-foreground">{EMPTY[g.key]}</p>}
        </section>
      ))}
    </div>
  );
}
