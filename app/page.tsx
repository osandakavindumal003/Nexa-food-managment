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
      <section className="card" style={{ marginBottom: 16 }}>
        <h2>Orders</h2>
        <p className="muted" style={{ marginBottom: 16 }}>Complete % · dispatch countdown · MOQ</p>
        {visible.length === 0 ? (
          <p className="empty-note">No orders yet.</p>
        ) : (
          <div className="order-cards">
            {visible.map((order) => {
              const rows = lines.filter((row) => row.orderType === order.id);
              const orderMoq = rows.reduce((sum, row) => sum + row.moq, 0);
              const orderProduced = rows.reduce((sum, row) => sum + row.production, 0);
              const due = countdown(order.dispatchOn);
              return (
                <article className="dash-order" key={order.id}>
                  <p className="orders-kicker">{order.code}</p>
                  <h3>
                    <Link href={`/orders/${order.id}`}>{order.name}</Link>
                  </h3>
                  <p>{formatPct(orderMoq ? orderProduced / orderMoq : 0)}</p>
                  <p>{order.dispatchOn ? formatDate(order.dispatchOn) : "No dispatch date"}</p>
                  {due ? (
                    <p>
                      {due.days} days {due.hours} hours {due.overdue ? "overdue" : "left"}
                    </p>
                  ) : null}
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
                      <strong className={orderMoq - orderProduced < 0 ? "neg" : undefined}>
                        {formatNumber(orderMoq - orderProduced)}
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
    </>
  );
}
