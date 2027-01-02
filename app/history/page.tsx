import { HistoryBoard } from "@/components/history-board";
import { getHistory } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function HistoryPage() {
  const rows = await getHistory();
  return <HistoryBoard rows={rows} />;
}
