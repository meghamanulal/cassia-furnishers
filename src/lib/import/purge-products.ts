import { connectDB } from "@/lib/db/mongodb";
import Product from "@/models/product.model";
import Category from "@/models/category.model";

export interface PurgeResult {
  deletedProducts: number;
  categoriesReset: number;
}

/**
 * Remove all products and reset category product counts.
 * Categories themselves are preserved.
 */
export async function purgeAllProducts(): Promise<PurgeResult> {
  await connectDB();

  const deleteResult = await Product.deleteMany({});
  const categoryResult = await Category.updateMany(
    {},
    { $set: { productCount: 0 } }
  );

  return {
    deletedProducts: deleteResult.deletedCount ?? 0,
    categoriesReset: categoryResult.modifiedCount ?? 0,
  };
}

/**
 * Recalculate category productCount from active products.
 */
export async function syncCategoryProductCounts(): Promise<void> {
  await connectDB();

  const counts = await Product.aggregate<{ _id: unknown; count: number }>([
    { $match: { status: "active" } },
    { $group: { _id: "$category", count: { $sum: 1 } } },
  ]);

  const countMap = new Map(
    counts.map((c) => [String(c._id), c.count])
  );

  const categories = await Category.find({}, { _id: 1 }).lean();

  const ops = categories.map((cat) => ({
    updateOne: {
      filter: { _id: cat._id },
      update: { $set: { productCount: countMap.get(String(cat._id)) ?? 0 } },
    },
  }));

  if (ops.length > 0) {
    await Category.bulkWrite(ops);
  }
}
