import { formatNumber } from "@/lib/format";
import { getFinishedGoodsRows } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function FinishedGoodsPage() {
  const rows = await getFinishedGoodsRows();
  const totals = rows.reduce(
    (acc, row) => {
      acc.produced += row.produced;
      acc.loaded += row.loaded;
      acc.onHand += row.onHand;
      return acc;
    },
    { produced: 0, loaded: 0, onHand: 0 },
  );

  return (
    <>
      <div className="page-head">
        <div>
          <h2>Finished Goods</h2>
          <p>Packed stock from production, less Dabulla loads already dispatched.</p>
        </div>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>Order</th>
              <th>Pack size</th>
              <th className="num">Produced</th>
              <th className="num">Loaded</th>
              <th className="num">On hand</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={`${row.orderType}-${row.productName}`}>
                <td>{row.productName}</td>
                <td>{row.orderType === "korean" ? "Korean Order" : "Dabulla Veggies"}</td>
                <td>{row.packSizeLabel ?? "—"}</td>
                <td className="num">{formatNumber(row.produced)}</td>
                <td className="num">{formatNumber(row.loaded)}</td>
                <td className="num">{formatNumber(row.onHand)}</td>
              </tr>
            ))}
            <tr className="total">
              <td>Total</td>
              <td></td>
              <td></td>
              <td className="num">{formatNumber(totals.produced)}</td>
              <td className="num">{formatNumber(totals.loaded)}</td>
              <td className="num">{formatNumber(totals.onHand)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  );
}
