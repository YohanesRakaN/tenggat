// Satu-satunya pintu ke API Go. Kontraknya ada di backend/API.md.
import { ApiError } from "./api-error";
import { addDays, diffDays } from "./dates";

const API = process.env.NEXT_PUBLIC_API_URL || "https://tenggat-three.vercel.app/api";

async function request(path, { method = "GET", body } = {}) {
  let res;
  try {
    res = await fetch(API + path, {
      method,
      cache: "no-store",
      ...(body && { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
    });
  } catch {
    throw new ApiError(0, "API tidak bisa dihubungi. Pastikan backend berjalan, lalu coba lagi.");
  }
  if (res.status === 204) return null;
  // 404 dan 405 dari router Go berupa teks biasa, bukan JSON.
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, data?.error ?? `Permintaan gagal (${res.status}).`);
  return data;
}

// PUT mengganti seluruh data, jadi perubahan sebagian digabung dengan data terbaru dulu.
async function merge(path, values) {
  const current = await request(path);
  return request(path, { method: "PUT", body: { ...current, ...values } });
}

export const listEvents = () => request("/events");
export const getEvent = (id) => request(`/events/${id}`);
export const createEvent = (values) => request("/events", { method: "POST", body: values });
export const updateEvent = (id, values) => merge(`/events/${id}`, values);
export const deleteEvent = (id) => request(`/events/${id}`, { method: "DELETE" });

export const listTasks = (eventId) => request(eventId ? `/tasks?event_id=${eventId}` : "/tasks");
export const createTask = (values) => request("/tasks", { method: "POST", body: values });
export const updateTask = (id, values) => merge(`/tasks/${id}`, values);
export const deleteTask = (id) => request(`/tasks/${id}`, { method: "DELETE" });

export const listExpenses = () => request("/expenses");
export const createExpense = (values) => request("/expenses", { method: "POST", body: values });
export const updateExpense = (id, values) => merge(`/expenses/${id}`, values);
export const deleteExpense = (id) => request(`/expenses/${id}`, { method: "DELETE" });

/** Menyalin event beserta tugasnya. Pengeluaran tidak ikut disalin. */
export async function duplicateEvent(id) {
  const [source, tasks] = await Promise.all([getEvent(id), listTasks(id)]);
  const copy = await createEvent({ ...source, name: `${source.name} (salinan)`, status: "planned" });
  try {
    for (const task of tasks) await createTask({ ...task, event_id: copy.id, status: "todo" });
  } catch (error) {
    // Menghapus event ikut menghapus tugasnya, jadi tidak tertinggal salinan setengah jadi.
    await deleteEvent(copy.id).catch(() => {});
    throw error;
  }
  return copy;
}

/**
 * Menggeser event dan semua tugasnya yang belum selesai sejauh selisih harinya.
 * API belum punya endpoint satu transaksi, jadi bila satu permintaan gagal,
 * yang sudah tersimpan dikembalikan ke tanggal semula. `expectedStart` adalah
 * tanggal mulai yang dilihat pengguna di pratinjau.
 */
export async function rescheduleEvent(id, { start_date, expectedStart }) {
  const [event, tasks] = await Promise.all([getEvent(id), listTasks(id)]);
  if (event.start_date !== expectedStart)
    throw new ApiError(409, "Tanggal event ini baru saja diubah. Periksa ulang pratinjaunya.");
  const delta = diffDays(event.start_date, start_date);
  const save = (path, body) => request(path, { method: "PUT", body });
  const undo = [];
  try {
    undo.push([`/events/${id}`, event]);
    const moved = await save(`/events/${id}`, { ...event, start_date, end_date: addDays(event.end_date, delta) });
    for (const task of tasks.filter((t) => t.status !== "done")) {
      undo.push([`/tasks/${task.id}`, task]);
      await save(`/tasks/${task.id}`, { ...task, due_date: addDays(task.due_date, delta) });
    }
    return moved;
  } catch (error) {
    const results = await Promise.allSettled(undo.map(([path, body]) => save(path, body)));
    // 404: datanya sudah dihapus orang lain, jadi tidak ada yang perlu dikembalikan.
    const stuck = results.some((r) => r.status === "rejected" && r.reason.status !== 404);
    throw new ApiError(
      error.status,
      stuck
        ? "Geser tanggal terhenti dan sebagian tanggal mungkin sudah berubah. Periksa tanggal event dan tugasnya."
        : `Geser tanggal dibatalkan, tidak ada tanggal yang berubah. ${error.message}`,
    );
  }
}
