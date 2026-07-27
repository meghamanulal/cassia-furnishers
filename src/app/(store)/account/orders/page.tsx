import type { Metadata } from "next";
import Link from "next/link";
import { getUserOrders } from "@/actions/orders";
import { formatPrice, formatDate } from "@/lib/utils/format";
import { ORDER_STATUS_LABELS } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "My Orders",
};

export default async function OrdersPage() {
  const orders = await getUserOrders();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-light tracking-tight">
          Orders
        </h1>
        <p className="mt-2 text-muted-foreground">
          Track and manage your orders.
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-xl border border-dashed py-16 text-center">
          <p className="text-muted-foreground">No orders yet.</p>
          <Link href="/shop" className="mt-4 inline-block text-sm underline">
            Start shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order._id}
              href={`/account/orders/${order.orderNumber}`}
              className="flex items-center justify-between rounded-xl border p-5 transition-colors hover:bg-muted/50"
            >
              <div>
                <p className="font-medium">{order.orderNumber}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {formatDate(order.createdAt)} · {order.itemCount} items
                </p>
              </div>
              <div className="text-right">
                <p className="font-medium">{formatPrice(order.total)}</p>
                <Badge variant="secondary" className="mt-1">
                  {ORDER_STATUS_LABELS[order.status]}
                </Badge>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
