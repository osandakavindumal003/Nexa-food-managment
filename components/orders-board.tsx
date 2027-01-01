"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { deleteOrder, saveOrder } from "@/app/actions";
import { ConfirmForm } from "@/components/confirm-form";
import { ExportDialog } from "@/components/export-dialog";
import { Modal } from "@/components/modal";
import { countdown, formatDate, formatNumber, formatPct } from "@/lib/format";
import type { OrderStatus } from "@/lib/types";

export type OrderCard = {
  id: string;
  title: string;
  code: string;
  status: OrderStatus;
  lineItems: number;
  moq: number;
  produced: number;
  remaining: number;
  percentage: number;
  dispatchOn: string | null;
};

const filters: { id: "all" | OrderStatus; label: string }[] = [
  { id: "all", label: "All" },
  { id: "operating", label: "Operating" },
  { id: "planned", label: "Planned" },
  { id: "completed", label: "Completed" },
  { id: "cancelled", label: "Cancelled" },
];

export function OrdersBoard({ orders }: { orders: OrderCard[] }) {
  const [filter, setFilter] = useState<"all" | OrderStatus>("all");
  const [editing, setEditing] = useState<OrderCard | "new" | null>(null);

  const visible = useMemo(
    () => orders.filter((order) => filter === "all" || order.status === filter),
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

  const exportRows = visible.map((order) => [
    order.status,
    order.title,
    order.code,
    order.lineItems,
    formatPct(order.percentage),
    order.dispatchOn ?? "",
    order.moq,
    order.produced,
    order.remaining,
  ]);

  return (
    <>
      <div className="page-head">
        <div>
          <p className="orders-kicker">Orders</p>
          <h1>Orders</h1>
        </div>
        <div className="orders-head-actions">
        <ExportDialog
          tables={[
            {
              title: "Orders",
              columns: ["Status", "Name", "Code", "Lines", "Complete", "Dispatch", "MOQ", "Produced", "Remaining"],
              rows: exportRows,
            },
          ]}
        />
        <button className="btn" type="button" onClick={() => setEditing("new")}>
          New order
        </button>
        </div>
      </div>
      <section className="grid-stats">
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
        <div className="empty-card">No orders yet.</div>
      ) : (
        <section className="order-cards">
          {visible.map((order) => {
            const due = countdown(order.dispatchOn);
            const width = Math.max(0, Math.min(order.percentage, 1)) * 100;
            return (
              <article className="card order-tile" key={order.id}>
                <div className="order-tile-top">
                  <span className={`status-pill ${order.status}`}>{order.status}</span>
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
                    <strong>{order.dispatchOn ? formatDate(order.dispatchOn) : "No dispatch date"}</strong>
                  </div>
                  {due ? (
                    <div>
                      {due.days} days {due.hours} hours {due.overdue ? "overdue" : "left"}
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
                    <strong className={order.remaining < 0 ? "neg" : undefined}>
                      {formatNumber(order.remaining)}
                    </strong>
                  </div>
                </div>
                <div className="order-actions">
                  <button className="btn" type="button" onClick={() => setEditing(order)}>
                    Edit
                  </button>
                  <Link className="btn secondary" href={`/orders/${order.id}`}>
                    View
                  </Link>
                  <ConfirmForm
                    action={deleteOrder}
                    label="Remove"
                    message={`Delete order ${order.title}?`}
                    hidden={{ id: order.id }}
                  />
                </div>
              </article>
            );
          })}
        </section>
      )}
      {editing ? (
        <Modal title={editing === "new" ? "New order" : "Edit order"} onClose={() => setEditing(null)}>
          <form action={saveOrder} className="form-grid">
            {editing !== "new" ? <input type="hidden" name="id" value={editing.id} /> : null}
            <div className="field">
              <label>Name</label>
              <input name="name" required defaultValue={editing === "new" ? "" : editing.title} />
            </div>
            <div className="field">
              <label>Code</label>
              <input name="code" required defaultValue={editing === "new" ? "" : editing.code} />
            </div>
            <div className="field">
              <label>Status</label>
              <select name="status" defaultValue={editing === "new" ? "planned" : editing.status}>
                <option value="planned">Planned</option>
                <option value="operating">Operating</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div className="field">
              <label>Dispatch date</label>
              <input
                type="date"
                name="dispatchOn"
                defaultValue={editing === "new" ? "" : editing.dispatchOn ?? ""}
              />
            </div>
            <button className="btn" type="submit">
              Save order
            </button>
          </form>
        </Modal>
      ) : null}
    </>
  );
}
