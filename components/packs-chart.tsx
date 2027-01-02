"use client";

import { useMemo, useState } from "react";
import { addDays, formatNumber, todayColombo } from "@/lib/format";

type Point = { date: string; packs: number };

function monthKey(iso: string) {
  return iso.slice(0, 7);
}

function addMonths(iso: string, months: number) {
  const date = new Date(`${iso.slice(0, 7)}-01T00:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + months);
  return date.toISOString().slice(0, 7);
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function PacksChart({ points }: { points: Point[] }) {
  const today = todayColombo();
  const [range, setRange] = useState<"7D" | "1M" | "1Y" | "Custom">("1M");
  const [from, setFrom] = useState(`${Number(today.slice(0, 4)) - 1}-01-01`);
  const [to, setTo] = useState(today);
  const byDate = useMemo(() => new Map(points.map((point) => [point.date, point.packs])), [points]);

  const visible = useMemo(() => {
    if (range === "1Y") {
      const end = monthKey(today);
      const start = addMonths(today, -12);
      const months: Point[] = [];
      for (let key = start; key <= end; key = addMonths(`${key}-01`, 1)) {
        const packs = points
          .filter((point) => monthKey(point.date) === key)
          .reduce((sum, point) => sum + point.packs, 0);
        months.push({ date: key, packs });
      }
      return months;
    }
    const start = range === "7D" ? addDays(today, -6) : range === "1M" ? addDays(today, -31) : from;
    const end = range === "Custom" ? to : today;
    const days: Point[] = [];
    for (let date = start; date <= end; date = addDays(date, 1)) {
      days.push({ date, packs: byDate.get(date) ?? 0 });
    }
    return days;
  }, [points, range, from, to, today, byDate]);

  const max = Math.max(...visible.map((point) => point.packs), 1);
  const active = visible.filter((point) => point.packs > 0);
  const total = visible.reduce((sum, point) => sum + point.packs, 0);
  const avg = visible.length ? total / visible.length : 0;
  const meta =
    visible.length === 0
      ? "No daily production in this range."
      : range === "1Y"
        ? `${active.length} / ${visible.length} production months · Avg ${formatNumber(Math.round(avg))} / month`
        : `${active.length} / ${visible.length} production days · Avg ${formatNumber(Math.round(avg))} / day`;

  return (
    <section className="packs-by-day-panel">
      <div className="packs-by-day-header">
        <div className="packs-by-day-heading">
          <h2 className="packs-by-day-title">Packs by day</h2>
          <p className="packs-by-day-meta">{meta}</p>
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
                <input className="packs-by-day-custom-input" type="date" value={from} onChange={(event) => setFrom(event.target.value)} />
              </label>
              <label className="packs-by-day-custom-field">
                To
                <input className="packs-by-day-custom-input" type="date" value={to} onChange={(event) => setTo(event.target.value)} />
              </label>
            </div>
          ) : null}
        </div>
      </div>
      {active.length === 0 ? (
        <p className="empty-note">No daily production in this range.</p>
      ) : (
        <div className={`packs-by-day-chart${visible.length > 40 ? " is-dense" : ""}${visible.length > 14 ? " is-wide" : ""}`}>
          <div className="packs-by-day-plot">
            <div className="packs-by-day-avg" style={{ bottom: `${Math.max(8, (avg / max) * 100)}%` }}>
              <span className="packs-by-day-avg-line" />
              <span className="packs-by-day-avg-label">Avg {formatNumber(Math.round(avg))}</span>
            </div>
            {visible.map((point) => (
              <div
                key={point.date}
                className={`packs-by-day-col${point.packs === 0 ? " is-empty" : ""}`}
                title={`${point.date}: ${point.packs}`}
              >
                {point.packs > 0 && visible.length <= 40 ? (
                  <span className="packs-by-day-value">{formatNumber(point.packs)}</span>
                ) : null}
                <span
                  className="packs-by-day-bar"
                  style={{ height: `${point.packs === 0 ? 0 : Math.max(4, (point.packs / max) * 100)}%` }}
                />
              </div>
            ))}
          </div>
          <div className="packs-by-day-axis">
            {visible.map((point, index) => {
              const show =
                range === "1Y" ||
                visible.length <= 40 ||
                index === 0 ||
                index === visible.length - 1 ||
                point.date.slice(8, 10) === "01";
              return (
                <span key={point.date} className="packs-by-day-label">
                  {show
                    ? range === "1Y"
                      ? MONTHS[Number(point.date.slice(5, 7)) - 1]
                      : String(Number(point.date.slice(8, 10)))
                    : ""}
                </span>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
