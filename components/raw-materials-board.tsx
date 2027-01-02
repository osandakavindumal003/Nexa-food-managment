"use client";

import { useState } from "react";
import { ExportDialog } from "@/components/export-dialog";
import { Metrics } from "@/components/metrics";
import { formatKg, formatNumber, needKg } from "@/lib/format";
import type { OrderLine, OrderRecord } from "@/lib/types";

export function RawMaterialsBoard({
  orders,
  lines,
}: {
  orders: OrderRecord[];
  lines: OrderLine[];
}) {
  const ordered = [...orders].sort((a, b) => a.name.localeCompare(b.name));
  const [orderId, setOrderId] = useState(orders.find((order) => order.id === "korean")?.id ?? orders[0]?.id ?? "");
  const rows = lines.filter((line) => line.orderType === orderId);
  const moq = rows.reduce((sum, row) => sum + row.moq, 0);
  const needFull = rows.reduce((sum, row) => sum + (needKg(row.moq, row.packSizeG) ?? 0), 0);
  const needLeft = rows.reduce(
    (sum, row) => sum + (needKg(Math.max(row.remaining, 0), row.packSizeG) ?? 0),
    0,
  );
  const totals = rows.reduce(
    (acc, row) => {
      acc.moq += row.moq;
      acc.produced += row.production;
      acc.remaining += row.remaining;
      acc.full += needKg(row.moq, row.packSizeG) ?? 0;
      acc.left += needKg(Math.max(row.remaining, 0), row.packSizeG) ?? 0;
      return acc;
    },
    { moq: 0, produced: 0, remaining: 0, full: 0, left: 0 },
  );

  return (
    <>
      <div className="page-head">
        <div>
          <p className="orders-kicker">Buy need</p>
          <h1>Raw Materials</h1>
        </div>
        <div className="orders-head-actions">
        <ExportDialog
          tables={[
            {
              title: "Raw Materials",
              columns: ["ID", "Product", "Pack", "MOQ", "Produced", "Remaining", "Need kg (full)", "Need kg (remaining)"],
              rows: rows.map((row) => [
                row.sku,
                row.productName,
                row.packSizeLabel ?? "",
                row.moq,
                row.production,
                row.remaining,
                needKg(row.moq, row.packSizeG) ?? "N/A",
                needKg(Math.max(row.remaining, 0), row.packSizeG) ?? "N/A",
              ]),
            },
          ]}
        />
        </div>
      </div>
      <Metrics
        items={[
          { label: "Products", value: formatNumber(rows.length) },
          { label: "MOQ", value: formatNumber(moq) },
          { label: "Need full", value: formatKg(needFull) },
          { label: "Need left", value: formatKg(needLeft) },
        ]}
      />
      <div className="order-filters">
        {ordered.map((order) => (
          <button
            key={order.id}
            type="button"
            className={orderId === order.id ? "active" : undefined}
            onClick={() => setOrderId(order.id)}
          >
            {order.name}
          </button>
        ))}
      </div>
      {rows.length === 0 ? (
        <div className="empty-card">No products for this order.</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Product</th>
                <th>Pack</th>
                <th className="num">MOQ</th>
                <th className="num">Produced</th>
                <th className="num">Remaining</th>
                <th className="num">Need kg (full)</th>
                <th className="num">Need kg (remaining)</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const full = needKg(row.moq, row.packSizeG);
                const left = needKg(Math.max(row.remaining, 0), row.packSizeG);
                return (
                  <tr key={row.id}>
                    <td>{row.sku}</td>
                    <td>{row.productName}</td>
                    <td>{row.packSizeLabel ?? "—"}</td>
                    <td className="num">{formatNumber(row.moq)}</td>
                    <td className="num">{formatNumber(row.production)}</td>
                    <td className={`num${row.remaining < 0 ? " neg" : ""}`}>{formatNumber(row.remaining)}</td>
                    <td className="num">{full == null ? "N/A" : formatKg(full)}</td>
                    <td className="num">{left == null ? "N/A" : formatKg(left)}</td>
                  </tr>
                );
              })}
              <tr className="total">
                <td>Total</td>
                <td></td>
                <td></td>
                <td className="num">{formatNumber(totals.moq)}</td>
                <td className="num">{formatNumber(totals.produced)}</td>
                <td className="num">{formatNumber(totals.remaining)}</td>
                <td className="num">{formatKg(totals.full)}</td>
                <td className="num">{formatKg(totals.left)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
