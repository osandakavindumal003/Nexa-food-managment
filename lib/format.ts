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
  return `${value.toLocaleString("en-LK", { maximumFractionDigits: 2 })} kg`;
}

export function formatRs(value: number): string {
  return `Rs ${formatNumber(value, 2)}`;
}

export function formatPaid(value: number): string {
  return value > 0 ? formatRs(value) : "—";
}

export function todayColombo(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Colombo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function addDays(iso: string, days: number): string {
  const date = new Date(`${iso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function addYears(iso: string, years: number): string {
  const date = new Date(`${iso}T00:00:00Z`);
  date.setUTCFullYear(date.getUTCFullYear() + years);
  return date.toISOString().slice(0, 10);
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

export function parsePackGrams(label: string | null): number | null {
  if (!label) return null;
  const grams = label.replace(",", "").match(/(\d+(?:\.\d+)?)\s*g\b/i);
  if (grams) return Number(grams[1]);
  const bare = label.trim().match(/^(\d+(?:\.\d+)?)$/);
  return bare ? Number(bare[1]) : null;
}

export function greeting(now = new Date()): string {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Colombo",
      hour: "numeric",
      hour12: false,
    }).format(now),
  );
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function countdown(dispatchOn: string | null) {
  if (!dispatchOn) return null;
  const end = new Date(`${dispatchOn}T23:59:59+05:30`);
  const diff = end.getTime() - Date.now();
  const overdue = diff < 0;
  const abs = Math.abs(diff);
  return {
    overdue,
    days: Math.floor(abs / 86_400_000),
    hours: Math.floor((abs % 86_400_000) / 3_600_000),
  };
}

export function formatClock(totalSeconds: number) {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = seconds % 60;
  return {
    hours: String(hours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(rest).padStart(2, "0"),
  };
}

export function needKg(packs: number, packSizeG: number | null): number | null {
  if (packSizeG == null) return null;
  return (packs * packSizeG) / 1000;
}
