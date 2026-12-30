export function formatIDR(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.round(amount) : 0;
  const isNegative = safeAmount < 0;
  const formattedDigits = Math.abs(safeAmount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${isNegative ? "-" : ""}Rp ${formattedDigits}`;
}

export function formatWeight(grams: number): string {
  const safeGrams = Math.max(0, Math.round(grams));
  if (safeGrams >= 1000) {
    const kg = safeGrams / 1000;
    return `${kg % 1 === 0 ? kg.toFixed(0) : kg.toFixed(1).replace(".", ",")} kg`;
  }
  return `${safeGrams} gr`;
}

export function formatOrderNumber(
  date: Date,
  sequence: number,
  randomSuffix?: string
): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const seq = String(Math.max(1, Math.floor(sequence))).padStart(3, "0");
  const cleanSuffix = randomSuffix
    ?.trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
  return cleanSuffix
    ? `NS-${year}${month}${day}-${seq}-${cleanSuffix}`
    : `NS-${year}${month}${day}-${seq}`;
}

const shortDateTimeFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export function formatShortDateTimeID(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return "";
  }
  return shortDateTimeFormatter.format(parsed);
}
