import { FilterableTable } from "@/components/filterable-table";
import { ProgressBar } from "@/components/progress-bar";
import { SectionNav } from "@/components/section-nav";
import { formatNumber, formatPct } from "@/lib/format";
import { getDispatchRows } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function DispatchPage() {
  const rows = await getDispatchRows();
  const totals = rows.reduce(
    (acc, row) => {
      acc.cartons += row.cartons;
      acc.moq += row.moq;
      acc.cartonsLoaded += row.cartonsLoaded;
      acc.loadPacks += row.loadPacks;
      acc.packsRemaining += row.packsRemaining;
      return acc;
    },
    { cartons: 0, moq: 0, cartonsLoaded: 0, loadPacks: 0, packsRemaining: 0 },
  );

  return (
    <>
      <div className="page-head">
        <div>
          <h2>Dispatch</h2>
          <p>Dabulla order cartons against loads already sent out.</p>
        </div>
      </div>
      <SectionNav
        current="/dispatch"
        items={[
          { href: "/dispatch", label: "Dispatch" },
          { href: "/loads", label: "Load records" },
        ]}
      />
      <FilterableTable placeholder="Search dispatch">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Pack size</th>
                <th className="num">Packs / carton</th>
                <th className="num">Cartons</th>
                <th className="num">MOQ</th>
                <th className="num">Cartons loaded</th>
                <th className="num">Load</th>
                <th className="num">Cartons without load</th>
                <th className="num">Without load</th>
                <th>Percentage</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={`${row.productName}-${row.packSizeLabel}`}>
                  <td>{row.productName}</td>
                  <td>{row.packSizeLabel ?? "—"}</td>
                  <td className="num">{formatNumber(row.packsPerCarton)}</td>
                  <td className="num">{formatNumber(row.cartons)}</td>
                  <td className="num">{formatNumber(row.moq)}</td>
                  <td className="num">{formatNumber(row.cartonsLoaded)}</td>
                  <td className="num">{formatNumber(row.loadPacks)}</td>
                  <td className="num">{formatNumber(row.cartonsRemaining)}</td>
                  <td className="num">{formatNumber(row.packsRemaining)}</td>
                  <td>
                    <ProgressBar value={row.percentage} />
                  </td>
                </tr>
              ))}
              <tr className="total">
                <td>Total</td>
                <td></td>
                <td></td>
                <td className="num">{formatNumber(totals.cartons)}</td>
                <td className="num">{formatNumber(totals.moq)}</td>
                <td className="num">{formatNumber(totals.cartonsLoaded)}</td>
                <td className="num">{formatNumber(totals.loadPacks)}</td>
                <td></td>
                <td className="num">{formatNumber(totals.packsRemaining)}</td>
                <td>{formatPct(totals.moq ? totals.loadPacks / totals.moq : 0)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </FilterableTable>
    </>
  );
}
