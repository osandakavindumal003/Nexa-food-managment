"use client";

import { useMemo, useState } from "react";
import { ExportDialog } from "@/components/export-dialog";
import { Metrics } from "@/components/metrics";
import { addYears, formatDate, formatNumber } from "@/lib/format";
import { stockLots, summaryStock } from "@/lib/stock";
import type { LoadEntry, OrderLine, OrderRecord, ProductionEntry } from "@/lib/types";

export function FinishedGoodsBoard({
  orders,
  lines,
  production,
  loads,
}: {
  orders: OrderRecord[];
  lines: OrderLine[];
  production: ProductionEntry[];
  loads: LoadEntry[];
}) {
  const [view, setView] = useState<"summary" | "expand">("summary");
  const [orderId, setOrderId] = useState("all");

  const lots = useMemo(() => stockLots(lines, production, loads), [lines, production, loads]);
  const stock = useMemo(() => summaryStock(lines, lots, production), [lines, lots, production]);
  const filteredStock = stock.filter((row) => orderId === "all" || row.line.orderType === orderId);
  const filteredLots = lots
    .filter((lot) => orderId === "all" || lot.line.orderType === orderId)
    .sort((a, b) => b.producedOn.localeCompare(a.producedOn) || a.line.sku.localeCompare(b.line.sku));

  const withRows = filteredStock.filter((row) => row.withLabel > 0);
  const withoutRows = filteredStock.filter((row) => row.withoutLabel > 0);
  const withTotal = filteredStock.reduce((sum, row) => sum + row.withLabel, 0);
  const withoutTotal = filteredStock.reduce((sum, row) => sum + row.withoutLabel, 0);
  const skuCount = filteredStock.filter((row) => row.remaining > 0).length;
  const orderName = (id: string) => orders.find((order) => order.id === id)?.name ?? id;
  const withCount = (id: string) =>
    stock.filter((row) => row.line.orderType === id && row.withLabel > 0).length;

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
                rows: filteredStock
                  .filter((row) => row.remaining > 0)
                  .map((row) => [
                    orderName(row.line.orderType),
                    row.line.sku,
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
          { label: "SKUs", value: formatNumber(skuCount) },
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
            {order.name} ({withCount(order.id)})
          </button>
        ))}
      </div>
      {production.length === 0 ? (
        <p className="empty-note">No production entries yet.</p>
      ) : view === "summary" ? (
        <>
          <h2>With label</h2>
          <StockTable rows={withRows} field="withLabel" showOrder={orderId === "all"} orderName={orderName} />
          <h2>Without label</h2>
          <StockTable rows={withoutRows} field="withoutLabel" showOrder={orderId === "all"} orderName={orderName} />
        </>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {orderId === "all" ? <th>Order type</th> : null}
                <th>ID</th>
                <th>Product</th>
                <th>Pack</th>
                <th className="num">With</th>
                <th className="num">Without</th>
                <th className="num">Total</th>
                <th>Manufacturing date</th>
                <th>Expiry date</th>
              </tr>
            </thead>
            <tbody>
              {filteredLots.map((lot) => (
                <tr key={lot.id}>
                  {orderId === "all" ? <td>{orderName(lot.line.orderType)}</td> : null}
                  <td>{lot.line.sku}</td>
                  <td>{lot.line.productName}</td>
                  <td>{lot.line.packSizeLabel ?? "—"}</td>
                  <td className="num">{formatNumber(lot.withLabel)}</td>
                  <td className="num">{formatNumber(lot.withoutLabel)}</td>
                  <td className="num">{formatNumber(lot.total)}</td>
                  <td>{formatDate(lot.producedOn)}</td>
                  <td>{formatDate(addYears(lot.producedOn, 1))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function StockTable({
  rows,
  field,
  showOrder,
  orderName,
}: {
  rows: { line: OrderLine; withLabel: number; withoutLabel: number }[];
  field: "withLabel" | "withoutLabel";
  showOrder: boolean;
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
              <td>{row.line.sku}</td>
              <td>{row.line.productName}</td>
              <td>{row.line.packSizeLabel ?? "—"}</td>
              <td className="num">{formatNumber(row[field])}</td>
            </tr>
          ))}
          <tr className="total">
            <td colSpan={showOrder ? 4 : 3}>Total</td>
            <td className="num">{formatNumber(total)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
