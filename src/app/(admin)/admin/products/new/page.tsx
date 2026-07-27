import type { Metadata } from "next";
import Link from "next/link";
import { getAdminCategories } from "@/actions/admin/categories";
import { ProductForm } from "@/components/admin/product-form";

export const metadata: Metadata = {
  title: "New Product",
};

export default async function NewProductPage() {
  const { flat: categories } = await getAdminCategories();

  return (
    <div className="space-y-8">
      <div>
        <Link href="/admin/products" className="text-sm text-muted-foreground hover:text-foreground">
          ← Back to products
        </Link>
        <h1 className="mt-4 font-heading text-3xl font-light">New Product</h1>
      </div>
      <ProductForm
        categories={categories.map((category) => ({
          _id: category._id,
          name: category.name,
          parentCategory: category.parentCategory,
        }))}
      />
    </div>
  );
}
