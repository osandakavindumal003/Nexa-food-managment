import Link from "next/link";
import { OrdersBoard, type OrderCard } from "@/components/orders-board";
import { PrintButton } from "@/components/print-button";
import { getOrderLines, getOrderSchedules } from "@/lib/queries";
import type { OrderType } from "@/lib/types";

export const dynamic = "force-dynamic";

const catalog: { orderType: OrderType; title: string; code: string; href: string }[] = [
  { orderType: "korean", title: "Korean Order", code: "KO", href: "/orders/korean" },
  { orderType: "dabulla", title: "Dabulla Veggies", code: "DV", href: "/orders/dabulla" },
];

export default async function OrdersPage() {
  const [korean, dabulla, schedules] = await Promise.all([
    getOrderLines("korean"),
    getOrderLines("dabulla"),
    getOrderSchedules(),
  ]);
  const lines = { korean, dabulla };
  const orders: OrderCard[] = catalog.map((item) => {
    const rows = lines[item.orderType];
    const schedule = schedules.find((row) => row.orderType === item.orderType);
    const moq = rows.reduce((sum, row) => sum + row.moq, 0);
    const produced = rows.reduce((sum, row) => sum + row.production, 0);
    return {
      ...item,
      lineItems: rows.length,
      moq,
      produced,
      remaining: moq - produced,
      percentage: moq ? produced / moq : 0,
      dispatchOn: schedule?.dispatchOn ?? null,
      cancelled: schedule?.cancelled ?? false,
    };
  });

  return (
    <>
      <div className="page-head orders-head">
        <div>
          <p className="orders-kicker">Orders</p>
          <h2>Orders</h2>
        </div>
        <div className="orders-head-actions">
          <PrintButton />
          <details className="new-order">
            <summary className="btn">New order</summary>
            <div className="new-order-menu">
              <Link href="/orders/korean">Add to Korean Order</Link>
              <Link href="/orders/dabulla">Add to Dabulla Veggies</Link>
            </div>
          </details>
        </div>
      </div>
      <OrdersBoard orders={orders} />
    </>
  );
}
