import { z } from "zod";

// Validasi klien hanya untuk kenyamanan; validasi server yang menentukan.
const text = (label, max = 120) =>
  z.string().trim().min(1, `${label} wajib diisi.`).max(max, `${label} maksimal ${max} karakter.`);
const optionalText = (label, max = 120) => z.string().trim().max(max, `${label} maksimal ${max} karakter.`);
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pilih tanggal.");
const offset = z.number({ error: "Isi jumlah hari." }).int("Isi bilangan bulat.").min(-365, "Maksimal 365 hari.").max(365, "Maksimal 365 hari.");

export const eventSchema = z
  .object({
    name: text("Nama event"),
    period: text("Periode", 60),
    start_date: date,
    end_date: date,
    location: optionalText("Lokasi", 200),
    pic: optionalText("PIC"),
    budget: z.number({ error: "Isi nominal, boleh 0." }).int().min(0, "Nominal minimal 0."),
  })
  .refine((v) => v.end_date >= v.start_date, { path: ["end_date"], error: "Tanggal selesai tidak boleh sebelum tanggal mulai." });

/** `due_mode` dan `offset_days` hanya alat bantu isian; yang disimpan `due_date`. */
export const taskSchema = z
  .object({
    title: text("Judul tugas", 160),
    pic: optionalText("PIC"),
    status: z.enum(["todo", "doing", "done"]),
    due_mode: z.enum(["relative", "fixed"]),
    offset_days: z.number().nullable(),
    due_date: z.string(),
  })
  .superRefine((v, ctx) => {
    const [path, schema, value] =
      v.due_mode === "relative" ? ["offset_days", offset, v.offset_days] : ["due_date", date, v.due_date];
    const result = schema.safeParse(value);
    if (!result.success) ctx.addIssue({ code: "custom", path: [path], message: result.error.issues[0].message });
  });

export const expenseSchema = z.object({
  amount: z.number({ error: "Isi nominal." }).int().positive("Nominal harus lebih dari 0."),
  spent_on: date,
  description: text("Keterangan", 200),
  paid_by: optionalText("Pembayar"),
});
