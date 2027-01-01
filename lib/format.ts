export function num(value: unknown): number {
  if (value == null || value === "") return 0;
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

export function dateOnly(value: unknown): string {
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }
  const text = String(value ?? "");
  return text.slice(0, 10);
}

export function formatDate(value: unknown): string {
  const iso = dateOnly(value);
  if (!iso) return "—";
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatNumber(value: number, digits = 0): string {
  return value.toLocaleString("en-LK", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function formatKg(value: number | null): string {
  if (value == null) return "—";
  return `${formatNumber(value, 2)} kg`;
}

export function formatRs(value: number): string {
  return `Rs ${formatNumber(value, 0)}`;
}

export function formatPct(value: number): string {
  return `${formatNumber(value * 100, 1)}%`;
}

export function moq(cartons: number, packsPerCarton: number): number {
  return cartons * packsPerCarton;
}

export function pct(part: number, whole: number): number {
  return whole === 0 ? 0 : part / whole;
}

export function productionKg(packSizeG: number | null, totalCount: number): number | null {
  if (packSizeG == null) return null;
  return (packSizeG * totalCount) / 1000;
}

export function trimName(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}
