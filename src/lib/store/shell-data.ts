import "server-only";

import { cache } from "react";
import { unstable_cache } from "next/cache";
import { auth } from "@/lib/auth";
import { getCartSummary } from "@/lib/cart";
import { isDbConfigured } from "@/config/env";
import { getNavCategories } from "@/lib/search/products";
import type { CartSummary } from "@/types/product";

const emptyCart: CartSummary = {
  items: [],
  subtotal: 0,
  itemCount: 0,
  couponDiscount: 0,
  total: 0,
};

/** Shared header/footer data — deduped per request via React cache(). */
export const getStoreShellData = cache(async () => {
  const [session, categories, cart] = await Promise.all([
    auth(),
    getNavCategories(),
    isDbConfigured()
      ? getCartSummary({ readOnly: true }).catch(() => emptyCart)
      : Promise.resolve(emptyCart),
  ]);

  return {
    categories,
    cartCount: cart.itemCount,
    user: session?.user
      ? {
          name: session.user.name ?? "",
          email: session.user.email ?? "",
          role: session.user.role,
        }
      : null,
  };
});
