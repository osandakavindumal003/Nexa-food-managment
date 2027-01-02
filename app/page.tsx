import Link from "next/link";
import { Metrics } from "@/components/metrics";
import { PacksChart } from "@/components/packs-chart";
import { PageHeader } from "@/components/page-header";
import { countdown, formatDate, formatNumber, formatPct, greeting } from "@/lib/format";
import { getOrderLines, getOrders, getPacksByDay } from "@/lib/queries";

export const dynamic = "force-dynamic";

function dispatchTone(days: number, overdue: boolean) {
  if (overdue) return "is-overdue";
  if (days <= 3) return "is-soon";
  return "is-ok";
}

export default async function DashboardPage() {
  const [orders, lines, packs] = await Promise.all([
    getOrders(),
    getOrderLines(),
    getPacksByDay(),
  ]);
  const visible = orders.filter((order) => order.status !== "cancelled");
  const moq = lines.reduce((sum, row) => sum + row.moq, 0);
  const produced = lines.reduce((sum, row) => sum + row.production, 0);

  return (
    <div className="page-stack">
      <section className="dash-hero panel">
        <PageHeader kicker="Dashboard" title={greeting()} />
        <Metrics
          items={[
            { label: "MOQ", value: formatNumber(moq) },
            { label: "Produced", value: formatNumber(produced) },
            { label: "Remaining", value: formatNumber(moq - produced), negative: moq - produced < 0 },
            { label: "Complete", value: formatPct(moq ? produced / moq : 0) },
          ]}
        />
      </section>
      <section className="order-wise-panel">
        <div className="order-wise-header">
          <h2 className="order-wise-title">Orders</h2>
          <p className="order-wise-meta">Complete % · dispatch countdown · MOQ</p>
        </div>
        {visible.length === 0 ? (
          <div className="empty-state">No orders yet.</div>
        ) : (
          <div className="order-wise-grid">
            {visible.map((order) => {
              const rows = lines.filter((row) => row.orderType === order.id);
              const orderMoq = rows.reduce((sum, row) => sum + row.moq, 0);
              const orderProduced = rows.reduce((sum, row) => sum + row.production, 0);
              const remaining = orderMoq - orderProduced;
              const due = countdown(order.dispatchOn);
              return (
                <article className="order-wise-card" key={order.id}>
                  <div className="order-wise-card-top">
                    <Link className="order-wise-order-link" href={`/orders/${order.id}`}>
                      <p className="order-wise-code">{order.code}</p>
                      <h3 className="order-wise-name">{order.name}</h3>
                    </Link>
                    <p className="order-wise-complete">
                      {formatPct(orderMoq ? orderProduced / orderMoq : 0)}
                      <span>Complete</span>
                    </p>
                  </div>
                  <div
                    className={`order-wise-dispatch${due ? ` ${dispatchTone(due.days, due.overdue)}` : ""}`}
                  >
                    <div>
                      <p className="order-wise-dispatch-label">Dispatch date</p>
                      <p className="order-wise-dispatch-value">
                        {order.dispatchOn ? formatDate(order.dispatchOn) : "No dispatch date"}
                      </p>
                    </div>
                    {due ? (
                      <p className="order-wise-countdown">
                        <span className="order-wise-count-unit">
                          <span className="order-wise-count-value">{due.days}</span>
                          <span className="order-wise-count-label">{due.days === 1 ? "Day" : "Days"}</span>
                        </span>
                        <span className="order-wise-count-unit">
                          <span className="order-wise-count-value">{due.hours}</span>
                          <span className="order-wise-count-label">Hours</span>
                        </span>
                        <span className="order-wise-count-suffix">{due.overdue ? "overdue" : "left"}</span>
                      </p>
                    ) : null}
                  </div>
                  <div className="order-wise-stats">
                    <div>
                      <span className="stat-label">MOQ</span>
                      <strong className="order-wise-stat-value">{formatNumber(orderMoq)}</strong>
                    </div>
                    <div>
                      <span className="stat-label">Produced</span>
                      <strong className="order-wise-stat-value">{formatNumber(orderProduced)}</strong>
                    </div>
                    <div>
                      <span className="stat-label">Remaining</span>
                      <strong className={`order-wise-stat-value${remaining < 0 ? " count-negative" : ""}`}>
                        {formatNumber(remaining)}
                      </strong>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
      <PacksChart points={packs} />
    </div>
  );
}
