"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { deleteOrderLine, moveOrderLine, saveOrder, saveOrderLine } from "@/app/actions";
import { ConfirmForm } from "@/components/confirm-form";
import { ExportDialog } from "@/components/export-dialog";
import { Metrics } from "@/components/metrics";
import { Modal } from "@/components/modal";
import { countdown, formatDate, formatNumber, formatPct } from "@/lib/format";
import type { OrderLine, OrderRecord } from "@/lib/types";

function subscribeNarrow(onStoreChange: () => void) {
  const media = window.matchMedia("(max-width: 800px)");
  media.addEventListener("change", onStoreChange);
  return () => media.removeEventListener("change", onStoreChange);
}

function narrowSnapshot() {
  return window.matchMedia("(max-width: 800px)").matches;
}

export function OrderDetail({ order, rows }: { order: OrderRecord; rows: OrderLine[] }) {
  const narrow = useSyncExternalStore(subscribeNarrow, narrowSnapshot, () => false);
  const [viewChoice, setViewChoice] = useState<"table" | "cards" | null>(null);
  const view = viewChoice ?? (narrow ? "cards" : "table");
  const [reorder, setReorder] = useState(false);
  const [editing, setEditing] = useState<OrderLine | "new" | null>(null);
  const [editOrder, setEditOrder] = useState(false);
  const due = countdown(order.dispatchOn);
  const moq = rows.reduce((sum, row) => sum + row.moq, 0);
  const produced = rows.reduce((sum, row) => sum + row.production, 0);

  return (
    <>
      <Link className="back-link" href="/orders">
        ← All orders
      </Link>
      <div className="page-head">
        <div>
          <span className={`status-pill ${order.status}`}>{order.status}</span>
          <h1>{order.name}</h1>
          <p className="muted">Code {order.code}</p>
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
        </div>
        <div className="orders-head-actions">
          <button className="btn" type="button" onClick={() => setEditOrder(true)}>
            Edit order
          </button>
          <ExportDialog
            tables={[
              {
                title: order.name,
                columns: ["ID", "Product", "Pack size", "Cartons", "Packs/carton", "MOQ", "Produced", "Remaining", "%"],
                rows: rows.map((row) => [
                  row.sku,
                  row.productName,
                  row.packSizeLabel ?? "",
                  row.cartons,
                  row.packsPerCarton,
                  row.moq,
                  row.production,
                  row.remaining,
                  formatPct(row.percentage),
                ]),
              },
            ]}
          />
          <button className="btn" type="button" onClick={() => setEditing("new")}>
            Add line
          </button>
          <div className="view-tabs">
            <button type="button" className={view === "table" ? "active" : undefined} onClick={() => setViewChoice("table")}>
              Table
            </button>
            <button type="button" className={view === "cards" ? "active" : undefined} onClick={() => setViewChoice("cards")}>
              Cards
            </button>
          </div>
        </div>
      </div>
      <Metrics
        items={[
          { label: "MOQ", value: formatNumber(moq) },
          { label: "Produced", value: formatNumber(produced) },
          { label: "Remaining", value: formatNumber(moq - produced), negative: moq - produced < 0 },
          { label: "Complete", value: formatPct(moq ? produced / moq : 0) },
        ]}
      />
      {view === "table" ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Product</th>
                <th>Pack size</th>
                <th className="num">Cartons</th>
                <th className="num">Packs/carton</th>
                <th className="num">MOQ</th>
                <th className="num">Produced</th>
                <th className="num">Remaining</th>
                <th className="num">%</th>
                <th>
                  <button className="btn secondary" type="button" onClick={() => setReorder((value) => !value)}>
                    {reorder ? "Done" : "Edit"}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.sku}</td>
                  <td>{row.productName}</td>
                  <td>{row.packSizeLabel ?? "—"}</td>
                  <td className="num">{formatNumber(row.cartons)}</td>
                  <td className="num">{formatNumber(row.packsPerCarton)}</td>
                  <td className="num">{formatNumber(row.moq)}</td>
                  <td className="num">{formatNumber(row.production)}</td>
                  <td className={`num${row.remaining < 0 ? " neg" : ""}`}>{formatNumber(row.remaining)}</td>
                  <td className="num">{formatPct(row.percentage)}</td>
                  <td>
                    <div className="row-actions">
                      <button className="btn secondary" type="button" onClick={() => setEditing(row)}>
                        Edit
                      </button>
                      <ConfirmForm
                        action={deleteOrderLine}
                        label="Remove"
                        message={`Remove ${row.productName}?`}
                        hidden={{ id: row.id }}
                      />
                      {reorder ? (
                        <>
                          <form action={moveOrderLine}>
                            <input type="hidden" name="id" value={row.id} />
                            <input type="hidden" name="direction" value="up" />
                            <button className="btn secondary" type="submit">
                              Up
                            </button>
                          </form>
                          <form action={moveOrderLine}>
                            <input type="hidden" name="id" value={row.id} />
                            <input type="hidden" name="direction" value="down" />
                            <button className="btn secondary" type="submit">
                              Down
                            </button>
                          </form>
                        </>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
              <tr className="total">
                <td colSpan={3}>Total</td>
                <td className="num">{formatNumber(rows.reduce((sum, row) => sum + row.cartons, 0))}</td>
                <td></td>
                <td className="num">{formatNumber(moq)}</td>
                <td className="num">{formatNumber(produced)}</td>
                <td className="num">{formatNumber(moq - produced)}</td>
                <td className="num">{formatPct(moq ? produced / moq : 0)}</td>
                <td></td>
              </tr>
            </tbody>
          </table>
        </div>
      ) : (
        <div className="product-cards">
          {rows.map((row) => (
            <article className="card" key={row.id}>
              <p className="orders-kicker">{row.sku}</p>
              <h3>{row.productName}</h3>
              <p className="muted">{row.packSizeLabel ?? "No pack size"}</p>
              <div className="order-metrics">
                <div>
                  <span>MOQ</span>
                  <strong>{formatNumber(row.moq)}</strong>
                </div>
                <div>
                  <span>Produced</span>
                  <strong>{formatNumber(row.production)}</strong>
                </div>
                <div>
                  <span>Remaining</span>
                  <strong className={row.remaining < 0 ? "neg" : undefined}>{formatNumber(row.remaining)}</strong>
                </div>
              </div>
              <button className="btn secondary" type="button" onClick={() => setEditing(row)}>
                Edit
              </button>
            </article>
          ))}
        </div>
      )}
      {editing ? (
        <Modal title={editing === "new" ? "Add line" : "Edit product"} onClose={() => setEditing(null)}>
          <form action={saveOrderLine} className="form-grid">
            <input type="hidden" name="orderType" value={order.id} />
            {editing !== "new" ? <input type="hidden" name="id" value={editing.id} /> : null}
            <div className="field">
              <label>ID</label>
              <input readOnly value={editing === "new" ? "Auto" : editing.sku} />
            </div>
            <div className="field">
              <label>Name</label>
              <input name="productName" required defaultValue={editing === "new" ? "" : editing.productName} />
            </div>
            <div className="field">
              <label>Pack size</label>
              <input name="packSizeLabel" defaultValue={editing === "new" ? "" : editing.packSizeLabel ?? ""} />
            </div>
            <div className="field">
              <label>Cartons</label>
              <input name="cartons" type="number" min="0" defaultValue={editing === "new" ? 0 : editing.cartons} />
            </div>
            <div className="field">
              <label>Packs / carton</label>
              <input
                name="packsPerCarton"
                type="number"
                min="0"
                defaultValue={editing === "new" ? 0 : editing.packsPerCarton}
              />
            </div>
            <div className="field">
              <label>MOQ</label>
              <input readOnly value={editing === "new" ? "Calculated on save" : String(editing.moq)} />
            </div>
            {editing !== "new" ? (
              <>
                <div className="field">
                  <label>Produced</label>
                  <input readOnly value={editing.production} />
                </div>
                <div className="field">
                  <label>Remaining</label>
                  <input readOnly value={editing.remaining} />
                </div>
                <input type="hidden" name="packSizeG" value={editing.packSizeG ?? ""} />
                <input type="hidden" name="paidRs" value={editing.paidRs} />
              </>
            ) : null}
            <button className="btn" type="submit">
              Save line
            </button>
          </form>
          {editing !== "new" ? (
            <ConfirmForm
              action={deleteOrderLine}
              label="Delete product"
              message={`Delete ${editing.productName}?`}
              hidden={{ id: editing.id }}
            />
          ) : null}
        </Modal>
      ) : null}
      {editOrder ? (
        <Modal title="Edit order" onClose={() => setEditOrder(false)}>
          <form action={saveOrder} className="form-grid">
            <input type="hidden" name="id" value={order.id} />
            <div className="field">
              <label>Name</label>
              <input name="name" defaultValue={order.name} />
            </div>
            <div className="field">
              <label>Code</label>
              <input name="code" defaultValue={order.code} />
            </div>
            <div className="field">
              <label>Status</label>
              <select name="status" defaultValue={order.status}>
                <option value="planned">Planned</option>
                <option value="operating">Operating</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div className="field">
              <label>Dispatch date</label>
              <input type="date" name="dispatchOn" defaultValue={order.dispatchOn ?? ""} />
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
