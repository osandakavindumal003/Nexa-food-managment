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
  { id: "operating", label: "Operating" },
  { id: "all", label: "All" },
  { id: "planned", label: "Planned" },
  { id: "completed", label: "Completed" },
  { id: "cancelled", label: "Cancelled" },
];

export function OrdersBoard({ orders }: { orders: OrderCard[] }) {
  const [filter, setFilter] = useState<"all" | OrderStatus>("operating");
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
    <div className="page-stack">
      <div className="page-header page-head">
        <div className="page-header-copy">
          <p className="page-kicker">Orders</p>
          <h1 className="page-title">Orders</h1>
        </div>
        <div className="page-header-actions orders-head-actions">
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
        <article className="stat-tile">
          <div className="stat-label">Orders</div>
          <div className="stat-value">{formatNumber(visible.length)}</div>
        </article>
        <article className="stat-tile">
          <div className="stat-label">MOQ</div>
          <div className="stat-value">{formatNumber(totals.moq)}</div>
        </article>
        <article className="stat-tile">
          <div className="stat-label">Produced</div>
          <div className="stat-value">{formatNumber(totals.produced)}</div>
        </article>
        <article className="stat-tile">
          <div className="stat-label">Complete</div>
          <div className="stat-value">{formatPct(totals.moq ? totals.produced / totals.moq : 0)}</div>
        </article>
      </section>
      <div className="seg-group order-filters" role="tablist" aria-label="Order status">
        {filters.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={filter === item.id}
            className={`tab-pill${filter === item.id ? " is-active active" : ""}`}
            onClick={() => setFilter(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <p className="muted">
        {filter === "all"
          ? `${visible.length} ${visible.length === 1 ? "order" : "orders"}`
          : `${visible.length} ${filters.find((item) => item.id === filter)?.label.toLowerCase()} ${visible.length === 1 ? "order" : "orders"}. Choose All to see every status.`}
      </p>
      {visible.length === 0 ? (
        <div className="empty-state">
          {filter === "all" ? "No orders yet." : `No ${filters.find((item) => item.id === filter)?.label} orders.`}
        </div>
      ) : (
        <section className="order-wise-grid order-cards">
          {visible.map((order) => {
            const due = countdown(order.dispatchOn);
            const width = Math.max(0, Math.min(order.percentage, 1)) * 100;
            return (
              <article className="order-wise-card order-tile" key={order.id}>
                <div className="order-wise-card-top order-tile-top">
                  <span className={`status-pill chip ${order.status}`}>{order.status}</span>
                  <p className="order-wise-complete complete-pill">
                    {formatPct(order.percentage)}
                    <span>Complete</span>
                  </p>
                </div>
                <div>
                  <h3 className="order-wise-name">{order.title}</h3>
                  <p className="order-wise-meta">
                    {order.code} · {order.lineItems} line items
                  </p>
                </div>
                <div className="order-progress" aria-hidden="true">
                  <span style={{ width: `${width}%` }} />
                </div>
                <div className={`order-wise-dispatch dispatch-box${due?.overdue ? " is-overdue overdue" : due ? " is-ok" : ""}`}>
                  <div>
                    <p className="order-wise-dispatch-label">Dispatch date</p>
                    <p className="order-wise-dispatch-value">
                      {order.dispatchOn ? formatDate(order.dispatchOn) : "No dispatch date"}
                    </p>
                  </div>
                  {due ? (
                    <p className="order-wise-countdown">
                      <span className="order-wise-count-unit">
                        <span className="order-wise-count-value">{due.days}</span>
                        <span className="order-wise-count-label">{due.days === 1 ? "Day" : "Days"}</span>
                      </span>
                      <span className="order-wise-count-unit">
                        <span className="order-wise-count-value">{due.hours}</span>
                        <span className="order-wise-count-label">Hours</span>
                      </span>
                      <span className="order-wise-count-suffix">{due.overdue ? "overdue" : "left"}</span>
                    </p>
                  ) : null}
                </div>
                <div className="order-wise-stats order-metrics">
                  <div>
                    <span className="stat-label">MOQ</span>
                    <strong className="order-wise-stat-value">{formatNumber(order.moq)}</strong>
                  </div>
                  <div>
                    <span className="stat-label">Produced</span>
                    <strong className="order-wise-stat-value">{formatNumber(order.produced)}</strong>
                  </div>
                  <div>
                    <span className="stat-label">Remaining</span>
                    <strong className={`order-wise-stat-value${order.remaining < 0 ? " count-negative" : ""}`}>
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
              <select name="status" defaultValue={editing === "new" ? "operating" : editing.status}>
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
            <div className="row-actions">
              <button className="btn" type="submit">
                {editing === "new" ? "Create order" : "Save order"}
              </button>
              <button className="btn secondary" type="button" onClick={() => setEditing(null)}>
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      ) : null}
    </div>
  );
}
