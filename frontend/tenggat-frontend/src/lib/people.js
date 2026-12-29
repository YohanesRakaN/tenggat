import { picLabel } from "./labels";

// Select tidak menerima nilai kosong.
const NO_PIC = "__none";

/** Pilihan PIC dari nama yang ada di data; "" berarti belum ada PIC. */
export function picOptions(rows) {
  const names = [...new Set(rows.map((r) => r.pic))].sort((a, b) => a.localeCompare(b, "id"));
  return [{ value: "all", label: "Semua PIC" }, ...names.map((n) => ({ value: n || NO_PIC, label: picLabel(n) }))];
}

export const matchesPic = (row, pic) => pic === "all" || (row.pic || NO_PIC) === pic;
