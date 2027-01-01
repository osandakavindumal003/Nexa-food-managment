import {
  deleteOrderLine,
  saveOrderLine,
} from "@/app/actions";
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

      <form action={saveOrderLine} className="card" style={{ marginBottom: 16 }}>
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

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>Pack size</th>
              <th className="num">Cartons</th>
              <th className="num">Packs / carton</th>
              <th className="num">MOQ</th>
              <th className="num">Production</th>
              <th className="num">Without production</th>
              <th>Percentage</th>
              <th className="num">Paid (Rs)</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{row.productName}</td>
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
                <td>
                  <details>
                    <summary className="muted">Edit</summary>
                    <form action={saveOrderLine} className="form-grid" style={{ marginTop: 8 }}>
                      <input type="hidden" name="id" value={row.id} />
                      <input type="hidden" name="orderType" value={row.orderType} />
                      <div className="field">
                        <label>Product</label>
                        <input name="productName" defaultValue={row.productName} />
                      </div>
                      <div className="field">
                        <label>Pack size</label>
                        <input name="packSizeLabel" defaultValue={row.packSizeLabel ?? ""} />
                      </div>
                      <div className="field">
                        <label>Pack size (g)</label>
                        <input
                          name="packSizeG"
                          type="number"
                          defaultValue={row.packSizeG ?? ""}
                        />
                      </div>
                      <div className="field">
                        <label>Packs / carton</label>
                        <input
                          name="packsPerCarton"
                          type="number"
                          defaultValue={row.packsPerCarton}
                        />
                      </div>
                      <div className="field">
                        <label>Cartons</label>
                        <input name="cartons" type="number" defaultValue={row.cartons} />
                      </div>
                      <div className="field">
                        <label>Paid (Rs)</label>
                        <input name="paidRs" type="number" defaultValue={row.paidRs} />
                      </div>
                      <button className="btn" type="submit">
                        Save
                      </button>
                    </form>
                    <form action={deleteOrderLine}>
                      <input type="hidden" name="id" value={row.id} />
                      <button className="btn danger" type="submit">
                        Delete
                      </button>
                    </form>
                  </details>
                </td>
              </tr>
            ))}
            <tr className="total">
              <td>Total</td>
              <td></td>
              <td className="num">{formatNumber(totals.cartons)}</td>
              <td></td>
              <td className="num">{formatNumber(totals.moq)}</td>
              <td className="num">{formatNumber(totals.production)}</td>
              <td className="num">{formatNumber(totals.remaining)}</td>
              <td>{formatPct(totals.moq ? totals.production / totals.moq : 0)}</td>
              <td className="num">{formatRs(totals.paidRs)}</td>
              <td></td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  );
}
