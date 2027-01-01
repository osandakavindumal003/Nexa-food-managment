import { formatKg, formatNumber } from "@/lib/format";
import { getRawMaterialRows } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function RawMaterialsPage() {
  const rows = await getRawMaterialRows();
  const totals = rows.reduce(
    (acc, row) => {
      acc.rawKg += row.rawKg;
      acc.finishedKg += row.finishedKg;
      acc.wastageKg += row.wastageKg;
      acc.batches += row.batches;
      return acc;
    },
    { rawKg: 0, finishedKg: 0, wastageKg: 0, batches: 0 },
  );

  return (
    <>
      <div className="page-head">
        <div>
          <h2>Raw Materials</h2>
          <p>Recorded raw material use from the production log.</p>
        </div>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th className="num">Batches</th>
              <th className="num">Raw materials</th>
              <th className="num">Finished weight</th>
              <th className="num">Wastage</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.productName}>
                <td>{row.productName}</td>
                <td className="num">{formatNumber(row.batches)}</td>
                <td className="num">{row.rawKg ? formatKg(row.rawKg) : "—"}</td>
                <td className="num">{formatKg(row.finishedKg)}</td>
                <td className="num">{row.wastageKg ? formatKg(row.wastageKg) : "—"}</td>
              </tr>
            ))}
            <tr className="total">
              <td>Total</td>
              <td className="num">{formatNumber(totals.batches)}</td>
              <td className="num">{formatKg(totals.rawKg)}</td>
              <td className="num">{formatKg(totals.finishedKg)}</td>
              <td className="num">{formatKg(totals.wastageKg)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  );
}
