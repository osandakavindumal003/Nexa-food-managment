import { OrderBoard } from "@/components/order-board";
import { SectionNav } from "@/components/section-nav";
import { getOrderLines } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function KoreanOrderPage() {
  const rows = await getOrderLines("korean");
  return (
    <>
      <SectionNav
        current="/orders/korean"
        items={[
          { href: "/orders", label: "All orders" },
          { href: "/orders/korean", label: "Korean Order" },
          { href: "/orders/dabulla", label: "Dabulla Veggies" },
        ]}
      />
      <OrderBoard
      title="Korean Order"
      subtitle="Carton plan, MOQ, and production against the Korean frozen line."
      orderType="korean"
      rows={rows}
    />
    </>
  );
}
