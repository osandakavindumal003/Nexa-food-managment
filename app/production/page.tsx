import { deleteProduction } from "@/app/actions";
import { ProductionForm } from "@/components/production-form";
import { formatDate, formatKg, formatNumber } from "@/lib/format";
import { getProductOptions, getProductionEntries } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function ProductionPage() {
  const [rows, products] = await Promise.all([
    getProductionEntries(),
    getProductOptions(),
  ]);
  const totals = rows.reduce(
    (acc, row) => {
      acc.withLabel += row.withLabel;
      acc.withoutLabel += row.withoutLabel;
      acc.total += row.totalCount;
      acc.raw += row.rawMaterialsKg ?? 0;
      acc.kg += row.productionKg ?? 0;
      acc.wastage += row.wastageKg ?? 0;
      return acc;
    },
    { withLabel: 0, withoutLabel: 0, total: 0, raw: 0, kg: 0, wastage: 0 },
  );

  return (
    <>
      <div className="page-head">
        <div>
          <h2>Production log</h2>
          <p>Daily packing records with label counts, finished weight, and wastage.</p>
        </div>
      </div>
      <ProductionForm products={products} />
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Order type</th>
              <th>Product</th>
              <th className="num">Pack size (g)</th>
              <th className="num">With label</th>
              <th className="num">Without label</th>
              <th className="num">Total count</th>
              <th>On / Off</th>
              <th className="num">Raw materials</th>
              <th className="num">Production kg</th>
              <th className="num">Wastage kg</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{formatDate(row.producedOn)}</td>
                <td>{row.orderType === "korean" ? "Korean Order" : "Dabulla Veggies"}</td>
                <td>{row.productName}</td>
                <td className="num">{row.packSizeG ?? "—"}</td>
                <td className="num">{formatNumber(row.withLabel)}</td>
                <td className="num">{formatNumber(row.withoutLabel)}</td>
                <td className="num">{formatNumber(row.totalCount)}</td>
                <td>
                  {row.lineStatus ? (
                    <span className={`pill${row.lineStatus === "on" ? "" : " off"}`}>
                      {row.lineStatus.toUpperCase()}
                    </span>
                  ) : (
                    "—"
                  )}
                </td>
                <td className="num">{formatKg(row.rawMaterialsKg)}</td>
                <td className="num">{formatKg(row.productionKg)}</td>
                <td className="num">{formatKg(row.wastageKg)}</td>
                <td>
                  <form action={deleteProduction}>
                    <input type="hidden" name="id" value={row.id} />
                    <button className="btn danger" type="submit">
                      Delete
                    </button>
                  </form>
                </td>
              </tr>
            ))}
            <tr className="total">
              <td>Total</td>
              <td></td>
              <td></td>
              <td></td>
              <td className="num">{formatNumber(totals.withLabel)}</td>
              <td className="num">{formatNumber(totals.withoutLabel)}</td>
              <td className="num">{formatNumber(totals.total)}</td>
              <td></td>
              <td className="num">{formatKg(totals.raw)}</td>
              <td className="num">{formatKg(totals.kg)}</td>
              <td className="num">{formatKg(totals.wastage)}</td>
              <td></td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  );
}
