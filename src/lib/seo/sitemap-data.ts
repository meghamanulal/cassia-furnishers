import { connectDB } from "@/lib/db/mongodb";
import Product from "@/models/product.model";
import Category from "@/models/category.model";

export async function getSitemapEntries() {
  await connectDB();

  const [products, categories] = await Promise.all([
    Product.find({ status: "active" }).select("slug updatedAt").lean(),
    Category.find({ isActive: true }).select("slug updatedAt").lean(),
  ]);

  return {
    products: products.map((p) => ({
      slug: p.slug as string,
      updatedAt: (p.updatedAt as Date) ?? new Date(),
    })),
    categories: categories.map((c) => ({
      slug: c.slug as string,
      updatedAt: (c.updatedAt as Date) ?? new Date(),
    })),
  };
}
