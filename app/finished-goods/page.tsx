import { FinishedGoodsBoard } from "@/components/finished-goods-board";
import { PageHeader } from "@/components/page-header";
import { getOrderLines, getOrders, getProductionEntries } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function FinishedGoodsPage() {
  const [orders, lines, production] = await Promise.all([
    getOrders(),
    getOrderLines(),
    getProductionEntries(),
  ]);
  return (
    <>
      <PageHeader kicker="Inventory" title="Finished goods" />
      <FinishedGoodsBoard orders={orders} lines={lines} production={production} />
    </>
  );
}
