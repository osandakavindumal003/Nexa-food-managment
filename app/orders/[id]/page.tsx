import Link from "next/link";
import { OrderDetail } from "@/components/order-detail";
import { getOrder, getOrderLines } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getOrder(id);
  if (!order) {
    return (
      <>
        <h1>Order not found</h1>
        <Link className="back-link" href="/orders">
          ← Back to orders
        </Link>
      </>
    );
  }
  const rows = await getOrderLines(id);
  return <OrderDetail order={order} rows={rows} />;
}
