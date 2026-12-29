"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Calendar, CalendarClock, MapPin, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EventStatus } from "@/components/buttons/event-status";
import { RowMenu } from "@/components/buttons/row-menu";
import { ConfirmDialog } from "@/components/dialogs/confirm-dialog";
import { EventDialog } from "@/components/dialogs/event-dialog";
import { ConflictNotice } from "@/components/feedback/conflict-notice";
import { ErrorState, PageSkeleton } from "@/components/feedback/states";
import { useConflicts, useEvent, useEventActions } from "@/hooks/use-events";
import { useApp } from "@/hooks/use-app";
import { useTasks } from "@/hooks/use-tasks";
import { diffDays, formatDateRange, formatOffset } from "@/lib/dates";
import { picLabel } from "@/lib/labels";
import { BudgetTab } from "./budget-tab";
import { InfoTab } from "./info-tab";
import { RescheduleDialog } from "./reschedule-dialog";
import { TimelineTab } from "./timeline-tab";

export function EventDetailPage({ eventId }) {
  const router = useRouter();
  const { today } = useApp();
  const eventQuery = useEvent(eventId);
  const { tasks, isPending, error, refetch } = useTasks({ eventId });
  const actions = useEventActions();
  const [dialog, setDialog] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const event = eventQuery.data;
  const conflicts = useConflicts(event ?? {});

  if (actions.remove.isSuccess) return <PageSkeleton />;
  if ([400, 404].includes(eventQuery.error?.status))
    return (
      <div className="flex flex-col items-start gap-4">
        <ErrorState error={{ message: "Event ini tidak ada atau sudah dihapus." }} />
        <Button asChild variant="outline"><Link href="/event">Kembali ke daftar event</Link></Button>
      </div>
    );
  if (eventQuery.error || error) return <ErrorState error={eventQuery.error ?? error} onRetry={() => { eventQuery.refetch(); refetch(); }} />;
  if (!event || isPending) return <PageSkeleton />;

  const done = tasks.filter((t) => t.status === "done").length;
  const facts = [
    [Calendar, `${formatDateRange(event.start_date, event.end_date)} (${formatOffset(diffDays(event.start_date, today))})`],
    event.location && [MapPin, event.location],
    [User, `PIC: ${picLabel(event.pic)}`],
  ].filter(Boolean);

  return (
    <div>
      <Link href="/event" className="inline-flex min-h-6 items-center gap-1 text-xs font-medium text-primary hover:underline">
        <ArrowLeft className="size-4" aria-hidden="true" />Kembali ke daftar event
      </Link>
      <header className="flex flex-wrap items-start justify-between gap-4 pt-2 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-heading text-2xl font-bold">{event.name}</h1>
            <EventStatus event={event} onChange={(status) => actions.update.mutate({ id: event.id, status })} />
          </div>
          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground tabular-nums">
            {facts.map(([Icon, text]) => <li key={text} className="flex items-center gap-1.5"><Icon className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />{text}</li>)}
            <li>{done} dari {tasks.length} tugas selesai</li>
          </ul>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setDialog("reschedule")}><CalendarClock aria-hidden="true" />Geser tanggal</Button>
          <RowMenu
            variant="outline" label="Aksi event lainnya"
            items={[
              { label: "Ubah event", onSelect: () => setDialog("edit") },
              { label: "Duplikasi event", onSelect: () => actions.duplicate.mutate(event.id, { onSuccess: (copy) => router.push(`/event/${copy.id}`) }) },
              {
                label: "Hapus event", destructive: true,
                onSelect: () => setConfirm({
                  title: `Hapus ${event.name}?`,
                  description: "Semua tugasnya ikut terhapus. Event yang masih punya pengeluaran tidak bisa dihapus.",
                  action: "Hapus event",
                  onConfirm: () => actions.remove.mutate(event.id, { onSuccess: () => router.replace("/event") }),
                }),
              },
            ]}
          />
        </div>
      </header>
      {conflicts.length > 0 && <div className="pb-4"><ConflictNotice conflicts={conflicts} /></div>}
      <Tabs defaultValue="timeline" className="gap-0">
        <TabsList variant="line" aria-label="Bagian detail event">
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
          <TabsTrigger value="budget">Anggaran</TabsTrigger>
          <TabsTrigger value="info">Info</TabsTrigger>
        </TabsList>
        <TabsContent value="timeline"><TimelineTab event={event} tasks={tasks} /></TabsContent>
        <TabsContent value="budget"><BudgetTab event={event} /></TabsContent>
        <TabsContent value="info"><InfoTab event={event} /></TabsContent>
      </Tabs>
      <EventDialog open={dialog === "edit"} onOpenChange={(open) => !open && setDialog(null)} event={event} />
      <RescheduleDialog open={dialog === "reschedule"} onOpenChange={(open) => !open && setDialog(null)} event={event} tasks={tasks} />
      <ConfirmDialog request={confirm} onClose={() => setConfirm(null)} />
    </div>
  );
}
