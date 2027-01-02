import { ProductionLog } from "@/components/production-log";
import { getOrderLines, getOrders, getProductOptions, getProductionEntries } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function ProductionPage() {
  const [rows, products, orders, lines] = await Promise.all([
    getProductionEntries(),
    getProductOptions(),
    getOrders(),
    getOrderLines(),
  ]);
  return <ProductionLog rows={rows} orders={orders} products={products} lines={lines} />;
}
