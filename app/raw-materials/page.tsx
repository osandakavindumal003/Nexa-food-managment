import { PageHeader } from "@/components/page-header";
import { RawMaterialsBoard } from "@/components/raw-materials-board";
import { getOrderLines, getOrders } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function RawMaterialsPage() {
  const [orders, lines] = await Promise.all([getOrders(), getOrderLines()]);
  return (
    <>
      <PageHeader kicker="Buy need" title="Raw Materials" />
      <RawMaterialsBoard orders={orders} lines={lines} />
    </>
  );
}
