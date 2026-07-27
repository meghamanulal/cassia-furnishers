"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { createCheckoutOrder, verifyPayment } from "@/actions/checkout";
import { formatPrice } from "@/lib/utils/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import type { CartSummary } from "@/types/product";
import { toast } from "sonner";

interface CheckoutFormProps {
  cart: CartSummary;
  razorpayEnabled: boolean;
}

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

export function CheckoutForm({ cart, razorpayEnabled }: CheckoutFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [sameAsShipping, setSameAsShipping] = useState(true);

  const shippingCost = cart.subtotal >= 5000 ? 0 : 199;
  const tax = Math.round(cart.subtotal * 0.18);
  const total = cart.subtotal - cart.couponDiscount + shippingCost + tax;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.set("sameAsShipping", String(sameAsShipping));

    startTransition(async () => {
      const result = await createCheckoutOrder(formData);

      if (!result.success) {
        toast.error(result.message ?? "Checkout failed");
        return;
      }

      if (!razorpayEnabled || !result.razorpayOrderId || !result.razorpayKeyId) {
        return;
      }

      const options = {
        key: result.razorpayKeyId,
        amount: Math.round((result.amount ?? 0) * 100),
        currency: "INR",
        name: "Cassia Furnishers",
        description: `Order ${result.orderNumber}`,
        order_id: result.razorpayOrderId,
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verified = await verifyPayment({
            orderNumber: result.orderNumber!,
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
          });

          if (verified.success) {
            router.push(`/checkout/confirmation/${result.orderNumber}`);
          } else {
            toast.error(verified.message ?? "Payment verification failed");
          }
        },
        theme: { color: "#3d3429" },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    });
  }

  return (
    <>
      {razorpayEnabled && (
        <Script src="https://checkout.razorpay.com/v1/checkout.js" />
      )}
      <form onSubmit={handleSubmit} className="grid gap-12 lg:grid-cols-2">
        <div className="space-y-8">
          <section className="space-y-4">
            <h2 className="font-heading text-xl font-light">Shipping Address</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input id="fullName" name="fullName" required />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" name="phone" type="tel" required />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="addressLine1">Address</Label>
                <Input id="addressLine1" name="addressLine1" required />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="addressLine2">Apartment, suite, etc.</Label>
                <Input id="addressLine2" name="addressLine2" />
              </div>
              <div>
                <Label htmlFor="city">City</Label>
                <Input id="city" name="city" required />
              </div>
              <div>
                <Label htmlFor="state">State</Label>
                <Input id="state" name="state" required />
              </div>
              <div>
                <Label htmlFor="postalCode">Postal Code</Label>
                <Input id="postalCode" name="postalCode" required />
              </div>
              <div>
                <Label htmlFor="country">Country</Label>
                <Input id="country" name="country" defaultValue="India" />
              </div>
            </div>
          </section>

          <div className="flex items-center gap-2">
            <Checkbox
              id="sameAsShipping"
              checked={sameAsShipping}
              onCheckedChange={(c) => setSameAsShipping(Boolean(c))}
            />
            <Label htmlFor="sameAsShipping">Billing same as shipping</Label>
          </div>

          <div>
            <Label htmlFor="notes">Order Notes (optional)</Label>
            <Textarea id="notes" name="notes" rows={3} className="mt-2" />
          </div>
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-xl border p-6">
            <h2 className="font-heading text-xl font-light">Order Summary</h2>
            <ul className="mt-4 space-y-3">
              {cart.items.map((item) => (
                <li key={item.productId} className="flex justify-between text-sm">
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <span>{formatPrice(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <Separator className="my-4" />
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatPrice(cart.subtotal)}</span>
              </div>
              {cart.couponDiscount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Coupon ({cart.couponCode})</span>
                  <span>−{formatPrice(cart.couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span>
                  {shippingCost === 0 ? "Free" : formatPrice(shippingCost)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tax (18% GST)</span>
                <span>{formatPrice(tax)}</span>
              </div>
            </div>
            <Separator className="my-4" />
            <div className="flex justify-between font-medium">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
            <Button
              type="submit"
              className="mt-6 w-full tracking-wide uppercase"
              size="lg"
              disabled={isPending || cart.items.length === 0}
            >
              {isPending
                ? "Processing…"
                : razorpayEnabled
                  ? "Pay with Razorpay"
                  : "Place Order"}
            </Button>
            {!razorpayEnabled && (
              <p className="mt-2 text-center text-xs text-muted-foreground">
                Razorpay not configured — order will be placed in dev mode.
              </p>
            )}
          </div>
        </div>
      </form>
    </>
  );
}
