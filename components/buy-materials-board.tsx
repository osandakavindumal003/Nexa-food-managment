"use client";

import { useMemo, useState } from "react";
import { deletePurchase, savePurchase } from "@/app/actions";
import { ConfirmForm } from "@/components/confirm-form";
import { ExportDialog } from "@/components/export-dialog";
import { Metrics } from "@/components/metrics";
import { formatDate, formatNumber, formatRs, todayColombo } from "@/lib/format";
import type { OrderRecord, Purchase } from "@/lib/types";

export function BuyMaterialsBoard({
  purchases,
  orders,
  products,
}: {
  purchases: Purchase[];
  orders: OrderRecord[];
  products: string[];
}) {
  const [tab, setTab] = useState<"purchases" | "summary">("purchases");
  const [summary, setSummary] = useState<"products" | "order" | "supplier">("products");
  const [selected, setSelected] = useState<string | null>(null);
  const [editing, setEditing] = useState<Purchase | null>(null);
  const [orderFilter, setOrderFilter] = useState("all");
  const visiblePurchases = purchases.filter((row) => orderFilter === "all" || row.orderId === orderFilter);

  const bought = purchases.reduce((sum, row) => sum + row.quantity, 0);
  const spend = purchases.reduce((sum, row) => sum + row.quantity * row.unitCost, 0);
  const transport = purchases.reduce((sum, row) => sum + row.transport, 0);

  const groups = useMemo(() => {
    const map = new Map<string, Purchase[]>();
    for (const row of purchases) {
      const key =
        summary === "products"
          ? `${row.material} · ${row.productName ?? "Any"}`
          : summary === "order"
            ? row.orderId ?? "Any / none"
            : row.supplier ?? "No supplier";
      map.set(key, [...(map.get(key) ?? []), row]);
    }
    return [...map.entries()];
  }, [purchases, summary]);

  return (
    <>
      <div className="page-head">
        <div>
          <p className="orders-kicker">Purchases</p>
          <h1>Buy Materials</h1>
        </div>
        <div className="orders-head-actions">
        <ExportDialog
          tables={[
            {
              title: "Buy Materials",
              columns: ["Date", "Material", "Product", "Qty", "Unit", "Total", "Transport", "Payment status", "Supplier", "Ref"],
              rows: purchases.map((row) => [
                row.purchasedOn,
                row.material,
                row.productName ?? "",
                row.quantity,
                row.unit ?? "",
                row.totalCost,
                row.transport,
                row.paymentStatus,
                row.supplier ?? "",
                row.reference ?? "",
              ]),
            },
          ]}
        />
        </div>
      </div>
      <div className="view-tabs">
        <button type="button" className={tab === "purchases" ? "active" : undefined} onClick={() => setTab("purchases")}>
          Purchases
        </button>
        <button type="button" className={tab === "summary" ? "active" : undefined} onClick={() => setTab("summary")}>
          Summary
        </button>
      </div>
      {tab === "purchases" ? (
        <>
          <Metrics
            items={[
              { label: "Purchases", value: formatNumber(purchases.length) },
              { label: "Bought kg", value: `${formatNumber(bought)} kg` },
              { label: "Spend", value: formatRs(spend) },
              { label: "Transport", value: formatRs(transport) },
            ]}
          />
          <form action={savePurchase} className="card form-card">
            {editing ? <h2>Edit purchase</h2> : null}
            {editing ? <input type="hidden" name="id" value={editing.id} /> : null}
            <div className="form-grid">
              <div className="field">
                <label>Date</label>
                <input name="purchasedOn" type="date" required defaultValue={editing?.purchasedOn ?? todayColombo()} key={editing?.id ?? "new"} />
              </div>
              <div className="field">
                <label>Order</label>
                <select name="orderId" defaultValue={editing?.orderId ?? ""}>
                  <option value="">Any / none</option>
                  {orders.map((order) => (
                    <option key={order.id} value={order.id}>
                      {order.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Product (optional)</label>
                <select name="productName" defaultValue={editing?.productName ?? ""}>
                  <option value="">No product link</option>
                  {products.map((product) => (
                    <option key={product} value={product}>
                      {product}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Material</label>
                <input name="material" required placeholder="e.g. Green chilli" defaultValue={editing?.material ?? ""} />
              </div>
              <div className="field">
                <label>Quantity</label>
                <div className="qty-unit">
                  <input name="quantity" type="number" step="0.01" defaultValue={editing?.quantity ?? ""} />
                  <select name="unit" defaultValue={editing?.unit ?? "kg"}>
                    <option value="kg">kg</option>
                    <option value="g">g</option>
                    <option value="pcs">pcs</option>
                  </select>
                </div>
              </div>
              <div className="field">
                <label>Unit cost (Rs)</label>
                <input name="unitCost" type="number" step="0.01" placeholder="Optional" defaultValue={editing?.unitCost ?? ""} />
              </div>
              <div className="field">
                <label>Transport (Rs)</label>
                <input name="transport" type="number" step="0.01" placeholder="Optional" defaultValue={editing?.transport ?? ""} />
              </div>
              <div className="field">
                <label>Total cost</label>
                <input readOnly value={editing ? formatRs(editing.totalCost) : "qty × unit"} />
              </div>
              <div className="field">
                <label>Payment status</label>
                <select name="paymentStatus" defaultValue={editing?.paymentStatus ?? ""} required>
                  <option value="">Select…</option>
                  <option>Cash</option>
                  <option>Bank transfer</option>
                  <option>Cheque</option>
                  <option>Credit</option>
                </select>
              </div>
              <div className="field">
                <label>Supplier</label>
                <input name="supplier" placeholder="Free text" defaultValue={editing?.supplier ?? ""} />
              </div>
              <div className="field">
                <label>Reference</label>
                <input name="reference" placeholder="Invoice / note #" defaultValue={editing?.reference ?? ""} />
              </div>
              <div className="field">
                <label>Notes</label>
                <input name="notes" defaultValue={editing?.notes ?? ""} />
              </div>
            </div>
            <button className="btn" type="submit">
              {editing ? "Save purchase" : "Add purchase"}
            </button>
          </form>
          <div className="order-filters" style={{ marginTop: 16 }}>
            <button type="button" className={orderFilter === "all" ? "active" : undefined} onClick={() => setOrderFilter("all")}>
              All orders
            </button>
            {orders.map((order) => (
              <button
                key={order.id}
                type="button"
                className={orderFilter === order.id ? "active" : undefined}
                onClick={() => setOrderFilter(order.id)}
              >
                {order.name}
              </button>
            ))}
          </div>
          <div className="table-wrap" style={{ marginTop: 16 }}>
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Material</th>
                  <th>Product</th>
                  <th className="num">Qty</th>
                  <th>Unit</th>
                  <th className="num">Total</th>
                  <th className="num">Transport</th>
                  <th>Payment status</th>
                  <th>Supplier</th>
                  <th>Ref</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visiblePurchases.length === 0 ? (
                  <tr>
                    <td colSpan={11}>No material purchases yet. Add one above.</td>
                  </tr>
                ) : null}
                {visiblePurchases.map((row) => (
                  <tr key={row.id}>
                    <td>{formatDate(row.purchasedOn)}</td>
                    <td>{row.material}</td>
                    <td>{row.productName ?? "—"}</td>
                    <td className="num">{formatNumber(row.quantity, 2)}</td>
                    <td>{row.unit ?? "—"}</td>
                    <td className="num">{formatRs(row.totalCost)}</td>
                    <td className="num">{formatRs(row.transport)}</td>
                    <td>{row.paymentStatus}</td>
                    <td>{row.supplier ?? "—"}</td>
                    <td>{row.reference ?? "—"}</td>
                    <td>
                      <div className="row-actions">
                        <button className="btn secondary" type="button" onClick={() => setEditing(row)}>
                          Edit
                        </button>
                        <ConfirmForm
                          action={deletePurchase}
                          label="Delete"
                          className="btn danger"
                          message="Delete this purchase?"
                          hidden={{ id: row.id }}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <>
          <div className="view-tabs">
            <button type="button" className={summary === "products" ? "active" : undefined} onClick={() => setSummary("products")}>
              Products
            </button>
            <button type="button" className={summary === "order" ? "active" : undefined} onClick={() => setSummary("order")}>
              Order wise
            </button>
            <button type="button" className={summary === "supplier" ? "active" : undefined} onClick={() => setSummary("supplier")}>
              Supplier wise
            </button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Material</th>
                  <th>Product</th>
                  <th className="num">Qty</th>
                  <th className="num">Avg unit price</th>
                  <th className="num">Total</th>
                  <th className="num">Transport</th>
                </tr>
              </thead>
              <tbody>
                {groups.map(([key, rows]) => {
                  const qty = rows.reduce((sum, row) => sum + row.quantity, 0);
                  const total = rows.reduce((sum, row) => sum + row.quantity * row.unitCost, 0);
                  const transportTotal = rows.reduce((sum, row) => sum + row.transport, 0);
                  return (
                    <tr key={key}>
                      <td>
                        <button className="btn secondary" type="button" onClick={() => setSelected(key)}>
                          {rows[0]?.material ?? key}
                        </button>
                      </td>
                      <td>{summary === "products" ? rows[0]?.productName ?? "—" : key}</td>
                      <td className="num">{formatNumber(qty, 2)}</td>
                      <td className="num">{formatRs(qty ? total / qty : 0)}</td>
                      <td className="num">{formatRs(total)}</td>
                      <td className="num">{formatRs(transportTotal)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {selected ? (
            <div className="table-wrap" style={{ marginTop: 16 }}>
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Material</th>
                    <th>Qty</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {(groups.find(([key]) => key === selected)?.[1] ?? []).map((row) => (
                    <tr key={row.id}>
                      <td>{formatDate(row.purchasedOn)}</td>
                      <td>{row.material}</td>
                      <td>{formatNumber(row.quantity, 2)}</td>
                      <td>{formatRs(row.totalCost)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </>
      )}
    </>
  );
}
