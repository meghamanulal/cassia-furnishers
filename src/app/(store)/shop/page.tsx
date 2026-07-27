import type { Metadata } from "next";
import { Suspense } from "react";
import {
  getProducts,
  getNavCategoryTree,
} from "@/lib/search/products";
import { ProductGrid } from "@/components/store/product-grid";
import { ShopFilters } from "@/components/store/shop-filters";
import { Pagination } from "@/components/store/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import type { ProductFilters } from "@/types";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createPageMetadata({
  title: "Shop",
  description: "Browse our premium furniture collection.",
  path: "/shop",
});

interface ShopPageProps {
  searchParams: Promise<Record<string, string | undefined>>;
}

function parseFilters(
  params: Record<string, string | undefined>
): ProductFilters {
  const filters: ProductFilters = {
    page: params.page ? parseInt(params.page, 10) : 1,
    sort: (params.sort as ProductFilters["sort"]) ?? "newest",
  };

  if (params.category) filters.category = params.category;
  if (params.minPrice) filters.minPrice = parseInt(params.minPrice, 10);
  if (params.maxPrice) filters.maxPrice = parseInt(params.maxPrice, 10);
  if (params.inStock === "true") filters.inStock = true;
  if (params.search) filters.search = params.search;

  if (params.filter === "featured") filters.isFeatured = true;
  if (params.filter === "new") filters.isNewArrival = true;
  if (params.filter === "bestseller") filters.isBestSeller = true;
  if (params.filter === "trending") filters.isTrending = true;

  return filters;
}

async function ShopContent({
  searchParams,
}: {
  searchParams: Record<string, string | undefined>;
}) {
  const filters = parseFilters(searchParams);
  const [result, categoryTree] = await Promise.all([
    getProducts(filters),
    getNavCategoryTree(),
  ]);

  const title = (() => {
    if (filters.isFeatured) return "Featured Collection";
    if (filters.isNewArrival) return "New Arrivals";
    if (filters.isBestSeller) return "Best Sellers";
    if (filters.isTrending) return "Trending";
    return "All Products";
  })();

  return (
    <div className="mx-auto max-w-7xl px-6 py-16">
      <div className="mb-14 border-b border-border/60 pb-10">
        <p className="text-[0.65rem] font-medium tracking-[0.3em] text-gold uppercase">
          Shop
        </p>
        <h1 className="mt-3 font-heading text-4xl font-light tracking-tight md:text-5xl">
          {title}
        </h1>
        <p className="mt-3 text-muted-foreground">
          {result.pagination.total} products
        </p>
      </div>

      <div className="grid gap-12 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">
          <ShopFilters
            categories={categoryTree}
            currentCategory={filters.category}
          />
        </aside>
        <div>
          <ProductGrid products={result.data} />
          <Pagination
            page={result.pagination.page}
            totalPages={result.pagination.totalPages}
            hasNext={result.pagination.hasNext}
            hasPrev={result.pagination.hasPrev}
          />
        </div>
      </div>
    </div>
  );
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const params = await searchParams;

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-6 py-12">
          <Skeleton className="mb-10 h-10 w-64" />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="aspect-[4/5] rounded-xl" />
            ))}
          </div>
        </div>
      }
    >
      <ShopContent searchParams={params} />
    </Suspense>
  );
}
