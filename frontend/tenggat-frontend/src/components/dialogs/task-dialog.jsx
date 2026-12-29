"use client";

import { useWatch } from "react-hook-form";
import { DialogForm, FormDialog, OffsetField, SelectField, SuggestField, TextField } from "@/components/forms/form";
import { useAppForm } from "@/hooks/use-app-form";
import { usePeople } from "@/hooks/use-people";
import { useTaskActions } from "@/hooks/use-tasks";
import { addDays, diffDays, formatDate } from "@/lib/dates";
import { TASK_STATUS, toOptions } from "@/lib/labels";
import { taskSchema } from "@/lib/schemas";

function TaskForm({ event, task, onClose }) {
  const people = usePeople();
  const { save } = useTaskActions();
  const form = useAppForm({
    schema: taskSchema,
    defaultValues: {
      title: task?.title ?? "", pic: task?.pic ?? "",
      status: task?.status ?? "todo", due_mode: "relative",
      offset_days: task ? diffDays(event.start_date, task.due_date) : -7,
      due_date: task?.due_date ?? event.start_date,
    },
  });
  const { control } = form;
  const [mode, offset] = useWatch({ control, name: ["due_mode", "offset_days"] });
  // Hanya tanggal jadinya yang disimpan API.
  const toTask = ({ title, pic, status, due_mode, offset_days, due_date }) => ({
    id: task?.id, event_id: event.id, title, pic, status,
    due_date: due_mode === "relative" ? addDays(event.start_date, offset_days) : due_date,
  });
  const submit = form.submitWith(save, { map: toTask, onDone: onClose });

  return (
    <DialogForm onSubmit={submit} onCancel={onClose} pending={save.isPending} submitLabel="Simpan tugas">
      <TextField control={control} name="title" label="Judul tugas" />
      <div className="grid gap-4 sm:grid-cols-2">
        <SuggestField control={control} name="pic" label="PIC (opsional)" suggestions={people} />
        <SelectField control={control} name="status" label="Status" options={toOptions(TASK_STATUS)} />
        <SelectField
          control={control} name="due_mode" label="Cara menentukan deadline"
          options={[{ value: "relative", label: "Hitung dari hari H" }, { value: "fixed", label: "Pilih tanggal" }]}
          hint="Deadline ikut bergeser bila tanggal event digeser."
        />
        {mode === "relative" ? (
          <OffsetField control={control} name="offset_days" label="Jumlah hari" hint={offset === null ? undefined : `Jatuh pada ${formatDate(addDays(event.start_date, offset))}`} />
        ) : (
          <TextField control={control} name="due_date" label="Tanggal deadline" type="date" />
        )}
      </div>
    </DialogForm>
  );
}

export function TaskDialog({ open, onOpenChange, event, task }) {
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title={task ? "Ubah tugas" : "Tambah tugas"}>
      <TaskForm event={event} task={task} onClose={() => onOpenChange(false)} />
    </FormDialog>
  );
}
