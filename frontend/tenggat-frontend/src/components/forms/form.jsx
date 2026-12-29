"use client";

import { useId } from "react";
import { useController } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatNumber, parseMoney } from "@/lib/money";
import { cn } from "@/lib/utils";

const NONE = "__none";

function Field({ label, hint, error, id, hideLabel, className, children }) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <Label htmlFor={id} className={hideLabel ? "sr-only" : "text-xs"}>{label}</Label>
      {children}
      {hint && !error && <p id={`${id}-note`} className="text-xs text-muted-foreground">{hint}</p>}
      {error && <p id={`${id}-note`} role="alert" className="text-xs text-danger">{error}</p>}
    </div>
  );
}

function useField({ control, name, hint }) {
  const id = useId();
  const { field: { ref: inputRef, ...field }, fieldState } = useController({ control, name });
  const error = fieldState.error?.message;
  return {
    field,
    inputRef,
    frame: { id, error, hint },
    aria: { id, "aria-invalid": error ? true : undefined, "aria-describedby": error || hint ? `${id}-note` : undefined },
  };
}

export function TextField({ control, name, label, hint, hideLabel, className, onBlur, ...props }) {
  const { field, inputRef, frame, aria } = useField({ control, name, hint });
  return (
    <Field label={label} hideLabel={hideLabel} className={className} {...frame}>
      <Input {...field} {...aria} ref={inputRef} {...props} onBlur={() => { field.onBlur(); onBlur?.(); }} />
    </Field>
  );
}

/** Isian teks bebas dengan saran dari data yang sudah ada. */
export function SuggestField({ suggestions, ...props }) {
  const listId = useId();
  return (
    <>
      <TextField {...props} list={listId} autoComplete="off" />
      <datalist id={listId}>{suggestions.map((s) => <option key={s} value={s} />)}</datalist>
    </>
  );
}

export function MoneyField({ control, name, label, hint, hideLabel, className }) {
  const { field, inputRef, frame, aria } = useField({ control, name, hint });
  return (
    <Field label={label} hideLabel={hideLabel} className={className} {...frame}>
      <div className="relative">
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-muted-foreground">Rp</span>
        <Input
          {...field}
          {...aria}
          ref={inputRef}
          inputMode="numeric"
          autoComplete="off"
          className="pl-9 tabular-nums"
          value={field.value === null ? "" : formatNumber(field.value)}
          onChange={(e) => field.onChange(parseMoney(e.target.value))}
        />
      </div>
    </Field>
  );
}

export function SelectField({ control, name, label, hint, options, noneLabel, placeholder = "Pilih", disabled, className, onValueChange }) {
  const { field, inputRef, frame, aria } = useField({ control, name, hint });
  const change = (value) => {
    const next = value === NONE ? null : value;
    field.onChange(next);
    onValueChange?.(next);
  };
  return (
    <Field label={label} className={className} {...frame}>
      <Select value={field.value ?? (noneLabel ? NONE : "")} onValueChange={change} disabled={disabled}>
        <SelectTrigger {...aria} ref={inputRef} className="w-full"><SelectValue placeholder={placeholder} /></SelectTrigger>
        <SelectContent>
          {noneLabel && <SelectItem value={NONE}>{noneLabel}</SelectItem>}
          {options.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
        </SelectContent>
      </Select>
    </Field>
  );
}

const SIDES = [
  { value: "before", label: "Sebelum hari H" },
  { value: "day", label: "Tepat hari H" },
  { value: "after", label: "Sesudah hari H" },
];

/** Mengisi `offset_days` tanpa perlu menulis angka minus. */
export function OffsetField({ control, name, label, hint, hideLabel, className }) {
  const { field, inputRef, frame, aria } = useField({ control, name, hint });
  const { value } = field;
  // null berarti jumlah harinya sedang dikosongkan; arah bawaan "sebelum".
  const side = value === 0 ? "day" : value > 0 ? "after" : "before";
  const set = (nextSide, days) => {
    if (nextSide === "day") return field.onChange(0);
    if (!days) return field.onChange(null);
    field.onChange(nextSide === "after" ? days : -days);
  };
  return (
    <Field label={label} hideLabel={hideLabel} className={className} {...frame}>
      <div className="flex gap-2">
        {side !== "day" && (
          <Input
            {...aria}
            ref={inputRef}
            onBlur={field.onBlur}
            inputMode="numeric"
            autoComplete="off"
            className="w-16 shrink-0 tabular-nums"
            value={value === null ? "" : Math.abs(value)}
            onChange={(e) => set(side, Number(e.target.value.replace(/\D/g, "").slice(0, 3)))}
          />
        )}
        <Select value={side} onValueChange={(next) => set(next, Math.abs(value ?? 0) || 1)}>
          <SelectTrigger aria-label="Posisi terhadap hari H" id={side === "day" ? aria.id : undefined} className="min-w-0 flex-1"><SelectValue /></SelectTrigger>
          <SelectContent>{SIDES.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
        </Select>
      </div>
    </Field>
  );
}

/** Isi dialog baru dipasang saat dibuka, jadi nilai awal form selalu segar. */
export function FormDialog({ open, onOpenChange, title, description, className, children }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn("flex max-h-[92dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-xl", className)}>
        <DialogHeader className="gap-1 border-b py-4 pr-14 pl-4 sm:pl-6">
          <DialogTitle className="text-xl leading-tight font-semibold">{title}</DialogTitle>
          <DialogDescription className={description ? "" : "sr-only"}>{description ?? title}</DialogDescription>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}

export function DialogForm({ onSubmit, onCancel, pending, disabled, submitLabel, note, children }) {
  return (
    <form onSubmit={onSubmit} noValidate className="flex min-h-0 flex-col">
      <div className="flex min-h-0 flex-col gap-4 overflow-y-auto p-4 sm:px-6">{children}</div>
      <div className="flex flex-wrap items-center justify-end gap-3 border-t bg-muted p-4 sm:px-6">
        {note && <p className="mr-auto text-xs text-muted-foreground tabular-nums">{note}</p>}
        <Button type="button" variant="outline" onClick={onCancel}>Batal</Button>
        <Button type="submit" disabled={pending || disabled}>{pending ? "Menyimpan…" : submitLabel}</Button>
      </div>
    </form>
  );
}
