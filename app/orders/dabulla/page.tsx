import { OrderBoard } from "@/components/order-board";
import { getOrderLines } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function DabullaOrderPage() {
  const rows = await getOrderLines("dabulla");
  return (
    <OrderBoard
      title="Dabulla Veggies"
      subtitle="Carton plan, MOQ, and production against the Dabulla vegetable line."
      orderType="dabulla"
      rows={rows}
    />
  );
}
