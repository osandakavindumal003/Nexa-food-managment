import { FinishedGoodsBoard } from "@/components/finished-goods-board";
import { getOrderLines, getOrders, getProductionEntries } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function FinishedGoodsPage() {
  const [orders, lines, production] = await Promise.all([
    getOrders(),
    getOrderLines(),
    getProductionEntries(),
  ]);
  return <FinishedGoodsBoard orders={orders} lines={lines} production={production} />;
}
