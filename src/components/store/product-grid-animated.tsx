"use client";

import { StaggerContainer, StaggerItem } from "@/components/motion/reveal";
import { ProductCard } from "@/components/store/product-card";
import type { ProductListItem } from "@/types/product";

interface ProductGridAnimatedProps {
  products: ProductListItem[];
}

export function ProductGridAnimated({ products }: ProductGridAnimatedProps) {
  if (products.length === 0) {
    return (
      <p className="py-16 text-center text-muted-foreground">
        No products found.
      </p>
    );
  }

  return (
    <StaggerContainer className="grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
      {products.map((product) => (
        <StaggerItem key={product._id}>
          <ProductCard product={product} />
        </StaggerItem>
      ))}
    </StaggerContainer>
  );
}
