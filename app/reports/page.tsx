import { ReportsBoard } from "@/components/reports-board";
import { getOrderLines, getOrders, getPacksByDay, getProductionEntries } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function ReportsPage() {
  const [orders, lines, production, packs] = await Promise.all([
    getOrders(),
    getOrderLines(),
    getProductionEntries(),
    getPacksByDay(),
  ]);
  return <ReportsBoard orders={orders} lines={lines} production={production} packs={packs} />;
}
