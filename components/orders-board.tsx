"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { saveOrderSchedule, setOrderCancelled } from "@/app/actions";
import { formatDate, formatNumber, formatPct } from "@/lib/format";
import type { OrderType } from "@/lib/types";

export type OrderCard = {
  orderType: OrderType;
  title: string;
  code: string;
  href: string;
  lineItems: number;
  moq: number;
  produced: number;
  remaining: number;
  percentage: number;
  dispatchOn: string | null;
  cancelled: boolean;
};

type Filter = "operating" | "all" | "planned" | "completed" | "cancelled";

const filters: { id: Filter; label: string }[] = [
  { id: "operating", label: "Operating" },
  { id: "all", label: "All" },
  { id: "planned", label: "Planned" },
  { id: "completed", label: "Completed" },
  { id: "cancelled", label: "Cancelled" },
];

function statusOf(order: OrderCard): Exclude<Filter, "all"> {
  if (order.cancelled) return "cancelled";
  if (order.lineItems === 0 || order.produced <= 0) return "planned";
  if (order.moq > 0 && order.produced >= order.moq) return "completed";
  return "operating";
}

function countdown(dispatchOn: string | null) {
  if (!dispatchOn) return null;
  const end = new Date(`${dispatchOn}T23:59:59`);
  const diff = end.getTime() - Date.now();
  const overdue = diff < 0;
  const abs = Math.abs(diff);
  const days = Math.floor(abs / 86_400_000);
  const hours = Math.floor((abs % 86_400_000) / 3_600_000);
  return { overdue, days, hours };
}

export function OrdersBoard({ orders }: { orders: OrderCard[] }) {
  const [filter, setFilter] = useState<Filter>("operating");
  const [editing, setEditing] = useState<OrderType | null>(null);

  const visible = useMemo(
    () => orders.filter((order) => filter === "all" || statusOf(order) === filter),
    [orders, filter],
  );

  const totals = visible.reduce(
    (acc, order) => {
      acc.moq += order.moq;
      acc.produced += order.produced;
      return acc;
    },
    { moq: 0, produced: 0 },
  );

  return (
    <>
      <section className="orders-stats">
        <article className="card stat-card">
          <div className="stat-label">Orders</div>
          <div className="stat-value">{formatNumber(visible.length)}</div>
        </article>
        <article className="card stat-card">
          <div className="stat-label">MOQ</div>
          <div className="stat-value">{formatNumber(totals.moq)}</div>
        </article>
        <article className="card stat-card">
          <div className="stat-label">Produced</div>
          <div className="stat-value">{formatNumber(totals.produced)}</div>
        </article>
        <article className="card stat-card">
          <div className="stat-label">Complete</div>
          <div className="stat-value">{formatPct(totals.moq ? totals.produced / totals.moq : 0)}</div>
        </article>
      </section>

      <div className="order-filters" role="tablist" aria-label="Order status">
        {filters.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={filter === item.id}
            className={filter === item.id ? "active" : undefined}
            onClick={() => setFilter(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="empty-note">No orders in this status.</p>
      ) : (
        <section className="order-cards">
          {visible.map((order) => {
            const status = statusOf(order);
            const due = countdown(order.dispatchOn);
            const width = Math.max(0, Math.min(order.percentage, 1)) * 100;
            return (
              <article className="card order-tile" key={order.orderType}>
                <div className="order-tile-top">
                  <span className={`status-pill ${status}`}>{status}</span>
                  <span className="complete-pill">
                    <small>Complete</small>
                    <strong>{formatPct(order.percentage)}</strong>
                  </span>
                </div>
                <h3>{order.title}</h3>
                <p className="muted">
                  {order.code} · {order.lineItems} line items
                </p>
                <div className="order-progress" aria-hidden="true">
                  <span style={{ width: `${width}%` }} />
                </div>
                <div className={`dispatch-box${due?.overdue ? " overdue" : ""}`}>
                  <div>
                    <span className="dispatch-label">Dispatch date</span>
                    <strong>{order.dispatchOn ? formatDate(order.dispatchOn) : "Not set"}</strong>
                  </div>
                  {due ? (
                    <div className="dispatch-count">
                      <span>
                        <b>{due.days}</b>
                        <small>Days</small>
                      </span>
                      <span>
                        <b>{due.hours}</b>
                        <small>Hours</small>
                      </span>
                      <em>{due.overdue ? "Overdue" : "Left"}</em>
                    </div>
                  ) : null}
                </div>
                <div className="order-metrics">
                  <div>
                    <span>MOQ</span>
                    <strong>{formatNumber(order.moq)}</strong>
                  </div>
                  <div>
                    <span>Produced</span>
                    <strong>{formatNumber(order.produced)}</strong>
                  </div>
                  <div>
                    <span>Remaining</span>
                    <strong>{formatNumber(order.remaining)}</strong>
                  </div>
                </div>
                {editing === order.orderType ? (
                  <form action={saveOrderSchedule} className="dispatch-form">
                    <input type="hidden" name="orderType" value={order.orderType} />
                    <label>
                      Dispatch date
                      <input type="date" name="dispatchOn" defaultValue={order.dispatchOn ?? ""} />
                    </label>
                    <button className="btn" type="submit">
                      Save date
                    </button>
                    <Link className="btn secondary" href={order.href}>
                      Edit line items
                    </Link>
                  </form>
                ) : null}
                <div className="order-actions">
                  <button
                    className="btn"
                    type="button"
                    onClick={() => setEditing(editing === order.orderType ? null : order.orderType)}
                  >
                    {editing === order.orderType ? "Close" : "Edit"}
                  </button>
                  <Link className="btn secondary" href={order.href}>
                    View
                  </Link>
                  <form action={setOrderCancelled}>
                    <input type="hidden" name="orderType" value={order.orderType} />
                    <input type="hidden" name="cancelled" value={order.cancelled ? "false" : "true"} />
                    <button className="btn secondary" type="submit">
                      {order.cancelled ? "Restore" : "Remove"}
                    </button>
                  </form>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </>
  );
}
