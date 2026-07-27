import type { Metadata } from "next";
import { getProducts } from "@/lib/search/products";
import { ProductGrid } from "@/components/store/product-grid";
import { Pagination } from "@/components/store/pagination";

export const metadata: Metadata = {
  title: "Search",
};

interface SearchPageProps {
  searchParams: Promise<{ q?: string; page?: string }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const query = params.q?.trim() ?? "";

  if (!query) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-24 text-center">
        <h1 className="font-heading text-3xl font-light">Search</h1>
        <p className="mt-4 text-muted-foreground">
          Enter a search term to find products.
        </p>
      </div>
    );
  }

  const result = await getProducts({
    search: query,
    page: params.page ? parseInt(params.page, 10) : 1,
  });

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <h1 className="font-heading text-3xl font-light">
        Results for &ldquo;{query}&rdquo;
      </h1>
      <p className="mt-2 text-muted-foreground">
        {result.pagination.total} products found
      </p>
      <div className="mt-10">
        <ProductGrid
          products={result.data}
          emptyMessage={`No products found for "${query}".`}
        />
        <Pagination
          page={result.pagination.page}
          totalPages={result.pagination.totalPages}
          hasNext={result.pagination.hasNext}
          hasPrev={result.pagination.hasPrev}
        />
      </div>
    </div>
  );
}
