import type { Metadata } from "next";
import { getCart } from "@/actions/cart";
import { CartContent } from "@/components/store/cart-content";
import { createPrivatePageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createPrivatePageMetadata({
  title: "Cart",
  path: "/cart",
});

export default async function CartPage() {
  const cart = await getCart();

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <h1 className="mb-10 font-heading text-4xl font-light tracking-tight">
        Shopping Cart
      </h1>
      <CartContent initialCart={cart} />
    </div>
  );
}
