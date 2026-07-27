import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getCart } from "@/actions/cart";
import { isRazorpayConfigured } from "@/config/env";
import { CheckoutForm } from "@/components/store/checkout-form";

import { createPrivatePageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createPrivatePageMetadata({
  title: "Checkout",
  path: "/checkout",
});

export default async function CheckoutPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login?callbackUrl=/checkout");
  }

  const cart = await getCart();
  if (cart.items.length === 0) {
    redirect("/cart");
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <h1 className="mb-10 font-heading text-4xl font-light tracking-tight">
        Checkout
      </h1>
      <CheckoutForm
        cart={cart}
        razorpayEnabled={isRazorpayConfigured()}
      />
    </div>
  );
}
