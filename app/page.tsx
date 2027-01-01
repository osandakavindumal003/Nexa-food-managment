import Link from "next/link";
import { ProgressBar } from "@/components/progress-bar";
import { formatKg, formatNumber, formatPct, formatRs } from "@/lib/format";
import { getDashboardStats, getOrderLines } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [stats, orders] = await Promise.all([getDashboardStats(), getOrderLines()]);
  const behind = [...orders]
    .filter((row) => row.remaining > 0)
    .sort((a, b) => b.remaining - a.remaining)
    .slice(0, 8);

  return (
    <>
      <div className="page-head">
        <div>
          <h2>Factory dashboard</h2>
          <p>Live order, production, and dispatch position from the Nexa workbook.</p>
        </div>
        <Link className="btn" href="/production">
          Record production
        </Link>
      </div>

      <section className="grid-stats">
        <article className="card stat-card blue">
          <div className="stat-label">Total MOQ</div>
          <div className="stat-value">{formatNumber(stats.totalMoq)}</div>
          <div className="stat-note">Korean {formatNumber(stats.koreanMoq)} · Dabulla {formatNumber(stats.dabullaMoq)}</div>
        </article>
        <article className="card stat-card">
          <div className="stat-label">Produced</div>
          <div className="stat-value">{formatNumber(stats.totalProduction)}</div>
          <div className="stat-note">{formatPct(stats.percentage)} of combined MOQ</div>
        </article>
        <article className="card stat-card gold">
          <div className="stat-label">Still to produce</div>
          <div className="stat-value">{formatNumber(stats.remaining)}</div>
          <div className="stat-note">{stats.productsBehind} products behind · {stats.productsComplete} complete</div>
        </article>
        <article className="card stat-card navy">
          <div className="stat-label">Paid</div>
          <div className="stat-value">{formatRs(stats.paidRs)}</div>
          <div className="stat-note">Recorded against Dabulla Peni boondi</div>
        </article>
      </section>

      <section className="two-col">
        <article className="card">
          <h3>Order progress</h3>
          <div className="progress-list">
            <div>
              <div className="progress-row">
                <strong>Korean Order</strong>
                <span>{formatNumber(stats.koreanProduction)} / {formatNumber(stats.koreanMoq)}</span>
              </div>
              <ProgressBar value={stats.koreanMoq ? stats.koreanProduction / stats.koreanMoq : 0} />
            </div>
            <div>
              <div className="progress-row">
                <strong>Dabulla Veggies</strong>
                <span>{formatNumber(stats.dabullaProduction)} / {formatNumber(stats.dabullaMoq)}</span>
              </div>
              <ProgressBar value={stats.dabullaMoq ? stats.dabullaProduction / stats.dabullaMoq : 0} />
            </div>
            <div>
              <div className="progress-row">
                <strong>Dabulla dispatch</strong>
                <span>{formatNumber(stats.loadPacks)} packs loaded</span>
              </div>
              <ProgressBar value={stats.dispatchPct} />
            </div>
          </div>
        </article>
        <article className="card">
          <h3>Yield</h3>
          <div className="yield-grid">
            <div className="yield-item">
              <span className="muted">Labelled packs</span>
              <strong>{formatNumber(stats.withLabel)}</strong>
            </div>
            <div className="yield-item">
              <span className="muted">Unlabelled</span>
              <strong>{formatNumber(stats.withoutLabel)}</strong>
            </div>
            <div className="yield-item">
              <span className="muted">Raw materials</span>
              <strong>{formatKg(stats.rawMaterialsKg)}</strong>
            </div>
            <div className="yield-item">
              <span className="muted">Finished weight</span>
              <strong>{formatKg(stats.productionKg)}</strong>
            </div>
            <div className="yield-item">
              <span className="muted">Wastage</span>
              <strong>{formatKg(stats.wastageKg)}</strong>
            </div>
          </div>
        </article>
      </section>

      <section className="card" style={{ marginTop: 16 }}>
        <div className="page-head" style={{ marginBottom: 12 }}>
          <div>
            <h3 style={{ margin: 0 }}>Largest remaining quantities</h3>
            <p>Products still short of MOQ.</p>
          </div>
          <Link className="btn secondary" href="/reports">
            Open reports
          </Link>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Order</th>
                <th className="num">MOQ</th>
                <th className="num">Production</th>
                <th className="num">Remaining</th>
                <th>Percentage</th>
              </tr>
            </thead>
            <tbody>
              {behind.map((row) => (
                <tr key={row.id}>
                  <td>{row.productName}</td>
                  <td>{row.orderType === "korean" ? "Korean Order" : "Dabulla Veggies"}</td>
                  <td className="num">{formatNumber(row.moq)}</td>
                  <td className="num">{formatNumber(row.production)}</td>
                  <td className="num">{formatNumber(row.remaining)}</td>
                  <td>
                    <ProgressBar value={row.percentage} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
