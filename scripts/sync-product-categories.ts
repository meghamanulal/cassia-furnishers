/**
 * Sync product categorySlug / parentCategorySlug from subcategory refs.
 *
 * Run: npm run sync:product-categories
 */

import "./load-env";

async function main() {
  const { connectDB, disconnectDB } = await import("../src/lib/db/mongodb");
  const Category = (await import("../src/models/category.model")).default;
  const Product = (await import("../src/models/product.model")).default;

  await connectDB();

  const categories = await Category.find().lean();
  const byId = new Map(categories.map((category) => [String(category._id), category]));

  const products = await Product.find().select(
    "category subcategory categorySlug parentCategory parentCategorySlug"
  );

  let updated = 0;

  for (const product of products) {
    const subcategoryId = String(product.subcategory ?? product.category);
    const subcategory = byId.get(subcategoryId);
    if (!subcategory) continue;

    const parent = subcategory.parentCategory
      ? byId.get(String(subcategory.parentCategory))
      : null;

    const nextCategorySlug = subcategory.slug;
    const nextParentCategory = parent?._id ?? subcategory._id;
    const nextParentCategorySlug = parent?.slug ?? subcategory.slug;

    const needsUpdate =
      product.categorySlug !== nextCategorySlug ||
      String(product.subcategory ?? "") !== subcategoryId ||
      String(product.category ?? "") !== subcategoryId ||
      String(product.parentCategory ?? "") !== String(nextParentCategory) ||
      product.parentCategorySlug !== nextParentCategorySlug;

    if (!needsUpdate) continue;

    await Product.updateOne(
      { _id: product._id },
      {
        $set: {
          subcategory: subcategory._id,
          category: subcategory._id,
          categorySlug: nextCategorySlug,
          parentCategory: nextParentCategory,
          parentCategorySlug: nextParentCategorySlug,
        },
      }
    );
    updated++;
  }

  for (const subcategory of categories.filter((category) => category.parentCategory)) {
    const count = await Product.countDocuments({ subcategory: subcategory._id });
    await Category.updateOne(
      { _id: subcategory._id },
      { $set: { productCount: count } }
    );
  }

  for (const parent of categories.filter((category) => !category.parentCategory)) {
    const children = categories.filter(
      (category) => String(category.parentCategory) === String(parent._id)
    );
    const childIds = children.map((child) => child._id);
    const count =
      childIds.length > 0
        ? await Product.countDocuments({ subcategory: { $in: childIds } })
        : await Product.countDocuments({ subcategory: parent._id });
    await Category.updateOne({ _id: parent._id }, { $set: { productCount: count } });
  }

  console.log(`✅ Synced ${updated} product(s)`);
  await disconnectDB();
}

main().catch((error) => {
  console.error("❌ Sync failed:", error);
  process.exit(1);
});
