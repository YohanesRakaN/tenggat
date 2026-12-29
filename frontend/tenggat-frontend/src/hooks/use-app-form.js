"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

/** React Hook Form + Zod. `submitWith` mengirim nilai ke mutation. */
export function useAppForm({ schema, defaultValues }) {
  const form = useForm({ resolver: zodResolver(schema), defaultValues });
  const submitWith = (mutation, { map = (v) => v, onDone } = {}) =>
    form.handleSubmit((values) => mutation.mutate(map(values), { onSuccess: (data) => onDone?.(data) }));
  return { ...form, submitWith };
}
