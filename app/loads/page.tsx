import { deleteLoad } from "@/app/actions";
import { FilterableTable } from "@/components/filterable-table";
import { LoadForm } from "@/components/load-form";
import { SectionNav } from "@/components/section-nav";
import { formatDate, formatNumber } from "@/lib/format";
import { getLoadEntries, getOrderLines } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function LoadsPage() {
  const [rows, orders] = await Promise.all([
    getLoadEntries(),
    getOrderLines("dabulla"),
  ]);
  const totals = rows.reduce(
    (acc, row) => {
      acc.cartons += row.cartons;
      acc.packs += row.loadPacks;
      return acc;
    },
    { cartons: 0, packs: 0 },
  );

  return (
    <>
      <div className="page-head">
        <div>
          <h2>Load records</h2>
          <p>Cartons loaded for Dabulla dispatch. Pack count is cartons × packs per carton.</p>
        </div>
      </div>
      <SectionNav
        current="/loads"
        items={[
          { href: "/dispatch", label: "Dispatch" },
          { href: "/loads", label: "Load records" },
        ]}
      />
      <LoadForm
        products={orders.map((order) => ({
          productName: order.productName,
          packSizeLabel: order.packSizeLabel,
          packsPerCarton: order.packsPerCarton,
        }))}
      />
      <FilterableTable placeholder="Search loads">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th></th>
                <th>Product</th>
                <th>Pack size</th>
                <th className="num">Packs / carton</th>
                <th className="num">Cartons loaded</th>
                <th className="num">Load packs</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.loadedOn ? formatDate(row.loadedOn) : "—"}</td>
                  <td>
                    <form action={deleteLoad}>
                      <input type="hidden" name="id" value={row.id} />
                      <button className="btn danger" type="submit">
                        Delete
                      </button>
                    </form>
                  </td>
                  <td>{row.productName}</td>
                  <td>{row.packSizeLabel ?? "—"}</td>
                  <td className="num">{formatNumber(row.packsPerCarton)}</td>
                  <td className="num">{formatNumber(row.cartons)}</td>
                  <td className="num">{formatNumber(row.loadPacks)}</td>
                </tr>
              ))}
              <tr className="total">
                <td>Total</td>
                <td></td>
                <td></td>
                <td></td>
                <td></td>
                <td className="num">{formatNumber(totals.cartons)}</td>
                <td className="num">{formatNumber(totals.packs)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </FilterableTable>
    </>
  );
}
