"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PeriodSwitcher } from "@/components/buttons/period-switcher";
import { ErrorState, PageSkeleton } from "@/components/feedback/states";
import { AppProvider, useApp, useAppState } from "@/hooks/use-app";
import { formatDate } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { isCurrent, NAV } from "./navigation";
import { Brand } from "./brand";

function Sidebar() {
  const pathname = usePathname();
  const { today } = useApp();
  return (
    <aside className="sticky top-0 hidden h-dvh w-[232px] shrink-0 flex-col justify-between overflow-y-auto border-r bg-card lg:flex">
      <div className="flex flex-col gap-4 p-4">
        <div className="flex items-center justify-between px-2 pt-1"><Brand /><span className="text-xs font-medium text-muted-foreground">v1</span></div>
        <div className="flex flex-col border-b pb-4"><PeriodSwitcher /></div>
        <nav aria-label="Navigasi utama" className="flex flex-col gap-1">
          {NAV.map((item) => {
            const current = isCurrent(pathname, item.path);
            return (
              <Link
                key={item.path} href={item.path} aria-current={current ? "page" : undefined}
                className={cn("flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50", current ? "bg-primary-soft text-primary" : "hover:bg-muted")}
              >
                <item.icon className={cn("size-4", !current && "text-muted-foreground")} strokeWidth={1.75} aria-hidden="true" />{item.label}
              </Link>
            );
          })}
        </nav>
      </div>
      <p className="border-t p-4 text-xs font-medium text-muted-foreground tabular-nums">Hari ini: {formatDate(today)}</p>
    </aside>
  );
}

function BottomNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Navigasi bawah" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t bg-card pb-[env(safe-area-inset-bottom)] lg:hidden">
      {NAV.map((item) => {
        const current = isCurrent(pathname, item.path);
        return (
          <Link
            key={item.path} href={item.path} aria-current={current ? "page" : undefined}
            className={cn("flex min-h-14 flex-col items-center justify-center gap-1 text-xs font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset", current ? "text-primary" : "text-muted-foreground")}
          >
            <item.icon className="size-5" strokeWidth={1.75} aria-hidden="true" />{item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function AppShell({ children }) {
  const state = useAppState();
  if (state.error) return <main className="mx-auto w-full max-w-xl p-4 pt-16"><ErrorState error={state.error} onRetry={state.refetch} /></main>;
  if (state.isPending) return <main className="w-full p-4 lg:p-8"><PageSkeleton /></main>;
  return (
    <AppProvider value={state}>
      <a href="#konten" className="sr-only z-50 rounded-md bg-primary px-4 py-3 text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Lewati ke konten</a>
      <div className="flex min-h-dvh max-lg:flex-col">
        <Sidebar />
        <div className="flex items-center justify-between gap-3 border-b bg-card px-4 py-2 lg:hidden"><Brand /><PeriodSwitcher /></div>
        <main id="konten" tabIndex={-1} className="w-full min-w-0 flex-1 p-4 pb-24 outline-none lg:px-8 lg:py-6">{children}</main>
        <BottomNav />
      </div>
    </AppProvider>
  );
}
