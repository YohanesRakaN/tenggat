"use client";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export function PageSkeleton() {
  return (
    <div role="status" aria-label="Memuat" className="flex flex-col gap-6">
      <Skeleton className="h-9 w-48 bg-border" />
      <Skeleton className="h-48 bg-border" />
      <Skeleton className="h-64 bg-border" />
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  return (
    <div role="alert" className="flex flex-col items-start gap-3 rounded-md border bg-card p-6">
      <h2 className="font-heading text-xl font-semibold">Data gagal dimuat</h2>
      <p className="text-sm text-muted-foreground">{error?.message ?? "Periksa koneksi Anda."}</p>
      {onRetry && <Button variant="outline" onClick={onRetry}>Coba lagi</Button>}
    </div>
  );
}

export function EmptyState({ title, children, action }) {
  return (
    <div className="flex flex-col items-start gap-2 rounded-md border bg-card p-6">
      <h2 className="font-heading text-xl font-semibold">{title}</h2>
      {children && <p className="max-w-prose text-sm text-muted-foreground">{children}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
