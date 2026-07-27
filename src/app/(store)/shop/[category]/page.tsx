import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  getProducts,
  getNavCategoryTree,
  getCategoryBySlug,
} from "@/lib/search/products";
import { ProductGrid } from "@/components/store/product-grid";
import { ShopFilters } from "@/components/store/shop-filters";
import { Pagination } from "@/components/store/pagination";
import type { ProductFilters } from "@/types";
import { JsonLdScript } from "@/components/seo/json-ld-script";
import { categoryJsonLd, breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { createPageMetadata } from "@/lib/seo/metadata";
import { getCategoryImageUrlWithCache } from "@/lib/categories/images-server";
import { siteConfig } from "@/config/site";

interface CategoryPageProps {
  params: Promise<{ category: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { category: slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return { title: "Category" };
  return createPageMetadata({
    title: category.name,
    description: category.description ?? `Shop ${category.name} at ${siteConfig.name}`,
    path: `/shop/${category.slug}`,
    image: getCategoryImageUrlWithCache(category.slug),
  });
}

async function CategoryContent({
  categorySlug,
  searchParams,
}: {
  categorySlug: string;
  searchParams: Record<string, string | undefined>;
}) {
  const category = await getCategoryBySlug(categorySlug);
  if (!category) notFound();

  const filters: ProductFilters = {
    category: categorySlug,
    page: searchParams.page ? parseInt(searchParams.page, 10) : 1,
    sort: (searchParams.sort as ProductFilters["sort"]) ?? "newest",
    inStock: searchParams.inStock === "true",
    minPrice: searchParams.minPrice
      ? parseInt(searchParams.minPrice, 10)
      : undefined,
    maxPrice: searchParams.maxPrice
      ? parseInt(searchParams.maxPrice, 10)
      : undefined,
  };

  const [result, categoryTree] = await Promise.all([
    getProducts(filters),
    getNavCategoryTree(),
  ]);

  const breadcrumbs = [
    { name: "Shop", url: `${siteConfig.url}/shop` },
    { name: category.name, url: `${siteConfig.url}/shop/${category.slug}` },
  ];

  return (
    <>
      <JsonLdScript
        data={[
          categoryJsonLd(category, result.pagination.total),
          breadcrumbJsonLd(breadcrumbs),
        ]}
      />
      <div className="mx-auto max-w-7xl px-6 py-16">
      <div className="mb-14 border-b border-border/60 pb-10">
        <p className="text-[0.65rem] font-medium tracking-[0.3em] text-gold uppercase">
          Shop
        </p>
        <h1 className="mt-3 font-heading text-4xl font-light tracking-tight md:text-5xl">
          {category.name}
        </h1>
        {category.description && (
          <p className="mt-3 max-w-2xl text-muted-foreground">
            {category.description}
          </p>
        )}
        <p className="mt-3 text-sm text-muted-foreground">
          {result.pagination.total} products
        </p>
      </div>

      <div className="grid gap-12 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">
          <ShopFilters
            categories={categoryTree}
            currentCategory={categorySlug}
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
    </>
  );
}

export default async function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const { category } = await params;
  const sp = await searchParams;

  return (
    <Suspense fallback={<div className="px-6 py-12">Loading…</div>}>
      <CategoryContent categorySlug={category} searchParams={sp} />
    </Suspense>
  );
}
