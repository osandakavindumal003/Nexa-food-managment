import { FilterableTable } from "@/components/filterable-table";
import { formatKg, formatNumber } from "@/lib/format";
import { getBuyMaterialRows } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function BuyMaterialsPage() {
  const rows = await getBuyMaterialRows();
  const estimatedKg = rows.reduce((sum, row) => sum + (row.estimatedKg ?? 0), 0);

  return (
    <>
      <div className="page-head">
        <div>
          <h2>Buy Materials</h2>
          <p>Estimated raw material still needed for products short of MOQ.</p>
        </div>
      </div>
      <section className="grid-stats">
        <article className="card stat-card gold">
          <div className="stat-label">Products to buy for</div>
          <div className="stat-value">{formatNumber(rows.length)}</div>
        </article>
        <article className="card stat-card">
          <div className="stat-label">Estimated kg</div>
          <div className="stat-value">{formatKg(estimatedKg)}</div>
        </article>
      </section>
      <FilterableTable placeholder="Search buy list">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Order</th>
                <th>Pack size</th>
                <th className="num">Still to produce</th>
                <th className="num">Estimated kg</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={`${row.orderType}-${row.productName}`}>
                  <td>{row.productName}</td>
                  <td>{row.orderType === "korean" ? "Korean Order" : "Dabulla Veggies"}</td>
                  <td>{row.packSizeLabel ?? "—"}</td>
                  <td className="num">{formatNumber(row.remainingPacks)}</td>
                  <td className="num">{formatKg(row.estimatedKg)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </FilterableTable>
    </>
  );
}
