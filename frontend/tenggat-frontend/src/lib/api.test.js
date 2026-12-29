import { afterEach, describe, expect, it, vi } from "vitest";
import { deleteEvent, listEvents, rescheduleEvent, updateTask } from "./api";

/** API tiruan: menyimpan baris per alamat, dan bisa menggagalkan satu PUT. */
function fakeApi(rows, { failPut } = {}) {
  let failed = false;
  const json = (status, data) => new Response(JSON.stringify(data), { status });
  vi.stubGlobal("fetch", vi.fn(async (url, { method, body }) => {
    const path = new URL(url).pathname.replace("/api", "");
    if (path === "/tasks") return json(200, Object.entries(rows).filter(([k]) => k.startsWith("/tasks/")).map(([, v]) => v));
    if (method === "PUT") {
      if (path === failPut && !failed) { failed = true; return json(500, { error: "Terjadi kesalahan di server" }); }
      rows[path] = JSON.parse(body);
    }
    return json(200, rows[path]);
  }));
  return rows;
}
const seed = () => ({
  "/events/1": { id: 1, name: "A", start_date: "2026-11-22", end_date: "2026-11-23" },
  "/tasks/1": { id: 1, event_id: 1, title: "x", due_date: "2026-11-08", status: "todo" },
  "/tasks/2": { id: 2, event_id: 1, title: "y", due_date: "2026-11-10", status: "done" },
  "/tasks/3": { id: 3, event_id: 1, title: "z", due_date: "2026-11-21", status: "doing" },
});
const shift = { start_date: "2026-11-29", expectedStart: "2026-11-22" };

afterEach(() => vi.unstubAllGlobals());

describe("permintaan", () => {
  it("meneruskan pesan galat API", async () => {
    vi.stubGlobal("fetch", async () => new Response('{"error":"Data tidak ditemukan"}', { status: 404 }));
    await expect(listEvents()).rejects.toMatchObject({ status: 404, message: "Data tidak ditemukan" });
  });
  it("galat teks biasa dan API mati tetap terbaca", async () => {
    vi.stubGlobal("fetch", async () => new Response("404 page not found", { status: 404 }));
    await expect(listEvents()).rejects.toMatchObject({ status: 404 });
    vi.stubGlobal("fetch", async () => { throw new TypeError("Failed to fetch"); });
    await expect(listEvents()).rejects.toMatchObject({ status: 0 });
  });
  it("204 tidak dibaca sebagai JSON", async () => {
    vi.stubGlobal("fetch", async () => new Response(null, { status: 204 }));
    await expect(deleteEvent(1)).resolves.toBeNull();
  });
  it("PUT sebagian tidak menghapus field lain", async () => {
    const rows = fakeApi(seed());
    await updateTask(1, { status: "done" });
    expect(rows["/tasks/1"]).toEqual({ ...seed()["/tasks/1"], status: "done" });
  });
});

describe("geser tanggal", () => {
  it("menyimpan event dan tugas yang belum selesai", async () => {
    const rows = fakeApi(seed());
    await rescheduleEvent(1, shift);
    expect(rows["/events/1"]).toMatchObject({ start_date: "2026-11-29", end_date: "2026-11-30" });
    expect([1, 2, 3].map((id) => rows[`/tasks/${id}`].due_date)).toEqual(["2026-11-15", "2026-11-10", "2026-11-28"]);
  });
  it("mengembalikan semuanya bila satu gagal", async () => {
    const rows = fakeApi(seed(), { failPut: "/tasks/3" });
    await expect(rescheduleEvent(1, shift)).rejects.toThrow("tidak ada tanggal yang berubah");
    expect(rows).toEqual(seed());
  });
  it("menolak bila tanggal sudah berubah sejak pratinjau", async () => {
    const rows = fakeApi(seed());
    await expect(rescheduleEvent(1, { ...shift, expectedStart: "2026-11-20" })).rejects.toMatchObject({ status: 409 });
    expect(rows).toEqual(seed());
  });
});
