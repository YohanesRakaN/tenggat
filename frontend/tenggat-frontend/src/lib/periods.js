// API menyimpan periode sebagai teks di tiap event, misalnya "2026/2027".
// Daftar periode karena itu disusun dari event yang ada.

/** Periode kepengurusan yang memuat `today`; berganti setiap Agustus. */
export function defaultPeriod(today) {
  const [year, month] = today.split("-").map(Number);
  const start = month >= 8 ? year : year - 1;
  return `${start}/${start + 1}`;
}

/** Periode terbaru lebih dulu. Tanpa event, hanya periode berjalan. */
export function listPeriods(events, today) {
  const names = [...new Set(events.map((e) => e.period))];
  return names.length ? names.sort((a, b) => b.localeCompare(a, "id", { numeric: true })) : [defaultPeriod(today)];
}

/** Periode yang dibuka pertama kali: milik event terdekat, atau event terakhir. */
export function initialPeriod(events, today) {
  const sorted = [...events].sort((a, b) => a.start_date.localeCompare(b.start_date));
  const next = sorted.find((e) => e.end_date >= today && e.status !== "cancelled");
  return (next ?? sorted.at(-1))?.period ?? defaultPeriod(today);
}
