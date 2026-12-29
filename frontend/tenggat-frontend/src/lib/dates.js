// Tanggal kalender selalu berupa string "YYYY-MM-DD" (kolom `date` di database).
// Hitungan dilakukan dalam UTC supaya tidak bergeser karena zona waktu browser.
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const MONTHS_LONG = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
export const WEEKDAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

const parse = (iso) => new Date(`${iso}T00:00:00Z`);
const toIso = (date) => date.toISOString().slice(0, 10);

export function addDays(iso, days) {
  const date = parse(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return toIso(date);
}

/** Selisih hari dari `from` ke `to`; positif jika `to` lebih akhir. */
export function diffDays(from, to) {
  return Math.round((parse(to) - parse(from)) / 86_400_000);
}

/** 22 Nov 2026 */
export function formatDate(iso) {
  if (!iso) return "-";
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/** 22 Nov */
export function formatShortDate(iso) {
  const [, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]}`;
}

export function formatDateRange(start, end) {
  if (!end || start === end) return formatDate(start);
  const first = start.slice(0, 4) === end.slice(0, 4) ? formatShortDate(start) : formatDate(start);
  return `${first} – ${formatDate(end)}`;
}

/** -14 → "H-14", 0 → "H", 3 → "H+3" */
export function formatOffset(days) {
  if (days === 0) return "H";
  return days < 0 ? `H-${-days}` : `H+${days}`;
}

/** Posisi suatu tanggal terhadap hari H. */
export const offsetLabel = (eventStart, iso) => formatOffset(diffDays(eventStart, iso));

/** Tanggal hari ini menurut zona waktu tertentu. */
export function todayIn(timezone) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export const monthOf = (iso) => iso.slice(0, 7);

export function formatMonth(month) {
  const [y, m] = month.split("-").map(Number);
  return `${MONTHS_LONG[m - 1]} ${y}`;
}

export function shiftMonth(month, delta) {
  const [y, m] = month.split("-").map(Number);
  return toIso(new Date(Date.UTC(y, m - 1 + delta, 1))).slice(0, 7);
}

/** Semua tanggal pada kisi bulan, dimulai hari Senin. */
export function monthGrid(month) {
  const first = `${month}-01`;
  const lead = (parse(first).getUTCDay() + 6) % 7;
  const length = diffDays(first, `${shiftMonth(month, 1)}-01`);
  const cells = Math.ceil((lead + length) / 7) * 7;
  return Array.from({ length: cells }, (_, i) => addDays(first, i - lead));
}
