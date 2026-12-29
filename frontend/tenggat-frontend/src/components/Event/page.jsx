"use client";

import { CreateEventButton } from "@/components/buttons/create-event-button";
import { EmptyState, ErrorState, PageSkeleton } from "@/components/feedback/states";
import { PageHeader } from "@/components/layout/page-header";
import { useEvents } from "@/hooks/use-events";
import { useApp } from "@/hooks/use-app";
import { useTasks } from "@/hooks/use-tasks";
import { EventCards } from "./event-cards";

export function EventPage() {
  const { period } = useApp();
  const events = useEvents();
  const { tasks, isPending, error, refetch } = useTasks();
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (isPending) return <PageSkeleton />;
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Event" description={`Periode ${period} · ${events.data.length} event`}><CreateEventButton /></PageHeader>
      {events.data.length === 0
        ? <EmptyState title="Belum ada event di periode ini">Buat event pertama, lalu susun tugasnya mundur dari hari H.</EmptyState>
        : <EventCards key={period} events={events.data} tasks={tasks} />}
    </div>
  );
}
