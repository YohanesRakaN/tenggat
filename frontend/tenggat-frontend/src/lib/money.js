const number = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

/** 1250000 → "Rp1.250.000" */
export function formatMoney(amount) {
  return `${amount < 0 ? "-" : ""}Rp${number.format(Math.abs(amount))}`;
}

export const formatNumber = (value) => number.format(value);

/** Ambil digit saja; uang selalu rupiah utuh. */
export function parseMoney(text) {
  const digits = String(text).replace(/\D/g, "").slice(0, 13);
  return digits === "" ? null : Number(digits);
}
