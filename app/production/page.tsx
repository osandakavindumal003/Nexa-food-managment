import { ProductionLog } from "@/components/production-log";
import { getOrders, getProductOptions, getProductionEntries } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function ProductionPage() {
  const [rows, products, orders] = await Promise.all([
    getProductionEntries(),
    getProductOptions(),
    getOrders(),
  ]);
  return <ProductionLog rows={rows} orders={orders} products={products} />;
}
