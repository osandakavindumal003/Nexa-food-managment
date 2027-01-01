import Link from "next/link";
import { Metrics } from "@/components/metrics";
import { PacksChart } from "@/components/packs-chart";
import { PageHeader } from "@/components/page-header";
import { countdown, formatDate, formatNumber, formatPct, greeting } from "@/lib/format";
import { getOrderLines, getOrders, getPacksByDay } from "@/lib/queries";

export const dynamic = "force-dynamic";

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
    <>
      <PageHeader kicker="Dashboard" title={greeting()} />
      <Metrics
        items={[
          { label: "MOQ", value: formatNumber(moq) },
          { label: "Produced", value: formatNumber(produced) },
          { label: "Remaining", value: formatNumber(moq - produced), negative: moq - produced < 0 },
          { label: "Complete", value: formatPct(moq ? produced / moq : 0) },
        ]}
      />
      <section className="section-block">
        <h2>Orders</h2>
        <p className="muted" style={{ marginBottom: 16 }}>Complete % · dispatch countdown · MOQ</p>
        {visible.length === 0 ? (
          <div className="empty-card">No orders yet.</div>
        ) : (
          <div className="order-cards">
            {visible.map((order) => {
              const rows = lines.filter((row) => row.orderType === order.id);
              const orderMoq = rows.reduce((sum, row) => sum + row.moq, 0);
              const orderProduced = rows.reduce((sum, row) => sum + row.production, 0);
              const remaining = orderMoq - orderProduced;
              const due = countdown(order.dispatchOn);
              const width = orderMoq ? Math.max(0, Math.min(orderProduced / orderMoq, 1)) * 100 : 0;
              return (
                <article className="dash-order" key={order.id}>
                  <div className="order-tile-top">
                    <p className="orders-kicker">{order.code}</p>
                    <span className="complete-pill">
                      <small>Complete</small>
                      <strong>{formatPct(orderMoq ? orderProduced / orderMoq : 0)}</strong>
                    </span>
                  </div>
                  <h3>
                    <Link href={`/orders/${order.id}`}>{order.name}</Link>
                  </h3>
                  <div className="order-progress" aria-hidden="true">
                    <span style={{ width: `${width}%` }} />
                  </div>
                  <div className={`dispatch-box${due?.overdue ? " overdue" : ""}`}>
                    <div>
                      <span className="dispatch-label">Dispatch date</span>
                      <strong>{order.dispatchOn ? formatDate(order.dispatchOn) : "No dispatch date"}</strong>
                    </div>
                    {due ? (
                      <div>
                        {due.days} days {due.hours} hours {due.overdue ? "overdue" : "left"}
                      </div>
                    ) : null}
                  </div>
                  <div className="order-metrics">
                    <div>
                      <span>MOQ</span>
                      <strong>{formatNumber(orderMoq)}</strong>
                    </div>
                    <div>
                      <span>Produced</span>
                      <strong>{formatNumber(orderProduced)}</strong>
                    </div>
                    <div>
                      <span>Remaining</span>
                      <strong className={remaining < 0 ? "neg" : undefined}>{formatNumber(remaining)}</strong>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
      <PacksChart points={packs} />
    </>
  );
}
