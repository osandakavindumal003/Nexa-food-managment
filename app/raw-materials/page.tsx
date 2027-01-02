import { RawMaterialsBoard } from "@/components/raw-materials-board";
import { getOrderLines, getOrders } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function RawMaterialsPage() {
  const [orders, lines] = await Promise.all([getOrders(), getOrderLines()]);
  return <RawMaterialsBoard orders={orders} lines={lines} />;
}
