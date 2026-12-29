// Aturan F7. Bentrok hanya peringatan, tidak pernah menghalangi penyimpanan.
const same = (a, b) => Boolean(a?.trim()) && a.trim().toLowerCase() === b?.trim().toLowerCase();

/** Daftar event yang bentrok dengan `event`, beserta alasannya. */
export function findConflicts(event, others) {
  if (!event.start_date || !event.end_date || event.status === "cancelled") return [];
  return others.flatMap((other) => {
    if (other.id === event.id || other.status === "cancelled") return [];
    if (event.start_date > other.end_date || other.start_date > event.end_date) return [];
    const reasons = [];
    if (same(event.pic, other.pic)) reasons.push("PIC");
    if (same(event.location, other.location)) reasons.push("lokasi");
    return reasons.length ? [{ event: other, reasons }] : [];
  });
}

/** Semua pasangan bentrok, tanpa pasangan ganda. */
export function findAllConflicts(events) {
  return events.flatMap((event, i) =>
    findConflicts(event, events.slice(i + 1)).map((c) => ({ ...c, source: event })),
  );
}
