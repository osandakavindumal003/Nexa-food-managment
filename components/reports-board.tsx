"use client";

import { useState } from "react";
import { savePaid } from "@/app/actions";
import { ExportDialog } from "@/components/export-dialog";
import { Metrics } from "@/components/metrics";
import { Modal } from "@/components/modal";
import { PacksChart } from "@/components/packs-chart";
import { formatDate, formatNumber, formatPaid, formatPct, formatRs } from "@/lib/format";
import type { OrderLine, OrderRecord, ProductionEntry } from "@/lib/types";

export function ReportsBoard({
  orders,
  lines,
  production,
  packs,
}: {
  orders: OrderRecord[];
  lines: OrderLine[];
  production: ProductionEntry[];
  packs: { date: string; packs: number }[];
}) {
  const [tab, setTab] = useState<"combined" | "matrix" | "packs">("combined");
  const [paying, setPaying] = useState<OrderLine | null>(null);
  const orderName = (id: string) => orders.find((order) => order.id === id)?.name ?? id;
  const moq = lines.reduce((sum, row) => sum + row.moq, 0);
  const produced = lines.reduce((sum, row) => sum + row.production, 0);
  const dates = [...new Set(production.map((entry) => entry.producedOn))].sort();

  return (
    <>
      <div className="page-head">
        <div>
          <p className="orders-kicker">Workbook views</p>
          <h1>Reports</h1>
        </div>
        <div className="orders-head-actions">
        <ExportDialog
          tables={[
            {
              title: "Reports",
              columns: ["ID", "Product", "Pack size", "MOQ", "Production", "Remaining", "%", "Paid (Rs)"],
              rows: lines.map((row) => [
                row.sku,
                row.productName,
                row.packSizeLabel ?? "",
                row.moq,
                row.production,
                row.remaining,
                formatPct(row.percentage),
                row.paidRs,
              ]),
            },
          ]}
        />
        </div>
      </div>
      <div className="view-tabs">
        <button type="button" className={tab === "combined" ? "active" : undefined} onClick={() => setTab("combined")}>
          Combined report
        </button>
        <button type="button" className={tab === "matrix" ? "active" : undefined} onClick={() => setTab("matrix")}>
          Daily matrix
        </button>
        <button type="button" className={tab === "packs" ? "active" : undefined} onClick={() => setTab("packs")}>
          Packs by day
        </button>
      </div>
      {tab === "combined" ? (
        <>
          <Metrics
            items={[
              { label: "Orders", value: formatNumber(orders.length) },
              { label: "Products", value: formatNumber(lines.length) },
              { label: "MOQ", value: formatNumber(moq) },
              { label: "Complete", value: formatPct(moq ? produced / moq : 0) },
            ]}
          />
          {orders.map((order) => {
            const rows = lines.filter((line) => line.orderType === order.id);
            const orderMoq = rows.reduce((sum, row) => sum + row.moq, 0);
            const orderProduced = rows.reduce((sum, row) => sum + row.production, 0);
            const paid = rows.reduce((sum, row) => sum + row.paidRs, 0);
            return (
              <section key={order.id} style={{ marginBottom: 20 }}>
                <h2>
                  {order.code} · {order.name}
                </h2>
                <p className="muted">
                  {rows.length} products · MOQ {formatNumber(orderMoq)} · produced {formatNumber(orderProduced)}
                </p>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Product</th>
                        <th>Pack size</th>
                        <th className="num">MOQ</th>
                        <th className="num">Production</th>
                        <th className="num">Remaining</th>
                        <th className="num">%</th>
                        <th>Paid (Rs)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((row) => (
                        <tr key={row.id}>
                          <td>{row.sku}</td>
                          <td>{row.productName}</td>
                          <td>{row.packSizeLabel ?? "—"}</td>
                          <td className="num">{formatNumber(row.moq)}</td>
                          <td className="num">{formatNumber(row.production)}</td>
                          <td className={`num${row.remaining < 0 ? " neg" : ""}`}>{formatNumber(row.remaining)}</td>
                          <td className="num">{formatPct(row.percentage)}</td>
                          <td>
                            <button className="btn secondary" type="button" onClick={() => setPaying(row)}>
                              {formatPaid(row.paidRs)}
                            </button>
                          </td>
                        </tr>
                      ))}
                      <tr className="total">
                        <td colSpan={3}>Order total</td>
                        <td className="num">{formatNumber(orderMoq)}</td>
                        <td className="num">{formatNumber(orderProduced)}</td>
                        <td className="num">{formatNumber(orderMoq - orderProduced)}</td>
                        <td className="num">{formatPct(orderMoq ? orderProduced / orderMoq : 0)}</td>
                        <td>{formatPaid(paid)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>
            );
          })}
          {orders.length > 1 ? (
            <div className="table-wrap">
              <table>
                <tbody>
                  <tr className="total">
                    <td>All orders total</td>
                    <td className="num">{formatNumber(moq)}</td>
                    <td className="num">{formatNumber(produced)}</td>
                    <td className="num">{formatNumber(moq - produced)}</td>
                    <td>{formatPaid(lines.reduce((sum, row) => sum + row.paidRs, 0))}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          ) : null}
        </>
      ) : null}
      {tab === "matrix" ? (
        <>
          <Metrics
            items={[
              { label: "Orders", value: formatNumber(orders.length) },
              { label: "Dates", value: formatNumber(orders.reduce((sum, order) => sum + new Set(production.filter((entry) => entry.orderType === order.id).map((entry) => entry.producedOn)).size, 0)) },
              { label: "Products", value: formatNumber(lines.length) },
              { label: "Packs", value: formatNumber(production.reduce((sum, row) => sum + row.totalCount, 0)) },
            ]}
          />
          {dates.length === 0 ? (
            <p className="empty-note">No daily matrix data yet.</p>
          ) : (
            orders.map((order) => {
              const products = lines.filter((line) => line.orderType === order.id);
              return (
                <section key={order.id} style={{ marginBottom: 20 }}>
                  <h2>
                    {order.code} · {order.name}
                  </h2>
                  <div className="table-wrap">
                    <table className="matrix">
                      <thead>
                        <tr>
                          <th>Date</th>
                          {products.map((product) => (
                            <th key={product.id} className="rotate">
                              <span>{product.productName}</span>
                            </th>
                          ))}
                          <th>Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {dates
                          .filter((date) =>
                            production.some(
                              (entry) => entry.producedOn === date && entry.orderType === order.id,
                            ),
                          )
                          .reverse()
                          .map((date) => {
                            const counts = products.map((product) =>
                              production
                                .filter(
                                  (entry) =>
                                    entry.producedOn === date &&
                                    entry.orderType === order.id &&
                                    entry.productName === product.productName,
                                )
                                .reduce((sum, entry) => sum + entry.totalCount, 0),
                            );
                            const dayTotal = counts.reduce((sum, count) => sum + count, 0);
                            return (
                              <tr key={date}>
                                <td>{formatDate(date)}</td>
                                {counts.map((count, index) => (
                                  <td key={products[index].id} className="num">
                                    {count ? formatNumber(count) : ""}
                                  </td>
                                ))}
                                <td className="num">{formatNumber(dayTotal)}</td>
                              </tr>
                            );
                          })}
                        <tr className="total">
                          <td>Production</td>
                          {products.map((product) => (
                            <td key={product.id} className="num">
                              {formatNumber(product.production)}
                            </td>
                          ))}
                          <td className="num">
                            {formatNumber(products.reduce((sum, product) => sum + product.production, 0))}
                          </td>
                        </tr>
                        <tr className="total">
                          <td>Remaining</td>
                          {products.map((product) => (
                            <td key={product.id} className={`num${product.remaining < 0 ? " neg" : ""}`}>
                              {formatNumber(product.remaining)}
                            </td>
                          ))}
                          <td className="num">
                            {formatNumber(products.reduce((sum, product) => sum + product.remaining, 0))}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </section>
              );
            })
          )}
        </>
      ) : null}
      {tab === "packs" ? (
        <>
          <Metrics
            items={[
              { label: "Entries", value: formatNumber(production.length) },
              { label: "Prod days", value: formatNumber(dates.length) },
              { label: "Packs", value: formatNumber(production.reduce((sum, row) => sum + row.totalCount, 0)) },
              {
                label: "Avg / day",
                value: formatNumber(
                  dates.length
                    ? production.reduce((sum, row) => sum + row.totalCount, 0) / dates.length
                    : 0,
                ),
              },
            ]}
          />
          <PacksChart points={packs} />
        </>
      ) : null}
      {paying ? (
        <Modal title="Payment clear" onClose={() => setPaying(null)}>
          <p>
            {orderName(paying.orderType)} · {paying.sku} · {paying.productName}
          </p>
          <p>Current paid amount {formatRs(paying.paidRs)}</p>
          <form action={savePaid} className="form-grid">
            <input type="hidden" name="id" value={paying.id} />
            <div className="field">
              <label>Paid (Rs)</label>
              <input name="paidRs" type="number" defaultValue={paying.paidRs} />
            </div>
            <button className="btn" type="submit">
              Save
            </button>
          </form>
        </Modal>
      ) : null}
    </>
  );
}
