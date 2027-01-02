"use client";

import { useMemo, useState } from "react";
import { deleteProduction, saveProduction } from "@/app/actions";
import { ConfirmForm } from "@/components/confirm-form";
import { ExportDialog } from "@/components/export-dialog";
import { Metrics } from "@/components/metrics";
import { Modal } from "@/components/modal";
import { formatDate, formatKg, formatNumber } from "@/lib/format";
import type { OrderLine, OrderRecord, ProductionEntry } from "@/lib/types";

type ProductOption = {
  orderType: string;
  productName: string;
  packSizeG: number | null;
  packSizeLabel: string | null;
};

const COLUMNS = [
  "Date",
  "Order type",
  "ID",
  "Product",
  "Pack",
  "With",
  "Without",
  "Total",
  "On/Off",
  "Raw kg",
  "Prod kg",
  "Wastage kg",
];

export function ProductionLog({
  rows,
  orders,
  products,
  lines,
}: {
  rows: ProductionEntry[];
  orders: OrderRecord[];
  products: ProductOption[];
  lines: OrderLine[];
}) {
  const [orderType, setOrderType] = useState("");
  const [productName, setProductName] = useState("");
  const [withLabel, setWithLabel] = useState(0);
  const [withoutLabel, setWithoutLabel] = useState(0);
  const [rawKg, setRawKg] = useState("");
  const [editing, setEditing] = useState<ProductionEntry | null>(null);
  const [dateFilter, setDateFilter] = useState("");
  const [hidden, setHidden] = useState<string[]>(["On/Off"]);
  const [columnsOpen, setColumnsOpen] = useState(false);

  const filteredProducts = products.filter((product) => product.orderType === orderType);
  const selected = filteredProducts.find((product) => product.productName === productName);
  const totalCount = withLabel + withoutLabel;
  const prodKg = selected?.packSizeG == null ? null : (selected.packSizeG * totalCount) / 1000;
  const wastage = rawKg === "" || prodKg == null ? null : Number(rawKg) - prodKg;

  const visibleRows = useMemo(
    () => (dateFilter ? rows.filter((row) => row.producedOn === dateFilter) : rows),
    [rows, dateFilter],
  );

  const totals = visibleRows.reduce(
    (acc, row) => {
      acc.withLabel += row.withLabel;
      acc.withoutLabel += row.withoutLabel;
      acc.packs += row.totalCount;
      acc.raw += row.rawMaterialsKg ?? 0;
      acc.kg += row.productionKg ?? 0;
      acc.wastage += row.wastageKg ?? 0;
      return acc;
    },
    { withLabel: 0, withoutLabel: 0, packs: 0, raw: 0, kg: 0, wastage: 0 },
  );

  function lineFor(row: ProductionEntry) {
    return lines.find(
      (line) =>
        line.orderType === row.orderType &&
        line.productName === row.productName &&
        (line.packSizeG ?? null) === (row.packSizeG ?? null),
    );
  }

  function startEdit(row: ProductionEntry) {
    setEditing(row);
    setOrderType(row.orderType);
    setProductName(row.productName);
    setWithLabel(row.withLabel);
    setWithoutLabel(row.withoutLabel);
    setRawKg(row.rawMaterialsKg == null ? "" : String(row.rawMaterialsKg));
  }

  function resetForm() {
    setEditing(null);
    setOrderType("");
    setProductName("");
    setWithLabel(0);
    setWithoutLabel(0);
    setRawKg("");
  }

  const show = (column: string) => !hidden.includes(column);

  return (
    <>
      <div className="page-head">
        <div>
          <p className="orders-kicker">Floor log</p>
          <h1>Daily production</h1>
        </div>
        <div className="orders-head-actions">
        <button className="btn secondary" type="button" onClick={() => setColumnsOpen(true)}>
          Columns
        </button>
        <ExportDialog
          tables={[
            {
              title: "Daily production",
              columns: COLUMNS,
              rows: visibleRows.map((row) => [
                row.producedOn,
                orders.find((order) => order.id === row.orderType)?.name ?? row.orderType,
                lineFor(row)?.sku ?? row.id,
                row.productName,
                lineFor(row)?.packSizeLabel ?? row.packSizeG ?? "",
                row.withLabel,
                row.withoutLabel,
                row.totalCount,
                row.lineStatus ?? "",
                row.rawMaterialsKg ?? "",
                row.productionKg ?? "",
                row.wastageKg ?? "",
              ]),
            },
          ]}
        />
        </div>
      </div>
      <Metrics
        items={[
          { label: "Entries", value: formatNumber(visibleRows.length) },
          { label: "Packs", value: formatNumber(totals.packs) },
          { label: "Prod kg", value: formatKg(totals.kg) },
          { label: "Wastage", value: formatKg(totals.wastage) },
        ]}
      />
      <form
        action={async (formData) => {
          await saveProduction(formData);
          resetForm();
        }}
        className="card form-card"
      >
        {editing ? <input type="hidden" name="id" value={editing.id} /> : null}
        <input type="hidden" name="packSizeG" value={selected?.packSizeG ?? editing?.packSizeG ?? ""} />
        <div className="form-grid form-grid-3">
          <div className="field">
            <label>Date</label>
            <input name="producedOn" type="date" required defaultValue={editing?.producedOn ?? ""} key={editing?.id ?? "new-date"} />
          </div>
          <div className="field">
            <label>Order type</label>
            <select
              name="orderType"
              required
              value={orderType}
              onChange={(event) => {
                setOrderType(event.target.value);
                setProductName("");
              }}
            >
              <option value="">Select order type…</option>
              {orders.map((order) => (
                <option key={order.id} value={order.id}>
                  {order.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Product</label>
            <select
              name="productName"
              required
              disabled={!orderType}
              value={productName}
              onChange={(event) => setProductName(event.target.value)}
            >
              <option value="">{orderType ? "Select product…" : "Select order type first…"}</option>
              {filteredProducts.map((product) => (
                <option key={`${product.orderType}-${product.productName}`} value={product.productName}>
                  {product.productName}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>With label</label>
            <input
              name="withLabel"
              type="number"
              min="0"
              value={withLabel}
              onChange={(event) => setWithLabel(Number(event.target.value) || 0)}
            />
          </div>
          <div className="field">
            <label>Without label</label>
            <input
              name="withoutLabel"
              type="number"
              min="0"
              value={withoutLabel}
              onChange={(event) => setWithoutLabel(Number(event.target.value) || 0)}
            />
          </div>
          <div className="field">
            <label>Total count</label>
            <input readOnly value={totalCount} />
          </div>
          <div className="field">
            <label>Pack size</label>
            <input readOnly value={selected?.packSizeLabel ?? ""} />
          </div>
          <div className="field">
            <label>On / Off</label>
            <select name="lineStatus" defaultValue={editing?.lineStatus ?? ""} key={editing?.id ?? "new-line"}>
              <option value=""></option>
              <option value="on">on</option>
              <option value="off">off</option>
            </select>
          </div>
          <div className="field">
            <label>Raw kg</label>
            <input
              name="rawMaterialsKg"
              type="number"
              step="0.01"
              value={rawKg}
              onChange={(event) => setRawKg(event.target.value)}
            />
          </div>
          <div className="field">
            <label>Prod kg</label>
            <input readOnly value={prodKg == null ? "" : prodKg.toFixed(2)} />
          </div>
          <div className="field">
            <label>Wastage kg</label>
            <input readOnly value={wastage == null ? "" : wastage.toFixed(2)} />
          </div>
        </div>
        <div className="row-actions">
          <button className="btn" type="submit">
            {editing ? "Update entry" : "Save entry"}
          </button>
          {editing ? (
            <button className="btn secondary" type="button" onClick={resetForm}>
              Cancel edit
            </button>
          ) : null}
        </div>
      </form>
      <div className="row-actions" style={{ margin: "16px 0" }}>
        <label className="field">
          Date
          <input type="date" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} />
        </label>
        <button className="btn secondary" type="button" onClick={() => setDateFilter("")}>
          Show all
        </button>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {COLUMNS.filter(show).map((column) => (
                <th key={column}>{column}</th>
              ))}
              <th>Edit</th>
              <th>Delete</th>
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row) => (
              <tr key={row.id}>
                {show("Date") ? <td>{formatDate(row.producedOn)}</td> : null}
                {show("Order type") ? (
                  <td>{orders.find((order) => order.id === row.orderType)?.name ?? row.orderType}</td>
                ) : null}
                {show("ID") ? <td>{lineFor(row)?.sku ?? "—"}</td> : null}
                {show("Product") ? <td>{row.productName}</td> : null}
                {show("Pack") ? <td>{lineFor(row)?.packSizeLabel ?? "—"}</td> : null}
                {show("With") ? <td className="num">{formatNumber(row.withLabel)}</td> : null}
                {show("Without") ? <td className="num">{formatNumber(row.withoutLabel)}</td> : null}
                {show("Total") ? <td className="num">{formatNumber(row.totalCount)}</td> : null}
                {show("On/Off") ? <td>{row.lineStatus ?? "—"}</td> : null}
                {show("Raw kg") ? <td className="num">{formatKg(row.rawMaterialsKg)}</td> : null}
                {show("Prod kg") ? <td className="num">{formatKg(row.productionKg)}</td> : null}
                {show("Wastage kg") ? <td className="num">{formatKg(row.wastageKg)}</td> : null}
                <td>
                  <button className="btn secondary" type="button" onClick={() => startEdit(row)}>
                    Edit
                  </button>
                </td>
                <td>
                  <ConfirmForm
                    action={deleteProduction}
                    label="Delete"
                    className="btn danger"
                    message="Delete this production row?"
                    hidden={{ id: row.id }}
                  />
                </td>
              </tr>
            ))}
            <tr className="total">
              {show("Date") ? <td>Total</td> : null}
              {show("Order type") ? <td></td> : null}
              {show("ID") ? <td></td> : null}
              {show("Product") ? <td></td> : null}
              {show("Pack") ? <td></td> : null}
              {show("With") ? <td className="num">{formatNumber(totals.withLabel)}</td> : null}
              {show("Without") ? <td className="num">{formatNumber(totals.withoutLabel)}</td> : null}
              {show("Total") ? <td className="num">{formatNumber(totals.packs)}</td> : null}
              {show("On/Off") ? <td></td> : null}
              {show("Raw kg") ? <td className="num">{formatKg(totals.raw)}</td> : null}
              {show("Prod kg") ? <td className="num">{formatKg(totals.kg)}</td> : null}
              {show("Wastage kg") ? (
                <td className="num">
                  {formatKg(totals.wastage)}
                  {totals.raw ? ` · ${formatNumber((totals.wastage / totals.raw) * 100, 1)}% wastage` : ""}
                </td>
              ) : null}
              <td></td>
              <td></td>
            </tr>
          </tbody>
        </table>
      </div>
      {columnsOpen ? (
        <Modal title="Columns" onClose={() => setColumnsOpen(false)}>
          <div className="column-picks">
            {COLUMNS.map((column) => (
              <label key={column}>
                <input
                  type="checkbox"
                  checked={!hidden.includes(column)}
                  onChange={() =>
                    setHidden((current) =>
                      current.includes(column)
                        ? current.filter((item) => item !== column)
                        : [...current, column],
                    )
                  }
                />
                {column}
              </label>
            ))}
          </div>
        </Modal>
      ) : null}
    </>
  );
}
