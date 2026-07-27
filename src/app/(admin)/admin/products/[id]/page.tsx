import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAdminProduct } from "@/actions/admin/products";
import { getAdminCategories } from "@/actions/admin/categories";
import { ProductForm } from "@/components/admin/product-form";

interface EditProductPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: EditProductPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await getAdminProduct(id);
  return { title: product ? `Edit ${product.name}` : "Edit Product" };
}

export default async function EditProductPage({ params }: EditProductPageProps) {
  const { id } = await params;
  const [product, { flat: categories }] = await Promise.all([
    getAdminProduct(id),
    getAdminCategories(),
  ]);

  if (!product) notFound();

  return (
    <div className="space-y-8">
      <div>
        <Link href="/admin/products" className="text-sm text-muted-foreground hover:text-foreground">
          ← Back to products
        </Link>
        <h1 className="mt-4 font-heading text-3xl font-light">
          Edit: {product.name}
        </h1>
      </div>
      <ProductForm
        key={product.updatedAt}
        categories={categories.map((category) => ({
          _id: category._id,
          name: category.name,
          parentCategory: category.parentCategory,
        }))}
        product={product}
      />
    </div>
  );
}
