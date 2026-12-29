// Aturan F8: peringatan mulai 80%, "melebihi anggaran" di atas 100%.
export function budgetStatus(planned, actual) {
  const remaining = planned - actual;
  let level = "ok";
  if (actual > planned) level = "over";
  else if (planned > 0 && actual * 100 >= planned * 80) level = "warning";
  // Dibulatkan ke bawah agar 79,9% tidak tampil sebagai 80% tanpa peringatan.
  const percent = planned > 0 ? Math.floor((actual * 100) / planned) : null;
  return { planned, actual, remaining, percent, level };
}

/** Total beberapa event; `spent` sudah dihitung database. */
export function totalBudget(events) {
  const sum = (key) => events.reduce((total, event) => total + event[key], 0);
  return budgetStatus(sum("budget"), sum("spent"));
}
