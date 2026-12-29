import { Ruler } from "lucide-react";

export function Brand() {
  return (
    <span className="flex items-center gap-2 font-heading text-xl font-semibold">
      <span className="grid size-7 place-items-center rounded-md bg-primary text-primary-foreground"><Ruler className="size-4" strokeWidth={1.75} aria-hidden="true" /></span>
      Tenggat
    </span>
  );
}
