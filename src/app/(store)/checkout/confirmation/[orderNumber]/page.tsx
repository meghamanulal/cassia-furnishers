import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getOrderByNumber } from "@/actions/orders";
import { formatPrice, formatDate } from "@/lib/utils/format";
import { Button } from "@/components/ui/button";
import { CheckCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Order Confirmed",
};

interface ConfirmationPageProps {
  params: Promise<{ orderNumber: string }>;
}

export default async function ConfirmationPage({
  params,
}: ConfirmationPageProps) {
  const { orderNumber } = await params;
  const order = await getOrderByNumber(orderNumber);
  if (!order) notFound();

  return (
    <div className="mx-auto max-w-2xl px-6 py-24 text-center">
      <CheckCircle className="mx-auto size-16 text-green-600" />
      <h1 className="mt-6 font-heading text-4xl font-light">
        Thank You for Your Order
      </h1>
      <p className="mt-4 text-muted-foreground">
        Order <strong>{order.orderNumber}</strong> has been confirmed.
      </p>
      <p className="mt-2 text-sm text-muted-foreground">
        Placed on {formatDate(order.createdAt)}
      </p>

      <div className="mt-10 rounded-xl border p-6 text-left">
        <div className="flex justify-between font-medium">
          <span>Total</span>
          <span>{formatPrice(order.total)}</span>
        </div>
        <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
          {order.items.map((item, i) => (
            <li key={i}>
              {item.name} × {item.quantity}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <Button
          render={<Link href={`/account/orders/${order.orderNumber}`} />}
          nativeButton={false}
        >
          Track Order
        </Button>
        <Button
          render={<Link href="/shop" />}
          variant="outline"
          nativeButton={false}
        >
          Continue Shopping
        </Button>
      </div>
    </div>
  );
}
