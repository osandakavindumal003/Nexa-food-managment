import { formatPct } from "@/lib/format";

export function ProgressBar({ value }: { value: number }) {
  const width = Math.max(0, Math.min(value, 1)) * 100;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <div className={`bar${value > 1 ? " over" : ""}`}>
        <span style={{ width: `${width}%` }} />
      </div>
      <span>{formatPct(value)}</span>
    </div>
  );
}
