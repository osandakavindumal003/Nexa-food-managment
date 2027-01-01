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

  return (
    <section className="card">
      <h2>Packs by day</h2>
      <div className="range-btns">
        {(["7D", "1M", "1Y", "Custom"] as const).map((item) => (
          <button
            key={item}
            type="button"
            className={range === item ? "active" : undefined}
            onClick={() => setRange(item)}
          >
            {item}
          </button>
        ))}
      </div>
      {range === "Custom" ? (
        <div className="form-grid">
          <div className="field">
            <label>From</label>
            <input type="date" value={from} onChange={(event) => setFrom(event.target.value)} />
          </div>
          <div className="field">
            <label>To</label>
            <input type="date" value={to} onChange={(event) => setTo(event.target.value)} />
          </div>
        </div>
      ) : null}
      {visible.length === 0 ? (
        <p className="empty-note">No daily production in this range.</p>
      ) : (
        <>
          <p className="chart-avg-label">Avg {formatNumber(avg, 0)}</p>
          <div className="chart-scroll">
            <div className="chart">
              <div className="chart-avg" style={{ bottom: `${28 + (avg / max) * 160}px` }} />
              {visible.map((point) => (
                <div key={point.date} className="chart-col" title={`${point.date}: ${point.packs}`}>
                  <div
                    className="chart-bar"
                    style={{ height: `${Math.max(8, (point.packs / max) * 160)}px` }}
                  />
                  <small>{point.date.slice(5)}</small>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
