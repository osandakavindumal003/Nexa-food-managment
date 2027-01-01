import Link from "next/link";
import { ProgressBar } from "@/components/progress-bar";
import { SectionNav } from "@/components/section-nav";
import { formatNumber } from "@/lib/format";
import { getOrderLines } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const [korean, dabulla] = await Promise.all([
    getOrderLines("korean"),
    getOrderLines("dabulla"),
  ]);
  const cards = [
    {
      href: "/orders/korean",
      title: "Korean Order",
      rows: korean,
    },
    {
      href: "/orders/dabulla",
      title: "Dabulla Veggies",
      rows: dabulla,
    },
  ];

  return (
    <>
      <div className="page-head">
        <div>
          <h2>Orders</h2>
          <p>Open a customer order to update cartons, MOQ, and production progress.</p>
        </div>
      </div>
      <SectionNav
        current="/orders"
        items={[
          { href: "/orders", label: "All orders" },
          { href: "/orders/korean", label: "Korean Order" },
          { href: "/orders/dabulla", label: "Dabulla Veggies" },
        ]}
      />
      <section className="two-col">
        {cards.map((card) => {
          const moq = card.rows.reduce((sum, row) => sum + row.moq, 0);
          const production = card.rows.reduce((sum, row) => sum + row.production, 0);
          return (
            <article className="card order-card" key={card.href}>
              <h3>{card.title}</h3>
              <p className="muted">{card.rows.length} products</p>
              <p>MOQ {formatNumber(moq)}</p>
              <p>Produced {formatNumber(production)}</p>
              <ProgressBar value={moq ? production / moq : 0} />
              <Link className="btn" href={card.href}>
                Open {card.title}
              </Link>
            </article>
          );
        })}
      </section>
    </>
  );
}
