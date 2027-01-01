import { FilterableTable } from "@/components/filterable-table";
import { ProgressBar } from "@/components/progress-bar";
import { SectionNav } from "@/components/section-nav";
import { formatNumber, formatPct, formatRs } from "@/lib/format";
import { getOrderLines } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function ProductionReportPage() {
  const rows = await getOrderLines();
  const totals = rows.reduce(
    (acc, row) => {
      acc.moq += row.moq;
      acc.production += row.production;
      acc.remaining += row.remaining;
      acc.paidRs += row.paidRs;
      return acc;
    },
    { moq: 0, production: 0, remaining: 0, paidRs: 0 },
  );

  return (
    <>
      <div className="page-head">
        <div>
          <h2>Reports</h2>
          <p>MOQ from both orders, production matched by product and pack size.</p>
        </div>
      </div>
      <SectionNav
        current="/reports"
        items={[
          { href: "/reports", label: "Production report" },
          { href: "/daily", label: "Daily report" },
        ]}
      />
      <FilterableTable placeholder="Search reports">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Order type</th>
                <th>Pack size (g)</th>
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
                  <td>{row.orderType === "korean" ? "Korean Order" : "Dabulla Veggies"}</td>
                  <td>{row.packSizeG ?? "—"}</td>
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
    </>
  );
}
