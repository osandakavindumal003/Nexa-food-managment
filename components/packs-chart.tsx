"use client";

import { useMemo, useState } from "react";
import { formatNumber } from "@/lib/format";

type Point = { date: string; packs: number };

function addDays(iso: string, days: number) {
  const date = new Date(`${iso}T00:00:00`);
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

export function PacksChart({ points }: { points: Point[] }) {
  const latest = points.at(-1)?.date ?? new Date().toISOString().slice(0, 10);
  const [range, setRange] = useState<"7D" | "1M" | "1Y" | "Custom">("1M");
  const [from, setFrom] = useState(addDays(latest, -30));
  const [to, setTo] = useState(latest);

  const visible = useMemo(() => {
    const start =
      range === "7D"
        ? addDays(latest, -6)
        : range === "1M"
          ? addDays(latest, -30)
          : range === "1Y"
            ? addDays(latest, -365)
            : from;
    const end = range === "Custom" ? to : latest;
    return points.filter((point) => point.date >= start && point.date <= end);
  }, [points, range, from, to, latest]);

  const max = Math.max(...visible.map((point) => point.packs), 1);
  const avg = visible.length
    ? visible.reduce((sum, point) => sum + point.packs, 0) / visible.length
    : 0;
  const rangeClass =
    range === "7D"
      ? "packs-by-day-chart-7d"
      : range === "1Y"
        ? "packs-by-day-chart-1y"
        : range === "Custom"
          ? "packs-by-day-chart-custom"
          : "packs-by-day-chart-1m";

  return (
    <section className="packs-by-day-panel">
      <div className="packs-by-day-header">
        <div className="packs-by-day-heading">
          <h2 className="packs-by-day-title">Packs by day</h2>
          <p className="packs-by-day-meta">
            {visible.length === 0 ? "No daily production in this range." : `Avg ${formatNumber(avg, 0)}`}
          </p>
        </div>
        <div className="packs-by-day-range-wrap">
          <div className="packs-by-day-range" role="tablist" aria-label="Chart range">
            {(["7D", "1M", "1Y", "Custom"] as const).map((item) => (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={range === item}
                className={`packs-by-day-range-btn${range === item ? " is-active" : ""}`}
                onClick={() => setRange(item)}
              >
                {item}
              </button>
            ))}
          </div>
          {range === "Custom" ? (
            <div className="packs-by-day-custom">
              <label className="packs-by-day-custom-field">
                From
                <input
                  className="packs-by-day-custom-input"
                  type="date"
                  value={from}
                  onChange={(event) => setFrom(event.target.value)}
                />
              </label>
              <label className="packs-by-day-custom-field">
                To
                <input
                  className="packs-by-day-custom-input"
                  type="date"
                  value={to}
                  onChange={(event) => setTo(event.target.value)}
                />
              </label>
            </div>
          ) : null}
        </div>
      </div>
      {visible.length === 0 ? (
        <p className="empty-note">No daily production in this range.</p>
      ) : (
        <div className={`packs-by-day-chart ${rangeClass}`}>
          <div className="packs-by-day-plot">
            <div
              className="packs-by-day-avg"
              style={{ bottom: `${Math.max(8, (avg / max) * 100)}%` }}
            >
              <span className="packs-by-day-avg-line" />
            </div>
            {visible.map((point) => (
              <div
                key={point.date}
                className={`packs-by-day-col${point.packs === 0 ? " is-empty" : ""}`}
                title={`${point.date}: ${point.packs}`}
              >
                <span className="packs-by-day-value">{formatNumber(point.packs)}</span>
                <span
                  className="packs-by-day-bar"
                  style={{ height: `${Math.max(4, (point.packs / max) * 100)}%` }}
                />
              </div>
            ))}
          </div>
          <div className="packs-by-day-axis">
            {visible.map((point) => (
              <span key={point.date} className="packs-by-day-label">
                {point.date.slice(5)}
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
