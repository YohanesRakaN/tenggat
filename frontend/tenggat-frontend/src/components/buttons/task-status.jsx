"use client";

import { ChevronDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useTaskActions } from "@/hooks/use-tasks";
import { TASK_STATUS, toOptions } from "@/lib/labels";

export function TaskCheckbox({ task }) {
  const { setStatus } = useTaskActions();
  return (
    <Checkbox
      aria-label={`Tandai ${task.title} selesai`}
      checked={task.status === "done"}
      disabled={setStatus.isPending}
      onCheckedChange={(checked) => setStatus.mutate({ id: task.id, status: checked ? "done" : "todo" })}
    />
  );
}

/** Lencana status yang juga menu untuk mengubahnya. */
export function TaskStatus({ task }) {
  const { setStatus } = useTaskActions();
  const status = task.late ? { label: "Terlambat", variant: "danger" } : TASK_STATUS[task.status];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" aria-label={`Status ${task.title}: ${status.label}. Ubah status`} className="flex min-h-11 items-center rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
          <Badge variant={status.variant}>{status.label}<ChevronDown aria-hidden="true" /></Badge>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup value={task.status} onValueChange={(value) => setStatus.mutate({ id: task.id, status: value })}>
          {toOptions(TASK_STATUS).map((o) => <DropdownMenuRadioItem key={o.value} value={o.value}>{o.label}</DropdownMenuRadioItem>)}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
