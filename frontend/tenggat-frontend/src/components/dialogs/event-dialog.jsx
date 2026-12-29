"use client";

import { useWatch } from "react-hook-form";
import { ConflictNotice } from "@/components/feedback/conflict-notice";
import { DialogForm, FormDialog, MoneyField, SuggestField, TextField } from "@/components/forms/form";
import { useApp } from "@/hooks/use-app";
import { useAppForm } from "@/hooks/use-app-form";
import { useConflicts, useEventActions } from "@/hooks/use-events";
import { usePeople } from "@/hooks/use-people";
import { formatDate } from "@/lib/dates";
import { eventSchema } from "@/lib/schemas";

const BLANK = { name: "", start_date: "", end_date: "", location: "", pic: "", budget: 0 };

function EventForm({ event, onClose, onSaved }) {
  const { period, periods, setPeriod } = useApp();
  const people = usePeople();
  const actions = useEventActions();
  const mutation = event ? actions.update : actions.create;
  const source = event ?? { ...BLANK, period };
  const form = useAppForm({
    schema: eventSchema,
    defaultValues: Object.fromEntries(Object.keys(eventSchema.shape).map((key) => [key, source[key]])),
  });
  const { control } = form;
  const draft = useWatch({ control });
  const conflicts = useConflicts({ ...draft, id: event?.id, status: event?.status });

  const submit = form.submitWith(mutation, {
    // Tanggal mulai tidak ikut dikirim saat mengubah: itu lewat Geser tanggal supaya tugasnya ikut.
    map: ({ start_date, ...values }) => (event ? { ...values, id: event.id } : { ...values, start_date }),
    onDone: (saved) => {
      // Buka periode event yang disimpan supaya langsung terlihat di semua halaman.
      setPeriod(saved.period);
      onClose();
      onSaved?.(saved);
    },
  });

  return (
    <DialogForm onSubmit={submit} onCancel={onClose} pending={mutation.isPending} submitLabel={event ? "Simpan" : "Buat event"}>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField control={control} name="name" label="Nama event" />
        <SuggestField control={control} name="period" label="Periode" placeholder="Misalnya 2026/2027" suggestions={periods} />
        {event ? (
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium">Tanggal mulai (hari H)</span>
            <span className="flex h-11 items-center rounded-md border bg-muted px-3 text-muted-foreground tabular-nums">{formatDate(event.start_date)}</span>
            <p className="text-xs text-muted-foreground">Pakai tombol Geser tanggal untuk mengubahnya.</p>
          </div>
        ) : (
          <TextField
            control={control} name="start_date" label="Tanggal mulai (hari H)" type="date"
            onBlur={() => {
              const { start_date, end_date } = form.getValues();
              if (start_date && (!end_date || end_date < start_date)) form.setValue("end_date", start_date, { shouldValidate: true });
            }}
          />
        )}
        <TextField control={control} name="end_date" label="Tanggal selesai" type="date" min={draft.start_date || undefined} />
        <TextField control={control} name="location" label="Lokasi (opsional)" />
        <SuggestField control={control} name="pic" label="PIC (opsional)" suggestions={people} />
        <MoneyField control={control} name="budget" label="Anggaran" hint="Isi 0 bila belum ada." className="sm:col-span-2" />
      </div>
      <ConflictNotice conflicts={conflicts} />
    </DialogForm>
  );
}

export function EventDialog({ open, onOpenChange, ...props }) {
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title={props.event ? "Ubah event" : "Buat event"}>
      <EventForm {...props} onClose={() => onOpenChange(false)} />
    </FormDialog>
  );
}
