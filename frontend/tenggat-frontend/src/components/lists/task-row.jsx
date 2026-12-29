"use client";

import Link from "next/link";
import { TaskCheckbox, TaskStatus } from "@/components/buttons/task-status";
import { formatShortDate } from "@/lib/dates";
import { picLabel } from "@/lib/labels";

export function TaskRow({ task }) {
  return (
    <li className="flex min-h-14 items-center gap-3 px-4 py-2 lg:px-6">
      <TaskCheckbox task={task} />
      <div className="min-w-0 flex-1">
        <p className={task.status === "done" ? "text-sm font-medium text-muted-foreground line-through" : "text-sm font-medium"}>{task.title}</p>
        <p className="text-xs font-medium text-muted-foreground tabular-nums">
          <Link href={`/event/${task.event_id}`} className="hover:text-primary hover:underline">{task.event.name}</Link>
           · PIC: {picLabel(task.pic)} · {task.offset}, {formatShortDate(task.due_date)}
        </p>
      </div>
      <TaskStatus task={task} />
    </li>
  );
}
