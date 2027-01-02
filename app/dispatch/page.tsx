import { DispatchBoard } from "@/components/dispatch-board";
import { PageHeader } from "@/components/page-header";
import { getDispatchSession, getLoadEntries, getOrderLines, getOrders } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function DispatchPage() {
  const [orders, lines, loads] = await Promise.all([
    getOrders(),
    getOrderLines(),
    getLoadEntries(),
  ]);
  const openOrders = orders.filter((order) => order.status === "operating");
  const sessions: Record<string, { running: boolean; startedAt: string | null; elapsedSeconds: number }> = {};
  for (const order of openOrders) {
    const session = await getDispatchSession(order.id);
    sessions[order.id] = {
      running: Boolean(session.running),
      startedAt: session.started_at ? String(session.started_at) : null,
      elapsedSeconds: Number(session.elapsed_seconds ?? 0),
    };
  }
  return (
    <>
      <PageHeader kicker="Outbound" title="Dispatch" />
      <DispatchBoard orders={openOrders} lines={lines} loads={loads} sessions={sessions} />
    </>
  );
}
