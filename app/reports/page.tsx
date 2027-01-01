import { PageHeader } from "@/components/page-header";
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
  return (
    <>
      <PageHeader kicker="Workbook views" title="Reports" />
      <ReportsBoard orders={orders} lines={lines} production={production} packs={packs} />
    </>
  );
}
