import { BuyMaterialsBoard } from "@/components/buy-materials-board";
import { PageHeader } from "@/components/page-header";
import { getOrderLines, getOrders, getPurchases } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function BuyMaterialsPage() {
  const [purchases, orders, lines] = await Promise.all([
    getPurchases(),
    getOrders(),
    getOrderLines(),
  ]);
  return (
    <>
      <PageHeader kicker="Purchases" title="Buy Materials" />
      <BuyMaterialsBoard
        purchases={purchases}
        orders={orders}
        products={[...new Set(lines.map((line) => line.productName))]}
      />
    </>
  );
}
