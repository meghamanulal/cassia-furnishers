import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { getOrderByNumber } from "@/actions/orders";
import { formatPrice, formatDate } from "@/lib/utils/format";
import { ORDER_STATUS_LABELS } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface OrderDetailPageProps {
  params: Promise<{ orderNumber: string }>;
}

export async function generateMetadata({
  params,
}: OrderDetailPageProps): Promise<Metadata> {
  const { orderNumber } = await params;
  return { title: `Order ${orderNumber}` };
}

export default async function OrderDetailPage({
  params,
}: OrderDetailPageProps) {
  const { orderNumber } = await params;
  const order = await getOrderByNumber(orderNumber);
  if (!order) notFound();

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/account/orders"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← Back to orders
        </Link>
        <h1 className="mt-4 font-heading text-3xl font-light">
          {order.orderNumber}
        </h1>
        <p className="mt-2 text-muted-foreground">
          Placed on {formatDate(order.createdAt)}
        </p>
        <div className="mt-4 flex gap-2">
          <Badge>{ORDER_STATUS_LABELS[order.status]}</Badge>
          <Badge variant="outline" className="capitalize">
            {order.paymentStatus}
          </Badge>
        </div>
      </div>

      <div className="space-y-4">
        {order.items.map((item, i) => (
          <div key={i} className="flex gap-4 rounded-xl border p-4">
            {item.image && (
              <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-muted">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  className="object-cover"
                />
              </div>
            )}
            <div className="flex-1">
              <Link
                href={`/product/${item.slug}`}
                className="font-medium hover:text-primary"
              >
                {item.name}
              </Link>
              <p className="text-sm text-muted-foreground">
                Qty: {item.quantity} · {formatPrice(item.price)} each
              </p>
            </div>
            <p className="font-medium">
              {formatPrice(item.price * item.quantity)}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        <div className="rounded-xl border p-5">
          <h3 className="font-medium">Shipping Address</h3>
          <address className="mt-3 text-sm not-italic text-muted-foreground">
            {order.shippingAddress.fullName}<br />
            {order.shippingAddress.addressLine1}<br />
            {order.shippingAddress.addressLine2 && (
              <>{order.shippingAddress.addressLine2}<br /></>
            )}
            {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
            {order.shippingAddress.postalCode}<br />
            {order.shippingAddress.country}
          </address>
        </div>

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
              <span>
                {order.shippingCost === 0
                  ? "Free"
                  : formatPrice(order.shippingCost)}
              </span>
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
      </div>

      {order.statusHistory.length > 0 && (
        <div>
          <h3 className="font-medium">Order Timeline</h3>
          <ul className="mt-4 space-y-3">
            {order.statusHistory.map((entry, i) => (
              <li key={i} className="flex gap-3 text-sm">
                <span className="text-muted-foreground">
                  {formatDate(entry.timestamp)}
                </span>
                <span>{ORDER_STATUS_LABELS[entry.status]}</span>
                {entry.note && (
                  <span className="text-muted-foreground">— {entry.note}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
