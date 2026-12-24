export function cn(
  ...inputs: Array<string | false | null | undefined>
): string {
  return inputs.filter(Boolean).join(" ");
}

const priceFormatter = new Intl.NumberFormat("tr-TR", {
  style: "currency",
  currency: "TRY",
  maximumFractionDigits: 0,
});

export function formatPrice(amount: number): string {
  return priceFormatter.format(amount).replace(/\s/g, "");
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} dk`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest > 0 ? `${hours} saat ${rest} dk` : `${hours} saat`;
}

export function formatRating(rating: number): string {
  return rating.toFixed(1).replace(".", ",");
}

export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toLocaleUpperCase("tr-TR");
}

/** "2026-12-26" -> { day: "26", month: "Ara", year: "2026" } */
export function getDateParts(isoDate: string): {
  day: string;
  month: string;
  year: string;
  full: string;
} {
  const date = new Date(`${isoDate}T12:00:00`);
  return {
    day: new Intl.DateTimeFormat("tr-TR", { day: "numeric" }).format(date),
    month: new Intl.DateTimeFormat("tr-TR", { month: "short" })
      .format(date)
      .replace(".", ""),
    year: new Intl.DateTimeFormat("tr-TR", { year: "numeric" }).format(date),
    full: new Intl.DateTimeFormat("tr-TR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(date),
  };
}
