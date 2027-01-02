import { FinishedGoodsBoard } from "@/components/finished-goods-board";
import { getLoadEntries, getOrderLines, getOrders, getProductionEntries } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function FinishedGoodsPage() {
  const [orders, lines, production, loads] = await Promise.all([
    getOrders(),
    getOrderLines(),
    getProductionEntries(),
    getLoadEntries(),
  ]);
  return <FinishedGoodsBoard orders={orders} lines={lines} production={production} loads={loads} />;
}
