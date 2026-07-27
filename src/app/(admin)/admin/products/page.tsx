import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getAdminProducts } from "@/actions/admin/products";
import { getAdminCategories } from "@/actions/admin/categories";
import { ProductsTable } from "@/components/admin/products-table";
import { ProductsFilters } from "@/components/admin/products-filters";
import { AdminPagination } from "@/components/admin/admin-pagination";
import { Button } from "@/components/ui/button";
import { Plus, Upload } from "lucide-react";

export const metadata: Metadata = {
  title: "Products",
};

interface ProductsPageProps {
  searchParams: Promise<{ page?: string; search?: string; status?: string }>;
}

export default async function AdminProductsPage({
  searchParams,
}: ProductsPageProps) {
  const params = await searchParams;
  const page = params.page ? parseInt(params.page, 10) : 1;

  const [{ products, pagination }, { flat: categories }] = await Promise.all([
    getAdminProducts({
      page,
      search: params.search,
      status: params.status,
    }),
    getAdminCategories(),
  ]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-light tracking-tight">
            Products
          </h1>
          <p className="mt-2 text-muted-foreground">
            {pagination.total} products in catalog
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            render={<Link href="/admin/products/bulk-upload" />}
            variant="outline"
            nativeButton={false}
          >
            <Upload className="size-4" />
            Bulk Upload
          </Button>
          <Button render={<Link href="/admin/products/new" />} nativeButton={false}>
            <Plus className="size-4" />
            Add Product
          </Button>
        </div>
      </div>

      <Suspense fallback={null}>
        <ProductsFilters />
      </Suspense>

      <ProductsTable
        products={products}
        categories={categories
          .filter((category) => category.parentCategory)
          .map((category) => ({ _id: category._id, name: category.name }))}
      />

      <Suspense fallback={null}>
        <AdminPagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          hasNext={pagination.page < pagination.totalPages}
          hasPrev={pagination.page > 1}
        />
      </Suspense>
    </div>
  );
}
