import { OrdersBoard, type OrderCard } from "@/components/orders-board";
import { getOrderLines, getOrders } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const [orders, lines] = await Promise.all([getOrders(), getOrderLines()]);
  const cards: OrderCard[] = orders.map((order) => {
    const rows = lines.filter((row) => row.orderType === order.id);
    const moq = rows.reduce((sum, row) => sum + row.moq, 0);
    const produced = rows.reduce((sum, row) => sum + row.production, 0);
    return {
      id: order.id,
      title: order.name,
      code: order.code,
      status: order.status,
      lineItems: rows.length,
      moq,
      produced,
      remaining: moq - produced,
      percentage: moq ? produced / moq : 0,
      dispatchOn: order.dispatchOn,
    };
  });

  return <OrdersBoard orders={cards} />;
}
