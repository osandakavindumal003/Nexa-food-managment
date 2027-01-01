import { OrderBoard } from "@/components/order-board";
import { getOrderLines } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function KoreanOrderPage() {
  const rows = await getOrderLines("korean");
  return (
    <OrderBoard
      title="Korean Order"
      subtitle="Carton plan, MOQ, and production against the Korean frozen line."
      orderType="korean"
      rows={rows}
    />
  );
}
