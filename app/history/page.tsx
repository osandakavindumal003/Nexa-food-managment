import { HistoryBoard } from "@/components/history-board";
import { PageHeader } from "@/components/page-header";
import { getHistory } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function HistoryPage() {
  const rows = await getHistory();
  return (
    <>
      <PageHeader kicker="Dispatch archive" title="Order History" />
      <HistoryBoard rows={rows} />
    </>
  );
}
