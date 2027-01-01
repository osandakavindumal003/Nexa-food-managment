import { SectionNav } from "@/components/section-nav";
import { formatDate, formatNumber } from "@/lib/format";
import { getDailyReport } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function DailyReportPage() {
  const { products, rows } = await getDailyReport();

  return (
    <>
      <div className="page-head">
        <div>
          <h2>Daily production report</h2>
          <p>Pack counts by date and product, rolled up from the production log.</p>
        </div>
      </div>
      <SectionNav
        current="/daily"
        items={[
          { href: "/reports", label: "Production report" },
          { href: "/daily", label: "Daily report" },
        ]}
      />
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              {products.map((product) => (
                <th key={product} className="num">
                  {product}
                </th>
              ))}
              <th className="num">Total</th>
              <th>On / Off</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.date}>
                <td>{formatDate(row.date)}</td>
                {products.map((product) => (
                  <td key={product} className="num">
                    {row.counts[product] ? formatNumber(row.counts[product]) : ""}
                  </td>
                ))}
                <td className="num">{formatNumber(row.total)}</td>
                <td>
                  {row.lineOn ? <span className="pill">ON</span> : <span className="pill off">—</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
