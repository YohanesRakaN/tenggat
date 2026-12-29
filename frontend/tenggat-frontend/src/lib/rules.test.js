import { describe, expect, it } from "vitest";
import { budgetStatus, totalBudget } from "./budget";
import { findConflicts } from "./conflicts";
import { toCsv } from "./csv";
import { addDays, diffDays, formatDate, formatOffset, monthGrid, todayIn } from "./dates";
import { formatMoney } from "./money";
import { defaultPeriod, initialPeriod, listPeriods } from "./periods";
import { buildReschedule } from "./reschedule";

describe("hitung tanggal", () => {
  it.each([
    ["2026-11-22", -14, "2026-11-08"],
    ["2026-11-22", 0, "2026-11-22"],
    ["2026-11-22", 3, "2026-11-25"],
    ["2027-01-05", -14, "2026-12-22"],
    ["2028-03-01", -1, "2028-02-29"],
    ["2027-03-01", -1, "2027-02-28"],
  ])("%s %i hari → %s", (from, days, expected) => {
    expect(addDays(from, days)).toBe(expected);
    expect(diffDays(from, expected)).toBe(days);
  });
  it("format", () => {
    expect([formatOffset(-14), formatOffset(0), formatOffset(3)]).toEqual(["H-14", "H", "H+3"]);
    expect(formatDate("2026-11-22")).toBe("22 Nov 2026");
    expect(formatMoney(1250000)).toBe("Rp1.250.000");
    expect(todayIn("Asia/Jakarta")).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
  it("kisi bulan mulai Senin", () => {
    const grid = monthGrid("2026-11");
    expect(grid[0]).toBe("2026-10-26");
    expect(grid.length % 7).toBe(0);
    expect(grid).toContain("2026-11-30");
  });
});

describe("geser tanggal", () => {
  const event = { start_date: "2026-11-22", end_date: "2026-11-23" };
  const tasks = [
    { id: 1, due_date: "2026-11-08", status: "todo" },
    { id: 2, due_date: "2026-11-12", status: "done" },
  ];
  it("hanya yang belum done ikut bergeser, lama event tetap", () => {
    const plan = buildReschedule(event, tasks, "2026-11-29", "2026-11-10");
    expect(plan.rows.map((r) => [r.task.id, r.new_due_date])).toEqual([[1, "2026-11-15"], [2, "2026-11-12"]]);
    expect(plan).toMatchObject({ delta: 7, end_date: "2026-11-30", movedCount: 1 });
    expect(plan.rows[0]).toMatchObject({ wasLate: true, isLate: false });
  });
  it("menandai deadline baru yang sudah lewat", () => {
    expect(buildReschedule(event, tasks, "2026-11-15", "2026-11-10").rows[0].isLate).toBe(true);
  });
});

describe("anggaran", () => {
  it.each([
    [100, 79, "ok"], [100, 80, "warning"], [100, 100, "warning"], [100, 101, "over"], [0, 0, "ok"], [0, 1, "over"],
  ])("rencana %i realisasi %i → %s", (planned, actual, level) => expect(budgetStatus(planned, actual).level).toBe(level));
  it("total beberapa event", () => {
    expect(totalBudget([{ budget: 100, spent: 30 }, { budget: 50, spent: 100 }])).toMatchObject({ planned: 150, actual: 130, remaining: 20, level: "warning" });
  });
});

describe("bentrok", () => {
  const base = { id: 1, status: "planned", start_date: "2026-11-22", end_date: "2026-11-22", pic: "Nadia", location: " Aula " };
  const other = { ...base, id: 2, pic: "Raka", location: "aula" };
  it("dibandingkan tanpa huruf besar dan spasi", () => {
    expect(findConflicts(base, [other])[0].reasons).toEqual(["lokasi"]);
    expect(findConflicts(base, [{ ...other, pic: "nadia " }])[0].reasons).toEqual(["PIC", "lokasi"]);
  });
  it("diabaikan bila dibatalkan, kosong, atau tanggal berbeda", () => {
    expect(findConflicts(base, [{ ...other, status: "cancelled" }, { ...other, start_date: "2026-11-23", end_date: "2026-11-23" }])).toEqual([]);
    expect(findConflicts({ ...base, pic: "", location: "" }, [{ ...other, pic: "", location: "" }])).toEqual([]);
  });
});

describe("periode", () => {
  const event = (period, start_date, status = "planned") => ({ period, start_date, end_date: start_date, status });
  it("berganti setiap Agustus", () => {
    expect([defaultPeriod("2026-07-31"), defaultPeriod("2026-08-01")]).toEqual(["2025/2026", "2026/2027"]);
  });
  it("disusun dari event dan dibuka di event terdekat", () => {
    const events = [event("2025/2026", "2026-01-10"), event("2026/2027", "2027-01-10"), event("2027/2028", "2027-09-10")];
    expect(listPeriods(events, "2026-12-29")).toEqual(["2027/2028", "2026/2027", "2025/2026"]);
    expect(initialPeriod(events, "2026-12-29")).toBe("2026/2027");
    expect(initialPeriod(events, "2030-01-01")).toBe("2027/2028");
    expect([listPeriods([], "2026-12-29"), initialPeriod([], "2026-12-29")]).toEqual([["2026/2027"], "2026/2027"]);
  });
});

it("CSV mencegah rumus dan membiarkan angka", () => {
  expect(toCsv([["=SUM(A1)", "@x", -5, 'a "b", c']])).toBe(`'=SUM(A1),'@x,-5,"a ""b"", c"`);
});
