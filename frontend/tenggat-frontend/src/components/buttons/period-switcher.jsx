"use client";

import { ChevronDown } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useApp } from "@/hooks/use-app";

export function PeriodSwitcher() {
  const { periods, period, setPeriod } = useApp();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex min-h-11 items-center justify-between gap-2 rounded-md border bg-card px-3 py-2 text-left text-xs font-medium tabular-nums outline-none hover:border-input focus-visible:ring-3 focus-visible:ring-ring/50">
        Periode {period}<ChevronDown className="size-4 text-muted-foreground" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-52">
        <DropdownMenuRadioGroup value={period} onValueChange={setPeriod}>
          {periods.map((p) => <DropdownMenuRadioItem key={p} value={p}>{p}</DropdownMenuRadioItem>)}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
