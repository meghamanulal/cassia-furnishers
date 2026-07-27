import { ProductGridAnimated } from "./product-grid-animated";
import type { ProductListItem } from "@/types/product";

interface ProductGridProps {
  products: ProductListItem[];
  emptyMessage?: string;
}

export function ProductGrid({
  products,
  emptyMessage = "No products found.",
}: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="flex min-h-[320px] flex-col items-center justify-center rounded-2xl border border-dashed bg-muted/20 px-6 text-center">
        <p className="font-heading text-xl font-light">{emptyMessage}</p>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          New pieces are being added to this collection. Check back soon or browse all products.
        </p>
      </div>
    );
  }

  return <ProductGridAnimated products={products} />;
}
