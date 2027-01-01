import { OrderBoard } from "@/components/order-board";
import { SectionNav } from "@/components/section-nav";
import { getOrderLines } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function DabullaOrderPage() {
  const rows = await getOrderLines("dabulla");
  return (
    <>
      <SectionNav
        current="/orders/dabulla"
        items={[
          { href: "/orders", label: "All orders" },
          { href: "/orders/korean", label: "Korean Order" },
          { href: "/orders/dabulla", label: "Dabulla Veggies" },
        ]}
      />
      <OrderBoard
      title="Dabulla Veggies"
      subtitle="Carton plan, MOQ, and production against the Dabulla vegetable line."
      orderType="dabulla"
      rows={rows}
    />
    </>
  );
}
