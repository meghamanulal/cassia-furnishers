import type { Metadata } from "next";
import Link from "next/link";
import { adminMetadata } from "@/lib/seo/admin-metadata";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getAdminOrder } from "@/actions/admin/orders";
import { OrderStatusForm } from "@/components/admin/order-status-form";
import { formatPrice, formatDate } from "@/lib/utils/format";
import { ORDER_STATUS_LABELS } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import type { OrderStatus } from "@/types";

interface OrderDetailPageProps {
  params: Promise<{ orderNumber: string }>;
}

export async function generateMetadata({
  params,
}: OrderDetailPageProps): Promise<Metadata> {
  const { orderNumber } = await params;
  return adminMetadata(`Order ${orderNumber}`, `/admin/orders/${orderNumber}`);
}

export default async function AdminOrderDetailPage({
  params,
}: OrderDetailPageProps) {
  const { orderNumber } = await params;
  const order = await getAdminOrder(orderNumber);
  if (!order) notFound();

  return (
    <div className="space-y-8">
      <div>
        <Link href="/admin/orders" className="text-sm text-muted-foreground hover:text-foreground">
          ← Back to orders
        </Link>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <h1 className="font-heading text-3xl font-light">{order.orderNumber}</h1>
          <Badge>{ORDER_STATUS_LABELS[order.status]}</Badge>
          <Badge variant="outline" className="capitalize">{order.paymentStatus}</Badge>
        </div>
        <p className="mt-2 text-muted-foreground">
          {formatDate(order.createdAt)} · {order.customer?.name} ({order.customer?.email})
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="space-y-4">
            {order.items.map((item, i) => (
              <div key={i} className="flex gap-4 rounded-xl border p-4">
                {item.image && (
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                    <Image src={item.image} alt={item.name} fill className="object-cover" />
                  </div>
                )}
                <div className="flex-1">
                  <p className="font-medium">{item.name}</p>
                  <p className="text-sm text-muted-foreground">
                    Qty: {item.quantity} × {formatPrice(item.price)}
                  </p>
                </div>
                <p className="font-medium">{formatPrice(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border p-5">
            <h3 className="font-medium">Shipping Address</h3>
            <address className="mt-2 text-sm not-italic text-muted-foreground">
              {order.shippingAddress.fullName}<br />
              {order.shippingAddress.addressLine1}<br />
              {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
              {order.shippingAddress.postalCode}
            </address>
          </div>

          {order.statusHistory.length > 0 && (
            <div>
              <h3 className="font-medium">Timeline</h3>
              <ul className="mt-3 space-y-2">
                {order.statusHistory.map((entry, i) => (
                  <li key={i} className="flex gap-3 text-sm">
                    <span className="text-muted-foreground">
                      {formatDate(entry.timestamp)}
                    </span>
                    <span>{ORDER_STATUS_LABELS[entry.status as OrderStatus]}</span>
                    {entry.note && (
                      <span className="text-muted-foreground">— {entry.note}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="rounded-xl border p-5">
            <h3 className="font-medium">Order Summary</h3>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>−{formatPrice(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span>{formatPrice(order.shippingCost)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tax</span>
                <span>{formatPrice(order.tax)}</span>
              </div>
              <Separator />
              <div className="flex justify-between font-medium">
                <span>Total</span>
                <span>{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>

          <OrderStatusForm
            orderNumber={order.orderNumber}
            currentStatus={order.status}
            trackingNumber={order.trackingNumber}
          />
        </div>
      </div>
    </div>
  );
}
