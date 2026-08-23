export function toDate(value?: string | null) {
  return value ? new Date(value) : null;
}

export function formatDate(value?: string | null, language = "en") {
  const date = toDate(value);
  if (!date) return "Not set";
  return date.toLocaleDateString(language, {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}

export function daysUntil(value?: string | null) {
  const date = toDate(value);
  if (!date) return null;
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const target = new Date(date);
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
}

export function isWithinDays(value: string | undefined, days: number) {
  const remaining = daysUntil(value);
  return remaining !== null && remaining >= 0 && remaining <= days;
}

export function isExpired(value?: string | null) {
  const remaining = daysUntil(value);
  return remaining !== null && remaining < 0;
}

export function formatCurrency(amount: number | undefined, currencyCode: string) {
  if (amount === undefined || Number.isNaN(amount)) return null;
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: currencyCode,
      maximumFractionDigits: 2
    }).format(amount);
  } catch {
    return `${currencyCode} ${amount.toFixed(2)}`;
  }
}
