import Link from "next/link";
import { FilterableTable } from "@/components/filterable-table";
import { formatNumber } from "@/lib/format";
import { getOrderLines } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const rows = await getOrderLines();

  return (
    <>
      <div className="page-head">
        <div>
          <h2>Settings</h2>
          <p>Product catalogue used by orders, production, and dispatch.</p>
        </div>
      </div>
      <FilterableTable placeholder="Search catalogue">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th></th>
                <th>Order</th>
                <th>Pack size</th>
                <th className="num">Packs / carton</th>
                <th className="num">Cartons</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.productName}</td>
                  <td>
                    <Link
                      className="btn secondary"
                      href={row.orderType === "korean" ? "/orders/korean" : "/orders/dabulla"}
                    >
                      Edit
                    </Link>
                  </td>
                  <td>{row.orderType === "korean" ? "Korean Order" : "Dabulla Veggies"}</td>
                  <td>{row.packSizeLabel ?? "—"}</td>
                  <td className="num">{formatNumber(row.packsPerCarton)}</td>
                  <td className="num">{formatNumber(row.cartons)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </FilterableTable>
    </>
  );
}
