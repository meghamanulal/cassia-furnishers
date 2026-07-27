import type { Metadata } from "next";
import Link from "next/link";
import { getWishlistProducts } from "@/actions/wishlist";
import { ProductGrid } from "@/components/store/product-grid";

export const metadata: Metadata = {
  title: "Wishlist",
};

export default async function WishlistPage() {
  const products = await getWishlistProducts();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-light tracking-tight">
          Wishlist
        </h1>
        <p className="mt-2 text-muted-foreground">
          {products.length} saved {products.length === 1 ? "item" : "items"}
        </p>
      </div>

      {products.length === 0 ? (
        <div className="rounded-xl border border-dashed py-16 text-center">
          <p className="text-muted-foreground">Your wishlist is empty.</p>
          <Link href="/shop" className="mt-4 inline-block text-sm underline">
            Browse collection
          </Link>
        </div>
      ) : (
        <ProductGrid products={products} />
      )}
    </div>
  );
}
