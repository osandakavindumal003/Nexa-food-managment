"use client";

import { useEffect, useRef, useState } from "react";
import {
  deleteOrderLine,
  saveOrderLine,
} from "@/app/actions";
import { FilterableTable } from "@/components/filterable-table";
import { ProgressBar } from "@/components/progress-bar";
import { formatNumber, formatPct, formatRs } from "@/lib/format";
import type { OrderLine, OrderType } from "@/lib/types";

export function OrderBoard({
  title,
  subtitle,
  orderType,
  rows,
}: {
  title: string;
  subtitle: string;
  orderType: OrderType;
  rows: OrderLine[];
}) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const editing = rows.find((row) => row.id === editingId) ?? null;
  const editRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (editingId) editRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [editingId]);
  const totals = rows.reduce(
    (acc, row) => {
      acc.cartons += row.cartons;
      acc.moq += row.moq;
      acc.production += row.production;
      acc.remaining += row.remaining;
      acc.paidRs += row.paidRs;
      return acc;
    },
    { cartons: 0, moq: 0, production: 0, remaining: 0, paidRs: 0 },
  );

  return (
    <>
      <div className="page-head">
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
      </div>

      <form action={saveOrderLine} className="card form-card">
        <h3>Add product</h3>
        <p className="muted">MOQ is calculated from cartons and packs per carton.</p>
        <input type="hidden" name="orderType" value={orderType} />
        <div className="form-grid">
          <div className="field">
            <label>Product</label>
            <input name="productName" required placeholder="Product name" />
          </div>
          <div className="field">
            <label>Pack size</label>
            <input name="packSizeLabel" placeholder="350g" />
          </div>
          <div className="field">
            <label>Pack size (g)</label>
            <input name="packSizeG" type="number" step="1" placeholder="350" />
          </div>
          <div className="field">
            <label>Packs per carton</label>
            <input name="packsPerCarton" type="number" min="0" defaultValue={0} />
          </div>
          <div className="field">
            <label>Cartons</label>
            <input name="cartons" type="number" min="0" defaultValue={0} />
          </div>
          <div className="field">
            <label>Paid (Rs)</label>
            <input name="paidRs" type="number" min="0" defaultValue={0} />
          </div>
        </div>
        <button className="btn" type="submit">
          Add product
        </button>
      </form>

      <FilterableTable placeholder="Search this order">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th></th>
                <th>Pack size</th>
                <th className="num">Cartons</th>
                <th className="num">Packs / carton</th>
                <th className="num">MOQ</th>
                <th className="num">Production</th>
                <th className="num">Remaining</th>
                <th>Percentage</th>
                <th className="num">Paid (Rs)</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.productName}</td>
                  <td>
                    <button
                      className="btn secondary"
                      type="button"
                      onClick={() => setEditingId(editingId === row.id ? null : row.id)}
                    >
                      {editingId === row.id ? "Close" : "Edit"}
                    </button>
                  </td>
                  <td>{row.packSizeLabel ?? "—"}</td>
                  <td className="num">{formatNumber(row.cartons)}</td>
                  <td className="num">{formatNumber(row.packsPerCarton)}</td>
                  <td className="num">{formatNumber(row.moq)}</td>
                  <td className="num">{formatNumber(row.production)}</td>
                  <td className="num">{formatNumber(row.remaining)}</td>
                  <td>
                    <ProgressBar value={row.percentage} />
                  </td>
                  <td className="num">{row.paidRs ? formatRs(row.paidRs) : "—"}</td>
                </tr>
              ))}
              <tr className="total">
                <td>Total</td>
                <td></td>
                <td></td>
                <td className="num">{formatNumber(totals.cartons)}</td>
                <td></td>
                <td className="num">{formatNumber(totals.moq)}</td>
                <td className="num">{formatNumber(totals.production)}</td>
                <td className="num">{formatNumber(totals.remaining)}</td>
                <td>{formatPct(totals.moq ? totals.production / totals.moq : 0)}</td>
                <td className="num">{formatRs(totals.paidRs)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </FilterableTable>

      {editing ? (
        <section ref={editRef} className="card form-card" style={{ marginTop: 16 }}>
          <h3>Edit {editing.productName}</h3>
          <p className="muted">Update carton plan, pack size, or paid amount.</p>
          <form action={saveOrderLine} className="form-grid">
            <input type="hidden" name="id" value={editing.id} />
            <input type="hidden" name="orderType" value={editing.orderType} />
            <div className="field">
              <label>Product</label>
              <input name="productName" defaultValue={editing.productName} />
            </div>
            <div className="field">
              <label>Pack size</label>
              <input name="packSizeLabel" defaultValue={editing.packSizeLabel ?? ""} />
            </div>
            <div className="field">
              <label>Pack size (g)</label>
              <input name="packSizeG" type="number" defaultValue={editing.packSizeG ?? ""} />
            </div>
            <div className="field">
              <label>Packs / carton</label>
              <input name="packsPerCarton" type="number" defaultValue={editing.packsPerCarton} />
            </div>
            <div className="field">
              <label>Cartons</label>
              <input name="cartons" type="number" defaultValue={editing.cartons} />
            </div>
            <div className="field">
              <label>Paid (Rs)</label>
              <input name="paidRs" type="number" defaultValue={editing.paidRs} />
            </div>
            <div className="edit-actions">
              <button className="btn" type="submit">
                Save
              </button>
            </div>
          </form>
          <form action={deleteOrderLine}>
            <input type="hidden" name="id" value={editing.id} />
            <button className="btn danger" type="submit">
              Delete product
            </button>
          </form>
        </section>
      ) : null}
    </>
  );
}
