"use client";

import { useMemo, useState } from "react";
import { ExportDialog } from "@/components/export-dialog";
import { Metrics } from "@/components/metrics";
import { formatDate, formatNumber } from "@/lib/format";
import type { OrderLine, OrderRecord, ProductionEntry } from "@/lib/types";

export function FinishedGoodsBoard({
  orders,
  lines,
  production,
}: {
  orders: OrderRecord[];
  lines: OrderLine[];
  production: ProductionEntry[];
}) {
  const [view, setView] = useState<"summary" | "expand">("summary");
  const [orderId, setOrderId] = useState("all");

  const filteredLines = lines.filter((line) => orderId === "all" || line.orderType === orderId);
  const filteredProduction = production.filter(
    (entry) => orderId === "all" || entry.orderType === orderId,
  );

  const stock = useMemo(() => {
    return filteredLines.map((line) => {
      const matches = filteredProduction.filter(
        (entry) =>
          entry.productName === line.productName &&
          (entry.packSizeG ?? null) === (line.packSizeG ?? null),
      );
      return {
        line,
        withLabel: matches.reduce((sum, entry) => sum + entry.withLabel, 0),
        withoutLabel: matches.reduce((sum, entry) => sum + entry.withoutLabel, 0),
      };
    });
  }, [filteredLines, filteredProduction]);

  const withTotal = stock.reduce((sum, row) => sum + row.withLabel, 0);
  const withoutTotal = stock.reduce((sum, row) => sum + row.withoutLabel, 0);
  const orderName = (id: string) => orders.find((order) => order.id === id)?.name ?? id;

  return (
    <>
      <div className="page-head">
        <div>
          <p className="orders-kicker">Inventory</p>
          <h1>Finished goods</h1>
        </div>
        <div className="orders-head-actions">
        <ExportDialog
          tables={[
            {
              title: "Finished goods",
              columns: ["Order type", "ID", "Product", "Pack", "With", "Without"],
              rows: stock.map((row) => [
                orderName(row.line.orderType),
                row.line.id,
                row.line.productName,
                row.line.packSizeLabel ?? "",
                row.withLabel,
                row.withoutLabel,
              ]),
            },
          ]}
        />
        </div>
      </div>
      <Metrics
        items={[
          { label: "SKUs", value: formatNumber(stock.length) },
          { label: "With label", value: formatNumber(withTotal) },
          { label: "Without", value: formatNumber(withoutTotal) },
          { label: "Packs", value: formatNumber(withTotal + withoutTotal) },
        ]}
      />
      <div className="view-tabs">
        <button type="button" className={view === "summary" ? "active" : undefined} onClick={() => setView("summary")}>
          Summary
        </button>
        <button type="button" className={view === "expand" ? "active" : undefined} onClick={() => setView("expand")}>
          Expand
        </button>
      </div>
      <div className="order-filters">
        <button type="button" className={orderId === "all" ? "active" : undefined} onClick={() => setOrderId("all")}>
          All orders
        </button>
        {orders.map((order) => (
          <button
            key={order.id}
            type="button"
            className={orderId === order.id ? "active" : undefined}
            onClick={() => setOrderId(order.id)}
          >
            {order.name} ({lines.filter((line) => line.orderType === order.id).length})
          </button>
        ))}
      </div>
      {production.length === 0 ? (
        <p className="empty-note">No production entries yet.</p>
      ) : stock.length === 0 ? (
        <p className="empty-note">No finished goods for this filter.</p>
      ) : view === "summary" ? (
        <>
          <h2>With label</h2>
          <StockTable
            rows={stock}
            field="withLabel"
            showOrder={orderId === "all"}
            totalLabel={orderId === "all" ? "Total" : "Order total"}
            orderName={orderName}
          />
          <h2>Without label</h2>
          <StockTable
            rows={stock}
            field="withoutLabel"
            showOrder={orderId === "all"}
            totalLabel={orderId === "all" ? "Total" : "Order total"}
            orderName={orderName}
          />
        </>
      ) : (
        <>
          <p className="orders-kicker">Manufacturing</p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Manufacturing date</th>
                  {orderId === "all" ? <th>Order type</th> : null}
                  <th>Product</th>
                  <th>Pack</th>
                  <th className="num">With</th>
                  <th className="num">Without</th>
                </tr>
              </thead>
              <tbody>
                {filteredProduction.map((entry) => (
                  <tr key={entry.id}>
                    <td>{formatDate(entry.producedOn)}</td>
                    {orderId === "all" ? <td>{orderName(entry.orderType)}</td> : null}
                    <td>{entry.productName}</td>
                    <td>{entry.packSizeG ?? "—"}</td>
                    <td className="num">{formatNumber(entry.withLabel)}</td>
                    <td className="num">{formatNumber(entry.withoutLabel)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}

function StockTable({
  rows,
  field,
  showOrder,
  totalLabel,
  orderName,
}: {
  rows: { line: OrderLine; withLabel: number; withoutLabel: number }[];
  field: "withLabel" | "withoutLabel";
  showOrder: boolean;
  totalLabel: string;
  orderName: (id: string) => string;
}) {
  const total = rows.reduce((sum, row) => sum + row[field], 0);
  return (
    <div className="table-wrap" style={{ marginBottom: 16 }}>
      <table>
        <thead>
          <tr>
            {showOrder ? <th>Order type</th> : null}
            <th>ID</th>
            <th>Product</th>
            <th>Pack</th>
            <th className="num">{field === "withLabel" ? "With" : "Without"}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.line.id}>
              {showOrder ? <td>{orderName(row.line.orderType)}</td> : null}
              <td>{row.line.id}</td>
              <td>{row.line.productName}</td>
              <td>{row.line.packSizeLabel ?? "—"}</td>
              <td className="num">{formatNumber(row[field])}</td>
            </tr>
          ))}
          <tr className="total">
            <td colSpan={showOrder ? 4 : 3}>{totalLabel}</td>
            <td className="num">{formatNumber(total)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
