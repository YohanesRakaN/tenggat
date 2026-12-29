"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ErrorState, PageSkeleton } from "@/components/feedback/states";
import { FilterSelect } from "@/components/filters/filter-select";
import { PageHeader } from "@/components/layout/page-header";
import { picOptions } from "@/lib/people";
import { useCalendar } from "@/hooks/use-calendar";
import { useApp } from "@/hooks/use-app";
import { formatDate, formatMonth, shiftMonth } from "@/lib/dates";
import { ItemRow } from "./item-row";
import { ListView } from "./list-view";
import { MonthView } from "./month-view";

function Calendar({ period }) {
  const calendar = useCalendar();
  const [day, setDay] = useState(null);
  if (calendar.error) return <ErrorState error={calendar.error} onRetry={calendar.refetch} />;
  if (calendar.isPending) return <PageSkeleton />;
  const { items, conflicts, month, setMonth } = calendar;

  return (
    <Tabs defaultValue="month" className="gap-4">
      <PageHeader title="Kalender" description={`Periode ${period}`}>
        <TabsList aria-label="Tampilan kalender" className="border"><TabsTrigger value="month" className="px-4">Bulan</TabsTrigger><TabsTrigger value="list" className="px-4">Daftar</TabsTrigger></TabsList>
      </PageHeader>
      <div className="flex flex-wrap gap-2">
        <FilterSelect label="Saring menurut PIC" value={calendar.pic} onChange={calendar.setPic} options={picOptions(calendar.all)} />
        <FilterSelect label="Saring menurut jenis" value={calendar.type} onChange={calendar.setType} options={[{ value: "all", label: "Event dan deadline" }, { value: "event", label: "Event saja" }, { value: "task", label: "Deadline saja" }]} />
      </div>
      {conflicts.length > 0 && (
        <div role="status" className="flex gap-2 rounded-md bg-warning-soft p-3 text-sm text-warning">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <ul>{conflicts.map((c) => <li key={`${c.source.id}-${c.event.id}`}>{c.source.name} bentrok dengan {c.event.name}: {c.reasons.join(" dan ")} sama</li>)}</ul>
        </div>
      )}
      <TabsContent value="month" className="flex flex-col gap-3">
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" aria-label="Bulan sebelumnya" onClick={() => setMonth(shiftMonth(month, -1))}><ChevronLeft aria-hidden="true" /></Button>
          <h2 aria-live="polite" className="min-w-40 text-center font-heading text-xl font-semibold">{formatMonth(month)}</h2>
          <Button variant="ghost" size="icon" aria-label="Bulan berikutnya" onClick={() => setMonth(shiftMonth(month, 1))}><ChevronRight aria-hidden="true" /></Button>
        </div>
        <MonthView month={month} items={items} onOpenDay={setDay} />
      </TabsContent>
      <TabsContent value="list" className="flex flex-col gap-6"><ListView items={items} /></TabsContent>
      <Dialog open={Boolean(day)} onOpenChange={(open) => !open && setDay(null)}>
        <DialogContent className="gap-0 p-0 sm:max-w-md">
          <DialogHeader className="border-b p-4 pr-14"><DialogTitle className="text-xl font-semibold">{day && formatDate(day)}</DialogTitle><DialogDescription className="sr-only">Event dan deadline pada tanggal ini</DialogDescription></DialogHeader>
          <ul className="max-h-[60dvh] divide-y overflow-y-auto">{day && items.filter((i) => i.start <= day && i.end >= day).map((i) => <ItemRow key={i.key} item={i} />)}</ul>
        </DialogContent>
      </Dialog>
    </Tabs>
  );
}

export function KalenderPage() {
  const { period } = useApp();
  // Ganti periode memulai ulang bulan dan saringannya.
  return <Calendar key={period} period={period} />;
}
